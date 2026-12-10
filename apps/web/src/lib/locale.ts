export type AppLocale = 'fa' | 'en';

export function isAppLocale(value: string): value is AppLocale {
  return value === 'fa' || value === 'en';
}
