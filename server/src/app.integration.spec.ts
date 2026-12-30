import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { getConnectionToken } from '@nestjs/mongoose';
import type { AddressInfo } from 'node:net';
import type { Connection } from 'mongoose';

const uri = process.env.TEST_MONGO_URI;
const describeWithDatabase = uri ? describe : describe.skip;

type Session = { _id: string; email: string; token: string };

/** Runs the real API against a disposable MongoDB server. The `taskcorner` database on it is deleted. */
describeWithDatabase('API with MongoDB', () => {
  let app: INestApplication;
  let connection: Connection;
  let baseUrl: string;
  let owner: Session;
  let outsider: Session;
  let boardId: string;

  const request = async (method: string, path: string, body?: unknown, token?: string) => {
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

  const register = async (username: string): Promise<Session> => {
    const { status, body } = await request('POST', '/auth/register', {
      username,
      email: `${username}@example.com`,
      password: 'test-password',
    });
    expect(status).toBe(201);
    return body;
  };

  beforeAll(async () => {
    process.env.MONGO_URI = uri;
    process.env.JWT_SECRET = 'integration-test-secret';
    // An unreachable SMTP server keeps invitation emails from leaving the test.
    process.env.EMAIL_HOST = '127.0.0.1';
    process.env.EMAIL_PORT = '1';
    process.env.EMAIL_USER = 'test';
    process.env.EMAIL_PASS = 'test';
    const log = (m: string) => process.stderr.write(`DBG ${Date.now() % 100000} ${m}\n`);
    log('start');

    // Loaded here because the module reads its configuration when it is first imported.
    const { AppModule } = jest.requireActual<typeof import('./app.module.js')>('./app.module');

    log('beforeapp = await NestFactory');
    app = await NestFactory.create(AppModule, { abortOnError: false });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.setGlobalPrefix('api');
    log('beforeconnection = app.get');
    connection = app.get(getConnectionToken());
    await connection.dropDatabase();
    log('beforeawait app.listen(0);');
    await app.listen(0);
    baseUrl = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}/api`;

    log("beforeowner = await register('owner'");
    owner = await register('owner');
    log('beforeoutsider = await register');
    outsider = await register('outsider');
    log('beforeconst created =');
    const created = await request('POST', '/boards', { title: 'Roadmap' }, owner.token);
    log('done');
    boardId = created.body.board._id;
  }, 60000);

  afterAll(async () => {
    await connection?.dropDatabase();
    await app?.close();
  });

  it('signs in with the right password only', async () => {
    const login = (password: string) => request('POST', '/auth/login', { email: owner.email, password });
    expect((await login('test-password')).body.token).toBeTruthy();
    expect((await login('wrong-password')).status).toBe(401);
  });

  it('keeps boards private', async () => {
    expect((await request('GET', `/boards/${boardId}`)).status).toBe(401);
    expect((await request('GET', `/boards/${boardId}`, undefined, outsider.token)).status).toBe(404);
  });

  it('creates and moves a task', async () => {
    const { body } = await request('GET', `/boards/${boardId}`, undefined, owner.token);
    const [todo, inProgress] = body.lists;
    const task = await request('POST', '/tasks', { title: 'Ship it', listId: todo._id }, owner.token);
    expect(task.status).toBe(201);

    const moved = await request(
      'PUT',
      `/tasks/${task.body._id}/move`,
      { toListId: inProgress._id, newIndex: 0 },
      owner.token,
    );
    expect(moved.body.listId).toBe(inProgress._id);
  });

  it('does not let outsiders invite themselves to a board', async () => {
    const invite = await request(
      'POST',
      '/invite',
      { email: outsider.email, boardId, role: 'editor' },
      outsider.token,
    );
    expect(invite.status).toBe(403);
  });

  it('lets an owner invite an editor', async () => {
    const invite = await request(
      'POST',
      '/invite',
      { email: outsider.email, boardId, role: 'editor' },
      owner.token,
    );
    expect(invite.status).toBe(201);

    const token = invite.body.link.split('/').pop();
    expect((await request('POST', `/invite/${token}/accept`, undefined, outsider.token)).status).toBe(200);
    const board = await request('GET', `/boards/${boardId}`, undefined, outsider.token);
    expect(board.status).toBe(200);
    expect(board.body.board.members.find((m: any) => m.user._id === outsider._id).role).toBe('editor');
  });

  it('blocks disabled accounts', async () => {
    await connection.collection('users').updateOne({ email: outsider.email }, { $set: { status: 'disabled' } });
    expect((await request('GET', '/boards', undefined, outsider.token)).status).toBe(401);
    const login = await request('POST', '/auth/login', { email: outsider.email, password: 'test-password' });
    expect(login.status).toBe(403);
  });
});
