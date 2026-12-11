import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../platform/prisma/prisma.service';
import { hmacSha256 } from './token';

@Injectable()
export class RateLimitService {
  private readonly secret: string;

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(ConfigService) config: ConfigService,
  ) {
    this.secret = config.getOrThrow<string>('RATE_LIMIT_SECRET');
  }

  async consume(key: string, limit: number, windowSeconds: number): Promise<void> {
    const record = await this.increment(key, windowSeconds);
    if (record.count > limit) {
      throw this.tooMany();
    }
  }

  async assertAllowed(key: string, limit: number, windowSeconds: number): Promise<void> {
    const { keyHash, windowStart } = this.window(key, windowSeconds);
    const record = await this.prisma.rateLimit.findUnique({
      where: { keyHash_windowStart: { keyHash, windowStart } },
    });
    if (record && record.count >= limit) {
      throw this.tooMany();
    }
  }

  async record(key: string, windowSeconds: number): Promise<void> {
    await this.increment(key, windowSeconds);
  }

  async clear(key: string, windowSeconds: number): Promise<void> {
    const { keyHash, windowStart } = this.window(key, windowSeconds);
    await this.prisma.rateLimit.deleteMany({ where: { keyHash, windowStart } });
  }

  private async increment(key: string, windowSeconds: number) {
    const { keyHash, windowStart, expiresAt } = this.window(key, windowSeconds);
    return this.prisma.rateLimit.upsert({
      where: { keyHash_windowStart: { keyHash, windowStart } },
      create: { keyHash, windowStart, count: 1, expiresAt },
      update: { count: { increment: 1 } },
    });
  }

  private window(key: string, windowSeconds: number) {
    const windowMs = windowSeconds * 1000;
    const now = Date.now();
    const windowStartMs = Math.floor(now / windowMs) * windowMs;
    return {
      keyHash: hmacSha256(this.secret, key),
      windowStart: new Date(windowStartMs),
      expiresAt: new Date(windowStartMs + windowMs),
    };
  }

  private tooMany(): HttpException {
    return new HttpException(
      {
        code: 'RATE_LIMITED',
        messageKey: 'errors.rateLimited',
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
