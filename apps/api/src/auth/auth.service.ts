import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthTokenPurpose,
  Prisma,
  User,
  UserRole,
} from '@prisma/client';
import { randomUUID } from 'node:crypto';
import type { CookieOptions } from 'express';
import { PrismaService } from '../platform/prisma/prisma.service';
import type { LoginInput, RegisterInput } from './auth.dto';
import { MailService } from './mail.service';
import { hashPassword, verifyPassword } from './password';
import { RateLimitService } from './rate-limit.service';
import {
  createAnonymousCsrfToken,
  createRandomToken,
  hashToken,
  normalizeEmail,
  safeEqual,
  verifyAnonymousCsrfToken,
} from './token';

const LOGIN_WINDOW_SECONDS = 15 * 60;
const LOGIN_ACCOUNT_LIMIT = 5;
const LOGIN_IP_LIMIT = 30;
const REGISTER_WINDOW_SECONDS = 60 * 60;
const REGISTER_IP_LIMIT = 5;
const RESEND_WINDOW_SECONDS = 60 * 60;
const RESEND_ACCOUNT_LIMIT = 3;
const RESEND_IP_LIMIT = 20;
const FORGOT_WINDOW_SECONDS = 60 * 60;
const FORGOT_ACCOUNT_LIMIT = 3;
const FORGOT_IP_LIMIT = 20;

