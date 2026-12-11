import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { safeEqual } from './token';

type CookieRequest = Request & { cookies?: Record<string, string> };

@Injectable()
export class CsrfGuard implements CanActivate {
  private readonly trustedOrigins: string[];

  constructor(
    @Inject(AuthService) private readonly auth: AuthService,
    @Inject(ConfigService) config: ConfigService,
  ) {
    this.trustedOrigins = config.getOrThrow<string[]>('trustedOrigins');
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<CookieRequest>();
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      return true;
    }

    const origin = request.header('origin');
    if (!origin || !this.trustedOrigins.includes(origin)) {
      throw this.forbidden('CSRF_ORIGIN', 'errors.csrfOrigin');
    }

    const headerToken = request.header('x-csrf-token');
    if (!headerToken) {
      throw this.forbidden('CSRF_TOKEN', 'errors.csrfToken');
    }

    const cookies = request.cookies ?? {};
    const rawSession = cookies[this.auth.sessionCookieName];
    if (rawSession) {
      const authenticated = await this.auth.getSession(rawSession);
      if (authenticated) {
        if (!safeEqual(headerToken, authenticated.session.csrfSecret)) {
          throw this.forbidden('CSRF_TOKEN', 'errors.csrfToken');
        }
        return true;
      }
    }

    const anonymousCookie = cookies[this.auth.csrfCookieName];
    const validAnonymous = await this.auth.validateAnonymousCsrf(headerToken, anonymousCookie);
    if (!validAnonymous) {
      throw this.forbidden('CSRF_TOKEN', 'errors.csrfToken');
    }
    return true;
  }

  private forbidden(code: string, messageKey: string): ForbiddenException {
    return new ForbiddenException({ code, messageKey });
  }
}
