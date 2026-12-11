import { cookies } from 'next/headers';
import type { PublicUser } from './auth-client';

const API_BASE_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:3001';

export async function getMeServer(): Promise<PublicUser | null> {
  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore
      .getAll()
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join('; ');

    const response = await fetch(`${API_BASE_URL}/api/v1/me`, {
      headers: cookieHeader ? { cookie: cookieHeader } : {},
      cache: 'no-store',
    });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as PublicUser;
  } catch {
    return null;
  }
}
