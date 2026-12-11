import type { Request } from 'express';
import type { Session, User } from '@prisma/client';

export type AuthenticatedRequest = Request & {
  user?: User;
  session?: Session;
  cookies?: Record<string, string>;
};
