import { describe, expect, it } from 'vitest';
import {
  createAnonymousCsrfToken,
  normalizeEmail,
  safeEqual,
  verifyAnonymousCsrfToken,
} from './token';

describe('auth token helpers', () => {
  it('normalizes email consistently', () => {
    expect(normalizeEmail('  USER@Example.COM ')).toBe('user@example.com');
  });

  it('accepts a valid anonymous CSRF token', () => {
    const token = createAnonymousCsrfToken('test-csrf-secret-1234567890-abcdefgh', 60);
    expect(verifyAnonymousCsrfToken(token, 'test-csrf-secret-1234567890-abcdefgh')).toBe(true);
  });

  it('rejects an expired or tampered anonymous CSRF token', () => {
    const secret = 'test-csrf-secret-1234567890-abcdefgh';
    const token = createAnonymousCsrfToken(secret, 60);
    expect(verifyAnonymousCsrfToken(token, secret, Date.now() + 61_000)).toBe(false);
    expect(verifyAnonymousCsrfToken(`${token}tampered`, secret)).toBe(false);
    expect(verifyAnonymousCsrfToken(token, `${secret}-other`)).toBe(false);
  });

  it('compares strings without leaking length differences', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'ab')).toBe(false);
    expect(safeEqual('abc', 'abd')).toBe(false);
  });
});
