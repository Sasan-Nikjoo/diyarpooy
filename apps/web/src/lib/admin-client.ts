import type { AdminDraft, AdminCatalogItem, MediaItem } from './admin-types';
import { getCsrfToken } from './auth-client';

export class AdminApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`Admin API request failed with status ${status}`);
    this.name = 'AdminApiError';
  }
}

async function adminSend<T>(
  path: string,
  method: 'POST' | 'PATCH',
  body: unknown,
  revision?: number,
): Promise<T> {
  const csrfToken = await getCsrfToken();
  const headers: Record<string, string> = {
    'X-CSRF-Token': csrfToken,
  };
  let payload: BodyInit | undefined;

  if (body instanceof FormData) {
    payload = body;
  } else {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body ?? {});
  }
  if (revision !== undefined) {
    headers['If-Match'] = `"${revision}"`;
  }

  const response = await fetch(`/api/v1${path}`, {
    method,
    credentials: 'include',
    headers,
    body: payload,
  });

  if (response.status === 202 || response.status === 204) {
    return undefined as T;
  }
  if (!response.ok) {
    let code = 'UNKNOWN';
    try {
      const error = (await response.json()) as { code?: string };
      code = error.code ?? code;
    } catch {
      // Keep generic code.
    }
    throw new AdminApiError(response.status, code);
  }
  return (await response.json()) as T;
}

export function createCatalog(input: {
  kind: string;
  slug: string;
  destinationId?: string;
  categoryId?: string;
  draft: AdminDraft;
}): Promise<AdminCatalogItem> {
  return adminSend('/admin/catalog', 'POST', input);
}

export function updateCatalog(
  id: string,
  draft: AdminDraft,
  revision: number,
): Promise<AdminCatalogItem> {
  return adminSend(`/admin/catalog/${encodeURIComponent(id)}`, 'PATCH', draft, revision);
}

export function publishCatalog(id: string, revision: number): Promise<AdminCatalogItem> {
  return adminSend(
    `/admin/catalog/${encodeURIComponent(id)}/publish`,
    'POST',
    {},
    revision,
  );
}

export function unpublishCatalog(id: string, revision: number): Promise<AdminCatalogItem> {
  return adminSend(
    `/admin/catalog/${encodeURIComponent(id)}/unpublish`,
    'POST',
    {},
    revision,
  );
}

export function uploadMedia(formData: FormData): Promise<MediaItem> {
  return adminSend('/admin/media', 'POST', formData);
}

export function adminErrorMessageKey(error: unknown): string {
  if (error instanceof AdminApiError) {
    switch (error.code) {
      case 'STALE_REVISION':
        return 'staleRevision';
      case 'PUBLICATION_INCOMPLETE':
        return 'publicationIncomplete';
      case 'PUBLISHED_CHILDREN':
        return 'publishedChildren';
      case 'INVALID_MEDIA':
        return 'invalidMedia';
      case 'SLUG_CONFLICT':
        return 'slugConflict';
      default:
        return 'error';
    }
  }
  return 'error';
}
