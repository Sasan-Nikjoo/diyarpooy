'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';
import { authErrorMessageKey, register, resendVerification } from '@/lib/auth-client';

export function RegisterForm() {
  const t = useTranslations('Auth');
  const locale = useLocale() === 'en' ? 'en' : 'fa';
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  function validate(): string | null {
    if (password.length < 12 || password.length > 128) {
      return t('passwordLength');
    }
    if (password !== confirmPassword) {
      return t('passwordMismatch');
    }
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setPending(true);
    try {
      await register({ email: email.trim(), password, displayName: displayName.trim(), locale });
      setSubmitted(true);
    } catch (caught) {
      setError(t(authErrorMessageKey(caught)));
    } finally {
      setPending(false);
    }
  }

  async function handleResend() {
    setResendStatus(null);
    try {
      await resendVerification(email.trim(), locale);
      setResendStatus(t('resendSent'));
    } catch (caught) {
      setError(t(authErrorMessageKey(caught)));
    }
  }

  if (submitted) {
    return (
      <div className="space-y-4" aria-live="polite">
        <p className="rounded-lg border border-border bg-surface p-4 text-sm text-ink">
          {t('checkEmail')}
        </p>
        <button
          type="button"
          onClick={handleResend}
          className="rounded-lg border border-brand px-4 py-2 text-sm font-medium text-brand"
        >
          {t('resendVerification')}
        </button>
        {resendStatus ? <p className="text-sm text-teal">{resendStatus}</p> : null}
        <p className="text-sm text-muted">
          {t('haveAccount')}{' '}
          <Link href={`/${locale}/login`} className="font-medium text-teal underline">
            {t('login')}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1">
        <label htmlFor="register-name" className="text-sm font-medium text-ink">
          {t('displayName')}
        </label>
        <input
          id="register-name"
          type="text"
          autoComplete="name"
          required
          minLength={1}
          maxLength={80}
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="register-email" className="text-sm font-medium text-ink">
          {t('email')}
        </label>
        <input
          id="register-email"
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
        <label htmlFor="register-password" className="text-sm font-medium text-ink">
          {t('password')}
        </label>
        <input
          id="register-password"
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
        <label htmlFor="register-confirm" className="text-sm font-medium text-ink">
          {t('confirmPassword')}
        </label>
        <input
          id="register-confirm"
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
        {t('registerButton')}
      </button>

      <p className="text-xs leading-5 text-muted">
        {t('privacyNote')}{' '}
        <Link href={`/${locale}/privacy`} className="text-teal underline">
          {t('privacy')}
        </Link>
      </p>

      <p className="text-sm text-muted">
        {t('haveAccount')}{' '}
        <Link href={`/${locale}/login`} className="font-medium text-teal underline">
          {t('login')}
        </Link>
      </p>
    </form>
  );
}
