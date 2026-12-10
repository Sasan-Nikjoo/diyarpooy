import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Response } from 'express';
import type { Request } from 'express';

type ErrorPayload = {
  code?: string;
  messageKey?: string;
  fieldErrors?: Array<{ field: string; messageKey: string }>;
};

const DEFAULT_CODE: Record<number, { code: string; messageKey: string }> = {
  [HttpStatus.BAD_REQUEST]: { code: 'BAD_REQUEST', messageKey: 'errors.badRequest' },
  [HttpStatus.UNAUTHORIZED]: { code: 'UNAUTHORIZED', messageKey: 'errors.unauthorized' },
  [HttpStatus.FORBIDDEN]: { code: 'FORBIDDEN', messageKey: 'errors.forbidden' },
  [HttpStatus.NOT_FOUND]: { code: 'NOT_FOUND', messageKey: 'errors.notFound' },
  [HttpStatus.CONFLICT]: { code: 'CONFLICT', messageKey: 'errors.conflict' },
  [HttpStatus.PAYLOAD_TOO_LARGE]: { code: 'PAYLOAD_TOO_LARGE', messageKey: 'errors.tooLarge' },
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: {
    code: 'UNSUPPORTED_MEDIA_TYPE',
    messageKey: 'errors.unsupportedMedia',
  },
  [HttpStatus.TOO_MANY_REQUESTS]: { code: 'TOO_MANY_REQUESTS', messageKey: 'errors.rateLimited' },
  [HttpStatus.SERVICE_UNAVAILABLE]: {
    code: 'SERVICE_UNAVAILABLE',
    messageKey: 'errors.unavailable',
  },
  [HttpStatus.INTERNAL_SERVER_ERROR]: { code: 'INTERNAL_ERROR', messageKey: 'errors.internal' },
};

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const fallback = DEFAULT_CODE[status] ?? DEFAULT_CODE[HttpStatus.INTERNAL_SERVER_ERROR]!;
    const raw = exception instanceof HttpException ? exception.getResponse() : undefined;
    const payload: ErrorPayload =
      raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as ErrorPayload) : {};

    const requestId = request.id ?? randomUUID();
    const body = {
      code: payload.code ?? fallback.code,
      messageKey: payload.messageKey ?? fallback.messageKey,
      requestId,
      ...(payload.fieldErrors ? { fieldErrors: payload.fieldErrors } : {}),
    };

    if (status >= 500) {
      this.logger.error(
        `requestId=${requestId} status=${status} error=${exception instanceof Error ? exception.message : 'unknown'}`,
      );
    }

    response.status(status).json(body);
  }
}
