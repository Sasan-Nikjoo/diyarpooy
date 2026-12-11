import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export function createRandomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function hmacSha256(secret: string, value: string): string {
  return createHmac('sha256', secret).update(value).digest('hex');
}

export function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }
  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function createAnonymousCsrfToken(secret: string, ttlSeconds: number): string {
  const expiresAt = Date.now() + ttlSeconds * 1000;
  const payload = `${createRandomToken(32)}.${expiresAt}`;
  return `${payload}.${hmacSha256(secret, payload)}`;
}

export function verifyAnonymousCsrfToken(
  token: string,
  secret: string,
  now = Date.now(),
): boolean {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return false;
  }
  const [randomPart, expiresPart, signature] = parts;
  const expiresAt = Number(expiresPart);
  if (!randomPart || !Number.isFinite(expiresAt) || expiresAt <= now) {
    return false;
  }
  const payload = `${randomPart}.${expiresPart}`;
  return safeEqual(signature, hmacSha256(secret, payload));
}
