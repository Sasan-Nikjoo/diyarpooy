import { cookies } from 'next/headers';
import type {
  AdminCatalogItem,
  AdminPage,
  AdminStatus,
  MediaItem,
} from './admin-types';

const API_BASE_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:3001';

export class AdminServerError extends Error {
  constructor(readonly status: number) {
    super(`Admin API request failed with status ${status}`);
    this.name = 'AdminServerError';
  }
}

async function adminGet<T>(
  path: string,
  params: Record<string, string | number | undefined> = {},
): Promise<T> {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
  const url = new URL(`${API_BASE_URL}/api/v1${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, {
    headers: cookieHeader ? { cookie: cookieHeader } : {},
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new AdminServerError(response.status);
  }
  return (await response.json()) as T;
}

export function getAdminCatalogList(filters: {
  kind?: string;
  status?: AdminStatus;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<AdminPage<AdminCatalogItem>> {
  return adminGet('/admin/catalog', {
    kind: filters.kind,
    status: filters.status,
    q: filters.q,
    page: filters.page ?? 1,
    pageSize: filters.pageSize ?? 50,
  });
}

export function getAdminItem(id: string): Promise<AdminCatalogItem> {
  return adminGet(`/admin/catalog/${encodeURIComponent(id)}`);
}

export function getAdminMediaList(): Promise<AdminPage<MediaItem>> {
  return adminGet('/admin/media', { pageSize: 50 });
}
