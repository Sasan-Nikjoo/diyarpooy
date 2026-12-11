'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { logout } from '@/lib/auth-client';

export function LogoutButton() {
  const t = useTranslations('Nav');
  const router = useRouter();
  const locale = useLocale();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    try {
      await logout();
      router.push(`/${locale}`);
      router.refresh();
    } catch {
      return;
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-ink transition hover:bg-sand disabled:opacity-60"
    >
      {t('logout')}
    </button>
  );
}
