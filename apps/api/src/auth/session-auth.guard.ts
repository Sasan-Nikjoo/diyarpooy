import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type { AuthenticatedRequest } from './authenticated-request';

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const rawSession = request.cookies?.[this.auth.sessionCookieName];
    if (!rawSession) {
      throw this.unauthorized();
    }

    const authenticated = await this.auth.getSession(rawSession);
    if (!authenticated) {
      throw this.unauthorized();
    }

    request.user = authenticated.user;
    request.session = authenticated.session;
    return true;
  }

  private unauthorized(): UnauthorizedException {
    return new UnauthorizedException({
      code: 'UNAUTHENTICATED',
      messageKey: 'errors.unauthenticated',
    });
  }
}
