export type PublicUser = {
  id: string;
  email: string;
  displayName: string;
  locale: string;
  role: 'user' | 'admin';
};

export class AuthApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(`Auth API request failed with status ${status}`);
    this.name = 'AuthApiError';
  }
}

let csrfToken: string | null = null;

export async function getCsrfToken(): Promise<string> {
  if (csrfToken) {
    return csrfToken;
  }

  const response = await fetch('/api/v1/auth/csrf', {
    credentials: 'include',
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new AuthApiError(response.status, 'CSRF_FAILED');
  }
  const body = (await response.json()) as { token: string };
  csrfToken = body.token;
  return csrfToken;
}

async function post<T>(path: string, body: unknown = {}): Promise<T> {
  const token = await getCsrfToken();
  const response = await fetch(`/api/v1${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': token,
    },
    body: JSON.stringify(body),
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
      // Keep the generic error code if the body is not JSON.
    }
    throw new AuthApiError(response.status, code);
  }

  return (await response.json()) as T;
}

export async function login(email: string, password: string): Promise<PublicUser> {
  const user = await post<PublicUser>('/auth/login', { email, password });
  csrfToken = null;
  return user;
}

export async function logout(): Promise<void> {
  await post('/auth/logout');
  csrfToken = null;
}

export async function register(input: {
  email: string;
  password: string;
  displayName: string;
  locale: 'fa' | 'en';
}): Promise<void> {
  await post('/auth/register', input);
}

export async function resendVerification(email: string, locale: 'fa' | 'en'): Promise<void> {
  await post('/auth/resend-verification', { email, locale });
}

export async function verifyEmail(token: string): Promise<void> {
  await post('/auth/verify-email', { token });
}

export async function forgotPassword(email: string, locale: 'fa' | 'en'): Promise<void> {
  await post('/auth/forgot-password', { email, locale });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await post('/auth/reset-password', { token, password });
  csrfToken = null;
}

export function authErrorMessageKey(error: unknown): string {
  if (error instanceof AuthApiError) {
    switch (error.code) {
      case 'INVALID_CREDENTIALS':
      case 'UNAUTHENTICATED':
        return 'invalidCredentials';
      case 'RATE_LIMITED':
        return 'rateLimited';
      case 'INVALID_TOKEN':
        return 'invalidToken';
      case 'INVALID_INPUT':
        return 'invalidInput';
      default:
        return 'genericError';
    }
  }
  return 'genericError';
}
