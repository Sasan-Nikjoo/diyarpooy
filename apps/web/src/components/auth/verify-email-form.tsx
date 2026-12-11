'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { authErrorMessageKey, verifyEmail } from '@/lib/auth-client';

export function VerifyEmailForm() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const [token, setToken] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    setToken(params.get('token'));
    setChecked(true);
  }, []);

  async function handleVerify() {
    if (!token) {
      setError(t('verifyInvalid'));
      return;
    }
    setError(null);
    setPending(true);
    try {
      await verifyEmail(token);
      setSuccess(true);
    } catch (caught) {
      setError(t(authErrorMessageKey(caught)));
    } finally {
      setPending(false);
    }
  }

  if (!checked) {
    return <p className="text-sm text-muted">{t('verifying')}</p>;
  }

  if (!token) {
    return (
      <div className="space-y-4">
        <p role="alert" className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
          {t('verifyInvalid')}
        </p>
        <Link href={`/${locale}/login`} className="text-sm font-medium text-teal underline">
          {t('loginLink')}
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="space-y-4" aria-live="polite">
        <p className="rounded-lg border border-border bg-surface p-4 text-sm text-ink">
          {t('verified')}
        </p>
        <Link
          href={`/${locale}/login`}
          className="inline-block rounded-lg bg-brand px-4 py-2 text-sm font-medium text-ivory"
        >
          {t('loginLink')}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p role="alert" aria-live="assertive" className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={handleVerify}
        disabled={pending}
        className="w-full rounded-lg bg-brand px-4 py-2 font-medium text-ivory transition hover:bg-teal disabled:opacity-60"
      >
        {pending ? t('verifying') : t('verifyButton')}
      </button>
    </div>
  );
}
