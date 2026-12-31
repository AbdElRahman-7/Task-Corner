import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../modules/users/users.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Not authorized, no token');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      const user = await this.usersService.findById(payload.id || payload.sub);
      if (
        !user ||
        user.status === 'disabled' ||
        (payload.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)
      ) {
        throw new UnauthorizedException('User not found or disabled');
      }

      request.user = user;
      return true;
    } catch {
      throw new UnauthorizedException('Not authorized, token failed');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const authorization = request.headers.authorization;
    if (!authorization) {
      return undefined;
    }

    if (authorization.startsWith('Bearer ')) {
      return authorization.split(' ')[1];
    }

    return authorization;
  }
}
