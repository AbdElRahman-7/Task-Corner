const assert = require('node:assert/strict');
const { after, before, describe, it } = require('node:test');
const { ValidationPipe } = require('@nestjs/common');
const { NestFactory } = require('@nestjs/core');
const { getConnectionToken } = require('@nestjs/mongoose');

const uri = process.env.TEST_MONGO_URI;

/**
 * Runs the built API against a disposable MongoDB server. The `taskcorner` database on it is deleted.
 * This uses the Node.js test runner because the MongoDB driver cannot connect from Jest's sandbox.
 */
describe('API with MongoDB', { skip: uri ? false : 'TEST_MONGO_URI is not set', timeout: 60000 }, () => {
  let app;
  let connection;
  let baseUrl;
  let owner;
  let outsider;
  let admin;
  let boardId;

  const request = async (method, path, body, token) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: response.status, body: await response.json() };
  };

  const register = async (username) => {
    const { status, body } = await request('POST', '/auth/register', {
      username,
      email: `${username}@example.com`,
      password: 'test-password',
    });
    assert.equal(status, 201);
    const verified = await request('POST', '/auth/verify-email', { token: body.verificationToken });
    assert.equal(verified.status, 200);
    return verified.body;
  };

  before(async () => {
    process.env.NODE_ENV = 'test';
    process.env.MONGO_URI = uri;
    process.env.JWT_SECRET = 'integration-test-secret';
    // An unreachable SMTP server keeps invitation emails from leaving the test.
    process.env.EMAIL_HOST = '127.0.0.1';
    process.env.EMAIL_PORT = '1';
    process.env.EMAIL_USER = 'test';
    process.env.EMAIL_PASS = 'test';

    // Loaded here because the module reads its configuration when it is first imported.
    const { AppModule } = require('../dist/app.module.js');

    app = await NestFactory.create(AppModule, { logger: false });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.setGlobalPrefix('api');
    connection = app.get(getConnectionToken());
    await connection.dropDatabase();
    await app.listen(0);
    baseUrl = `http://127.0.0.1:${app.getHttpServer().address().port}/api`;

    owner = await register('owner');
    outsider = await register('outsider');
    admin = await register('admin');
    await connection.collection('users').updateOne({ email: admin.email }, { $set: { role: 'admin' } });
    const created = await request('POST', '/boards', { title: 'Roadmap' }, owner.token);
    boardId = created.body.board._id;
  });

  after(async () => {
    await connection?.dropDatabase();
    await app?.close();
  });

  it('signs in with the right password only', async () => {
    const login = (password) => request('POST', '/auth/login', { email: owner.email, password });
    assert.ok((await login('test-password')).body.token);
    assert.equal((await login('wrong-password')).status, 401);
  });

  it('keeps boards private', async () => {
    assert.equal((await request('GET', `/boards/${boardId}`)).status, 401);
    assert.equal((await request('GET', `/boards/${boardId}`, undefined, outsider.token)).status, 404);
  });

  it('restricts user management endpoints to admins', async () => {
    const target = await register('manage-target');

    assert.equal((await request('GET', '/users')).status, 401);
    assert.equal((await request('GET', '/users', undefined, outsider.token)).status, 403);
    assert.equal((await request('GET', '/users', undefined, admin.token)).status, 200);
    assert.equal((await request('GET', `/users/${target._id}`, undefined, admin.token)).status, 200);

    assert.equal(
      (await request('PUT', `/users/${target._id}`, { username: 'changed-by-outsider' }, outsider.token)).status,
      403,
    );
    assert.equal((await request('DELETE', `/users/${target._id}`, undefined, outsider.token)).status, 403);

    const update = await request('PUT', `/users/${target._id}`, { username: 'managed-by-admin' }, admin.token);
    assert.equal(update.status, 200);
    assert.equal(update.body.username, 'managed-by-admin');
    assert.equal((await request('DELETE', `/users/${target._id}`, undefined, admin.token)).status, 200);
  });

  it('verifies new accounts with a one-time token', async () => {
    const { status, body } = await request('POST', '/auth/register', {
      username: 'pending-user',
      email: 'pending-user@example.com',
      password: 'test-password',
    });
    assert.equal(status, 201);
    const resent = await request('POST', '/auth/resend-verification', { email: 'pending-user@example.com' });
    assert.equal(resent.status, 200);
    assert.equal((await request('POST', '/auth/verify-email', { token: body.verificationToken })).status, 400);

    const verified = await request('POST', '/auth/verify-email', { token: resent.body.verificationToken });
    assert.equal(verified.status, 200);
    assert.ok(verified.body.token);
    assert.equal((await request('POST', '/auth/verify-email', { token: resent.body.verificationToken })).status, 400);
  });

  it('creates and moves a task', async () => {
    const { body } = await request('GET', `/boards/${boardId}`, undefined, owner.token);
    const [todo, inProgress] = body.lists;
    const task = await request('POST', '/tasks', { title: 'Ship it', listId: todo._id }, owner.token);
    assert.equal(task.status, 201);

    const moved = await request(
      'PUT',
      `/tasks/${task.body._id}/move`,
      { toListId: inProgress._id, newIndex: 0 },
      owner.token,
    );
    assert.equal(moved.body.listId, inProgress._id);
  });

  it('does not let outsiders invite themselves to a board', async () => {
    const invite = await request(
      'POST',
      '/invite',
      { email: outsider.email, boardId, role: 'editor' },
      outsider.token,
    );
    assert.equal(invite.status, 403);
  });

  it('lets an owner invite an editor', async () => {
    const invite = await request(
      'POST',
      '/invite',
      { email: outsider.email, boardId, role: 'editor' },
      owner.token,
    );
    assert.equal(invite.status, 201);

    const token = invite.body.link.split('/').pop();
    assert.equal((await request('POST', `/invite/${token}/accept`, undefined, outsider.token)).status, 200);
    const board = await request('GET', `/boards/${boardId}`, undefined, outsider.token);
    assert.equal(board.status, 200);
    assert.equal(board.body.board.members.find((m) => m.user._id === outsider._id).role, 'editor');
  });

  it('blocks disabled accounts', async () => {
    const disabled = await request('PUT', `/users/${outsider._id}`, { status: 'disabled' }, admin.token);
    assert.equal(disabled.status, 200);
    assert.equal((await request('GET', '/boards', undefined, outsider.token)).status, 401);

    const reenabled = await request('PUT', `/users/${outsider._id}`, { status: 'active' }, admin.token);
    assert.equal(reenabled.status, 200);
    assert.equal((await request('GET', '/boards', undefined, outsider.token)).status, 401);

    const login = await request('POST', '/auth/login', { email: outsider.email, password: 'test-password' });
    assert.equal(login.status, 200);
    assert.equal((await request('GET', '/boards', undefined, login.body.token)).status, 200);
  });

  it('resets passwords once and invalidates previous sessions', async () => {
    const unknownRequest = await request('POST', '/auth/forgot-password', { email: 'unknown@example.com' });
    assert.equal(unknownRequest.status, 200);
    assert.equal(unknownRequest.body.message, 'If the account exists, a reset link was sent.');
    assert.equal(unknownRequest.body.resetToken, undefined);

    const requestReset = await request('POST', '/auth/forgot-password', { email: owner.email });
    assert.equal(requestReset.status, 200);
    assert.ok(requestReset.body.resetToken);
    assert.equal((await request('POST', '/auth/reset-password', { token: 'invalid-token', password: 'new-password' })).status, 400);

    const reset = await request('POST', '/auth/reset-password', {
      token: requestReset.body.resetToken,
      password: 'new-test-password',
    });
    assert.equal(reset.status, 200);
    assert.equal((await request('GET', '/boards', undefined, owner.token)).status, 401);
    assert.equal((await request('POST', '/auth/login', { email: owner.email, password: 'test-password' })).status, 401);

    const login = await request('POST', '/auth/login', { email: owner.email, password: 'new-test-password' });
    assert.equal(login.status, 200);
    assert.equal((await request('GET', '/boards', undefined, login.body.token)).status, 200);
    assert.equal((await request('POST', '/auth/reset-password', { token: requestReset.body.resetToken, password: 'another-password' })).status, 400);
  });

  it('limits repeated authentication requests', async () => {
    const responses = await Promise.all(
      Array.from({ length: 6 }, () =>
        request('POST', '/auth/login', { email: 'unknown@example.com', password: 'wrong-password' }),
      ),
    );

    assert.ok(responses.some((response) => response.status === 429));
  });
});
