import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import type { UserRole } from '@prisma/client';
import type { AuthenticatedRequest } from './authenticated-request';
import { SessionAuthGuard } from './session-auth.guard';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(@Inject(SessionAuthGuard) private readonly sessions: SessionAuthGuard) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    await this.sessions.canActivate(context);
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const role: UserRole | undefined = request.user?.role;
    if (role !== 'admin') {
      throw new ForbiddenException({
        code: 'FORBIDDEN',
        messageKey: 'errors.forbidden',
      });
    }
    return true;
  }
}
