import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AdminGuard } from './admin.guard';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CsrfGuard } from './csrf.guard';
import { MailService } from './mail.service';
import { MeController } from './me.controller';
import { RateLimitService } from './rate-limit.service';
import { SessionAuthGuard } from './session-auth.guard';

@Module({
  controllers: [AuthController, MeController],
  providers: [
    AuthService,
    MailService,
    RateLimitService,
    SessionAuthGuard,
    AdminGuard,
    CsrfGuard,
    {
      provide: APP_GUARD,
      useClass: CsrfGuard,
    },
  ],
  exports: [AuthService, SessionAuthGuard, AdminGuard],
})
export class AuthModule {}
