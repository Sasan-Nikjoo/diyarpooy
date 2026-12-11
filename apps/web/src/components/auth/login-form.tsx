'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { authErrorMessageKey, login } from '@/lib/auth-client';

export function LoginForm() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await login(email.trim(), password);
      router.push(`/${locale}`);
      router.refresh();
    } catch (caught) {
      setError(t(authErrorMessageKey(caught)));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <label htmlFor="login-email" className="text-sm font-medium text-ink">
          {t('email')}
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="login-password" className="text-sm font-medium text-ink">
          {t('password')}
        </label>
        <input
          id="login-password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          required
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
        />
        <button
          type="button"
          onClick={() => setShowPassword((value) => !value)}
          className="text-xs font-medium text-teal underline"
        >
          {showPassword ? t('hidePassword') : t('showPassword')}
        </button>
      </div>

      {error ? (
        <p role="alert" aria-live="assertive" className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand px-4 py-2 font-medium text-ivory transition hover:bg-teal disabled:opacity-60"
      >
        {t('login')}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <Link href={`/${locale}/forgot-password`} className="text-teal underline">
          {t('forgotPassword')}
        </Link>
        <span className="text-muted">
          {t('noAccount')}{' '}
          <Link href={`/${locale}/register`} className="font-medium text-teal underline">
            {t('createAccount')}
          </Link>
        </span>
      </div>
    </form>
  );
}
