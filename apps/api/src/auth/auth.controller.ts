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
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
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
import {
  emailRequestBodySchema,
  loginBodySchema,
  registerBodySchema,
  resetPasswordBodySchema,
  verifyEmailBodySchema,
} from './auth.swagger';

type CookieRequest = Request & { cookies?: Record<string, string> };

function cookie(request: CookieRequest, name: string): string | undefined {
  return request.cookies?.[name];
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Get('csrf')
  @ApiOperation({ summary: 'Issue a CSRF token for unsafe requests' })
  @ApiResponse({ status: 200, description: 'CSRF token' })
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
  @ApiOperation({ summary: 'Register an account; generic 202 response' })
  @ApiBody({ schema: registerBodySchema })
  @ApiResponse({ status: 202, description: 'Generic accepted response' })
  async register(@Body() body: unknown, @Req() request: CookieRequest): Promise<void> {
    const input = parseOrThrow(registerSchema, body);
    await this.auth.register(input, request.ip ?? 'unknown');
  }

  @Post('resend-verification')
  @HttpCode(202)
  @ApiOperation({ summary: 'Resend verification email; generic 202 response' })
  @ApiBody({ schema: emailRequestBodySchema })
  @ApiResponse({ status: 202, description: 'Generic accepted response' })
  async resendVerification(@Body() body: unknown, @Req() request: CookieRequest): Promise<void> {
    const input = parseOrThrow(emailRequestSchema, body);
    await this.auth.resendVerification(input.email, input.locale, request.ip ?? 'unknown');
  }

  @Post('verify-email')
  @HttpCode(204)
  @ApiOperation({ summary: 'Consume a single-use email verification token' })
  @ApiBody({ schema: verifyEmailBodySchema })
  @ApiResponse({ status: 204, description: 'Email verified' })
  @ApiResponse({ status: 400, description: 'Invalid, expired or consumed token' })
  async verifyEmail(@Body() body: unknown): Promise<void> {
    const input = parseOrThrow(verifyEmailSchema, body);
    await this.auth.verifyEmail(input.token);
  }

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Authenticate and create an opaque session' })
  @ApiBody({ schema: loginBodySchema })
  @ApiResponse({ status: 200, description: 'Authenticated user' })
  @ApiResponse({ status: 401, description: 'Generic invalid credentials' })
  @ApiResponse({ status: 429, description: 'Rate limited' })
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
  @ApiOperation({ summary: 'Request a password reset; generic 202 response' })
  @ApiBody({ schema: emailRequestBodySchema })
  @ApiResponse({ status: 202, description: 'Generic accepted response' })
  async forgotPassword(@Body() body: unknown, @Req() request: CookieRequest): Promise<void> {
    const input = parseOrThrow(emailRequestSchema, body);
    await this.auth.forgotPassword(input.email, input.locale, request.ip ?? 'unknown');
  }

  @Post('reset-password')
  @HttpCode(204)
  @ApiOperation({ summary: 'Consume a reset token and revoke all sessions' })
  @ApiBody({ schema: resetPasswordBodySchema })
  @ApiResponse({ status: 204, description: 'Password reset' })
  @ApiResponse({ status: 400, description: 'Invalid, expired or consumed token' })
  async resetPassword(@Body() body: unknown): Promise<void> {
    const input = parseOrThrow(resetPasswordSchema, body);
    await this.auth.resetPassword(input.token, input.password);
  }

  @Post('logout')
  @HttpCode(204)
  @ApiOperation({ summary: 'Revoke the current session' })
  @ApiResponse({ status: 204, description: 'Session revoked' })
  async logout(
    @Req() request: CookieRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.auth.logout(cookie(request, this.auth.sessionCookieName));
    response.clearCookie(this.auth.sessionCookieName, this.auth.cookieOptions());
    response.clearCookie(this.auth.csrfCookieName, this.auth.cookieOptions());
  }
}
