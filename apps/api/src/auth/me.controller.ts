import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { User } from '@prisma/client';
import { AuthService } from './auth.service';
import { CurrentUser } from './current-user.decorator';
import { SessionAuthGuard } from './session-auth.guard';

@ApiTags('me')
@ApiCookieAuth('diyarpooy_session')
@Controller('me')
export class MeController {
  constructor(@Inject(AuthService) private readonly auth: AuthService) {}

  @Get()
  @UseGuards(SessionAuthGuard)
  @ApiOperation({ summary: 'Return the authenticated owner profile' })
  @ApiResponse({ status: 200, description: 'Owner profile' })
  @ApiResponse({ status: 401, description: 'No valid session' })
  me(@CurrentUser() user: User) {
    return this.auth.toPublicUser(user);
  }
}
