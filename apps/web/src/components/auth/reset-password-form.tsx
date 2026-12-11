'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState, type FormEvent } from 'react';
import { authErrorMessageKey, resetPassword } from '@/lib/auth-client';

export function ResetPasswordForm() {
  const t = useTranslations('Auth');
  const locale = useLocale();
  const [token, setToken] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    setToken(params.get('token'));
    setChecked(true);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) {
      setError(t('invalidToken'));
      return;
    }
    if (password.length < 12 || password.length > 128) {
      setError(t('passwordLength'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }

    setError(null);
    setPending(true);
    try {
      await resetPassword(token, password);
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
          {t('invalidToken')}
        </p>
        <Link href={`/${locale}/forgot-password`} className="text-sm font-medium text-teal underline">
          {t('forgotPassword')}
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="space-y-4" aria-live="polite">
        <p className="rounded-lg border border-border bg-surface p-4 text-sm text-ink">
          {t('resetSuccess')}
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
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <label htmlFor="reset-password" className="text-sm font-medium text-ink">
          {t('newPassword')}
        </label>
        <input
          id="reset-password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          minLength={12}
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

      <div className="space-y-1">
        <label htmlFor="reset-confirm" className="text-sm font-medium text-ink">
          {t('confirmPassword')}
        </label>
        <input
          id="reset-confirm"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          required
          minLength={12}
          maxLength={128}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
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
        {t('resetButton')}
      </button>
    </form>
  );
}
