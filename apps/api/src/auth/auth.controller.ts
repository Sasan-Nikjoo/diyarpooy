import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  emailRequestSchema,
  loginSchema,
  parseOrThrow,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from './auth.dto';
import { AuthService } from './auth.service';

type CookieRequest = Request & { cookies?: Record<string, string> };

function cookie(request: CookieRequest, name: string): string | undefined {
  return request.cookies?.[name];
}

@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Get('csrf')
  async csrf(@Req() request: CookieRequest, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.issueCsrf(
      cookie(request, this.auth.sessionCookieName),
    );

    if (result.isAuthenticated) {
      response.clearCookie(this.auth.csrfCookieName, this.auth.cookieOptions());
    } else {
      response.cookie(
        this.auth.csrfCookieName,
        result.token,
        this.auth.cookieOptions(this.auth.csrfTtlMs),
      );
    }

    return { token: result.token };
  }

  @Post('register')
  @HttpCode(202)
  async register(@Body() body: unknown, @Req() request: CookieRequest): Promise<void> {
    const input = parseOrThrow(registerSchema, body);
    await this.auth.register(input, request.ip ?? 'unknown');
  }

  @Post('resend-verification')
  @HttpCode(202)
  async resendVerification(@Body() body: unknown, @Req() request: CookieRequest): Promise<void> {
    const input = parseOrThrow(emailRequestSchema, body);
    await this.auth.resendVerification(input.email, input.locale, request.ip ?? 'unknown');
  }

  @Post('verify-email')
  @HttpCode(204)
  async verifyEmail(@Body() body: unknown): Promise<void> {
    const input = parseOrThrow(verifyEmailSchema, body);
    await this.auth.verifyEmail(input.token);
  }

  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: unknown,
    @Req() request: CookieRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const input = parseOrThrow(loginSchema, body);
    const result = await this.auth.login(input, request.ip ?? 'unknown');
    response.cookie(
      this.auth.sessionCookieName,
      result.token,
      this.auth.cookieOptions(result.maxAgeMs),
    );
    response.clearCookie(this.auth.csrfCookieName, this.auth.cookieOptions());
    return result.user;
  }

  @Post('forgot-password')
  @HttpCode(202)
  async forgotPassword(@Body() body: unknown, @Req() request: CookieRequest): Promise<void> {
    const input = parseOrThrow(emailRequestSchema, body);
    await this.auth.forgotPassword(input.email, input.locale, request.ip ?? 'unknown');
  }

  @Post('reset-password')
  @HttpCode(204)
  async resetPassword(@Body() body: unknown): Promise<void> {
    const input = parseOrThrow(resetPasswordSchema, body);
    await this.auth.resetPassword(input.token, input.password);
  }

  @Post('logout')
  @HttpCode(204)
  async logout(
    @Req() request: CookieRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.auth.logout(cookie(request, this.auth.sessionCookieName));
    response.clearCookie(this.auth.sessionCookieName, this.auth.cookieOptions());
    response.clearCookie(this.auth.csrfCookieName, this.auth.cookieOptions());
  }
}
