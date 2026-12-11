'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { authErrorMessageKey, forgotPassword } from '@/lib/auth-client';

export function ForgotPasswordForm() {
  const t = useTranslations('Auth');
  const locale = useLocale() === 'en' ? 'en' : 'fa';
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await forgotPassword(email.trim(), locale);
      setSent(true);
    } catch (caught) {
      setError(t(authErrorMessageKey(caught)));
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div className="space-y-4" aria-live="polite">
        <p className="rounded-lg border border-border bg-surface p-4 text-sm text-ink">
          {t('resetSent')}
        </p>
        <Link href={`/${locale}/login`} className="text-sm font-medium text-teal underline">
          {t('loginLink')}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <label htmlFor="forgot-email" className="text-sm font-medium text-ink">
          {t('email')}
        </label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
        />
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
        {t('sendReset')}
      </button>

      <p className="text-sm text-muted">
        {t('haveAccount')}{' '}
        <Link href={`/${locale}/login`} className="font-medium text-teal underline">
          {t('login')}
        </Link>
      </p>
    </form>
  );
}