export type LoginResult = {
  user: ReturnType<AuthService['toPublicUser']>;
  token: string;
  csrfToken: string;
  maxAgeMs: number;
};

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);
  private readonly sessionCookieNameValue: string;
  private readonly csrfCookieNameValue: string;
  private readonly sessionIdleMs: number;
  private readonly sessionAbsoluteMs: number;
  private readonly adminIdleMs: number;
  private readonly adminAbsoluteMs: number;
  private readonly verificationTtlMs: number;
  private readonly resetTtlMs: number;
  private readonly csrfTtlSeconds: number;
  private readonly csrfSecret: string;
  private readonly cookieSecure: boolean;
  private dummyHash = '';

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(ConfigService) config: ConfigService,
    @Inject(MailService) private readonly mail: MailService,
    @Inject(RateLimitService) private readonly rateLimit: RateLimitService,
  ) {
    this.sessionCookieNameValue = config.getOrThrow<string>('SESSION_COOKIE_NAME');
    this.csrfCookieNameValue = config.getOrThrow<string>('CSRF_COOKIE_NAME');
    this.sessionIdleMs = config.getOrThrow<number>('SESSION_IDLE_HOURS') * 3_600_000;
    this.sessionAbsoluteMs = config.getOrThrow<number>('SESSION_ABSOLUTE_DAYS') * 86_400_000;
    this.adminIdleMs = config.getOrThrow<number>('ADMIN_SESSION_IDLE_MINUTES') * 60_000;
    this.adminAbsoluteMs =
      config.getOrThrow<number>('ADMIN_SESSION_ABSOLUTE_HOURS') * 3_600_000;
    this.verificationTtlMs = config.getOrThrow<number>('VERIFICATION_TTL_HOURS') * 3_600_000;
    this.resetTtlMs = config.getOrThrow<number>('RESET_TTL_MINUTES') * 60_000;
    this.csrfTtlSeconds = config.getOrThrow<number>('CSRF_TTL_MINUTES') * 60;
    this.csrfSecret = config.getOrThrow<string>('CSRF_SECRET');
    this.cookieSecure = config.getOrThrow<string>('NODE_ENV') === 'production';
  }

  async onModuleInit(): Promise<void> {
    this.dummyHash = await hashPassword('dummy-password-for-timing-equalization');
  }

  get sessionCookieName(): string {
    return this.sessionCookieNameValue;
  }

  get csrfCookieName(): string {
    return this.csrfCookieNameValue;
  }

  get csrfTtlMs(): number {
    return this.csrfTtlSeconds * 1000;
  }

  get secureCookies(): boolean {
    return this.cookieSecure;
  }

  cookieOptions(maxAgeMs?: number): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.cookieSecure,
      path: '/',
      ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {}),
    };
  }

  async register(input: RegisterInput, ip: string): Promise<void> {
    const email = normalizeEmail(input.email);
    await this.rateLimit.consume(`register:ip:${ip}`, REGISTER_IP_LIMIT, REGISTER_WINDOW_SECONDS);

    let user = await this.prisma.user.findUnique({ where: { emailNormalized: email } });

    if (!user) {
      const passwordHash = await hashPassword(input.password);
      try {
        user = await this.prisma.user.create({
          data: {
            id: randomUUID(),
            emailNormalized: email,
            passwordHash,
            displayName: input.displayName,
            locale: input.locale,
          },
        });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
          user = await this.prisma.user.findUnique({ where: { emailNormalized: email } });
        } else {
          throw error;
        }
      }
    }

    if (user && !user.verifiedAt) {
      await this.issueVerification(user, input.locale);
    }
  }

  async resendVerification(emailInput: string, locale: 'fa' | 'en', ip: string): Promise<void> {
    const email = normalizeEmail(emailInput);
    await this.rateLimit.consume(
      `resend:account:${email}`,
      RESEND_ACCOUNT_LIMIT,
      RESEND_WINDOW_SECONDS,
    );
    await this.rateLimit.consume(`resend:ip:${ip}`, RESEND_IP_LIMIT, RESEND_WINDOW_SECONDS);

    const user = await this.prisma.user.findUnique({ where: { emailNormalized: email } });
    if (user && !user.verifiedAt) {
      await this.issueVerification(user, locale);
    }
  }

  async verifyEmail(token: string): Promise<void> {
    const tokenHash = hashToken(token);
    const now = new Date();

    await this.prisma.$transaction(async (tx) => {
      const record = await tx.authToken.findUnique({ where: { tokenHash } });
      if (
        !record ||
        record.purpose !== AuthTokenPurpose.verify ||
        record.consumedAt ||
        record.expiresAt <= now
      ) {
        throw this.invalidToken();
      }

      await tx.authToken.update({
        where: { id: record.id },
        data: { consumedAt: now },
      });
      await tx.user.update({
        where: { id: record.userId },
        data: { verifiedAt: now },
      });
      await tx.authToken.deleteMany({
        where: {
          userId: record.userId,
          purpose: AuthTokenPurpose.verify,
          consumedAt: null,
          id: { not: record.id },
        },
      });
    });
  }

  async login(input: LoginInput, ip: string): Promise<LoginResult> {
    const email = normalizeEmail(input.email);
    const accountKey = `login:account:${email}`;
    const ipKey = `login:ip:${ip}`;

    await this.rateLimit.assertAllowed(accountKey, LOGIN_ACCOUNT_LIMIT, LOGIN_WINDOW_SECONDS);
    await this.rateLimit.assertAllowed(ipKey, LOGIN_IP_LIMIT, LOGIN_WINDOW_SECONDS);

    const user = await this.prisma.user.findUnique({ where: { emailNormalized: email } });
    const passwordValid = user
      ? await verifyPassword(user.passwordHash, input.password)
      : await verifyPassword(
          this.dummyHash || (await hashPassword('dummy')),
          input.password,
        );

    if (!user || !user.verifiedAt || !passwordValid) {
      await this.rateLimit.record(accountKey, LOGIN_WINDOW_SECONDS);
      await this.rateLimit.record(ipKey, LOGIN_WINDOW_SECONDS);
      throw new UnauthorizedException({
        code: 'INVALID_CREDENTIALS',
        messageKey: 'errors.invalidCredentials',
      });
    }

    await this.rateLimit.clear(accountKey, LOGIN_WINDOW_SECONDS);
    const session = await this.createSession(user);
    return {
      user: this.toPublicUser(user),
      ...session,
    };
  }

  async logout(rawSessionToken: string | undefined): Promise<void> {
    if (!rawSessionToken) {
      return;
    }
    await this.prisma.session.deleteMany({ where: { tokenHash: hashToken(rawSessionToken) } });
  }

  async forgotPassword(emailInput: string, locale: 'fa' | 'en', ip: string): Promise<void> {
    const email = normalizeEmail(emailInput);
    await this.rateLimit.consume(
      `forgot:account:${email}`,
      FORGOT_ACCOUNT_LIMIT,
      FORGOT_WINDOW_SECONDS,
    );
    await this.rateLimit.consume(`forgot:ip:${ip}`, FORGOT_IP_LIMIT, FORGOT_WINDOW_SECONDS);

    const user = await this.prisma.user.findUnique({ where: { emailNormalized: email } });
    if (!user?.verifiedAt) {
      return;
    }

    const token = createRandomToken();
    await this.prisma.$transaction(async (tx) => {
      await tx.authToken.deleteMany({
        where: { userId: user.id, purpose: AuthTokenPurpose.reset, consumedAt: null },
      });
      await tx.authToken.create({
        data: {
          id: randomUUID(),
          userId: user.id,
          tokenHash: hashToken(token),
          purpose: AuthTokenPurpose.reset,
          expiresAt: new Date(Date.now() + this.resetTtlMs),
        },
      });
    });

    try {
      await this.mail.sendPasswordReset(user.emailNormalized, token, locale);
    } catch {
      this.logger.warn('Password reset email delivery failed');
    }
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const tokenHash = hashToken(token);
    const now = new Date();
    const passwordHash = await hashPassword(password);

    await this.prisma.$transaction(async (tx) => {
      const record = await tx.authToken.findUnique({ where: { tokenHash } });
      if (
        !record ||
        record.purpose !== AuthTokenPurpose.reset ||
        record.consumedAt ||
        record.expiresAt <= now
      ) {
        throw this.invalidToken();
      }

      await tx.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      });
      await tx.authToken.update({
        where: { id: record.id },
        data: { consumedAt: now },
      });
      await tx.authToken.deleteMany({
        where: {
          userId: record.userId,
          purpose: AuthTokenPurpose.reset,
          consumedAt: null,
          id: { not: record.id },
        },
      });
      await tx.session.deleteMany({ where: { userId: record.userId } });
    });
  }

  async getSession(rawSessionToken: string): Promise<{
    session: Prisma.SessionGetPayload<{ include: { user: true } }>;
    user: User;
  } | null> {
    const session = await this.prisma.session.findUnique({
      where: { tokenHash: hashToken(rawSessionToken) },
      include: { user: true },
    });
    if (!session) {
      return null;
    }

    const now = new Date();
    if (session.expiresAt <= now || session.absoluteExpiresAt <= now) {
      await this.prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
      return null;
    }

    const idleMs = session.user.role === UserRole.admin ? this.adminIdleMs : this.sessionIdleMs;
    const expiresAt = new Date(
      Math.min(now.getTime() + idleMs, session.absoluteExpiresAt.getTime()),
    );
    await this.prisma.session.update({
      where: { id: session.id },
      data: { lastSeenAt: now, expiresAt },
    });

    return { session: { ...session, expiresAt }, user: session.user };
  }

  async issueCsrf(rawSessionToken: string | undefined): Promise<{
    token: string;
    isAuthenticated: boolean;
  }> {
    if (rawSessionToken) {
      const authenticated = await this.getSession(rawSessionToken);
      if (authenticated) {
        return { token: authenticated.session.csrfSecret, isAuthenticated: true };
      }
    }

    return {
      token: createAnonymousCsrfToken(this.csrfSecret, this.csrfTtlSeconds),
      isAuthenticated: false,
    };
  }

  toPublicUser(user: User) {
    return {
      id: user.id,
      email: user.emailNormalized,
      displayName: user.displayName,
      locale: user.locale,
      role: user.role,
    };
  }

  async validateAnonymousCsrf(headerToken: string | undefined, cookieToken: string | undefined) {
    if (!headerToken || !cookieToken || !safeEqual(headerToken, cookieToken)) {
      return false;
    }
    return this.verifyAnonymousToken(cookieToken);
  }

  verifyAnonymousToken(token: string): boolean {
    return verifyAnonymousCsrfToken(token, this.csrfSecret);
  }

  private async createSession(user: User) {
    const isAdmin = user.role === UserRole.admin;
    const idleMs = isAdmin ? this.adminIdleMs : this.sessionIdleMs;
    const absoluteMs = isAdmin ? this.adminAbsoluteMs : this.sessionAbsoluteMs;
    const now = new Date();
    const absoluteExpiresAt = new Date(now.getTime() + absoluteMs);
    const expiresAt = new Date(Math.min(now.getTime() + idleMs, absoluteExpiresAt.getTime()));
    const token = createRandomToken();
    const csrfToken = createRandomToken();

    await this.prisma.session.create({
      data: {
        id: randomUUID(),
        userId: user.id,
        tokenHash: hashToken(token),
        csrfSecret: csrfToken,
        expiresAt,
        absoluteExpiresAt,
      },
    });

    return { token, csrfToken, maxAgeMs: idleMs };
  }

  private async issueVerification(user: User, locale: 'fa' | 'en'): Promise<void> {
    const token = createRandomToken();
    await this.prisma.$transaction(async (tx) => {
      await tx.authToken.deleteMany({
        where: { userId: user.id, purpose: AuthTokenPurpose.verify, consumedAt: null },
      });
      await tx.authToken.create({
        data: {
          id: randomUUID(),
          userId: user.id,
          tokenHash: hashToken(token),
          purpose: AuthTokenPurpose.verify,
          expiresAt: new Date(Date.now() + this.verificationTtlMs),
        },
      });
    });

    try {
      await this.mail.sendVerification(user.emailNormalized, token, locale);
    } catch {
      this.logger.warn('Verification email delivery failed');
    }
  }

  private invalidToken(): BadRequestException {
    return new BadRequestException({
      code: 'INVALID_TOKEN',
      messageKey: 'errors.invalidToken',
    });
  }
}
