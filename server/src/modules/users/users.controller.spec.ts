import { GUARDS_METADATA } from '@nestjs/common/constants';
import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { AdminGuard } from '../../common/guards/admin.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { UsersController } from './users.controller';

describe('UsersController access control', () => {
  const guard = new AdminGuard();

  const contextWithUser = (user: unknown) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
    }) as ExecutionContext;

  it('requires authentication and admin authorization for every user route', () => {
    expect(Reflect.getMetadata(GUARDS_METADATA, UsersController)).toEqual([JwtAuthGuard, AdminGuard]);
  });

  it('allows an authenticated admin', () => {
    expect(guard.canActivate(contextWithUser({ role: 'admin' }))).toBe(true);
  });

  it.each([
    ['a regular user', { role: 'user' }],
    ['an unauthenticated request', undefined],
  ])('rejects %s', (_description, user) => {
    expect(() => guard.canActivate(contextWithUser(user))).toThrow(ForbiddenException);
  });
});
