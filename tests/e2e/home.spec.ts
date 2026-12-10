import { expect, test } from '@playwright/test';

test('Persian home renders published fixture catalog', async ({ page }) => {
  await page.goto('/fa');

  await expect(page.getByRole('heading', { name: 'ایران را به سبک خودت کشف کن.' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'میدان نقش جهان' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'اصفهان' })).toBeVisible();
});

test('switches to English and opens a place detail', async ({ page }) => {
  await page.goto('/fa');
  await page.getByRole('link', { name: 'تغییر زبان' }).click();

  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole('heading', { name: 'Discover Iran. Your Way.' })).toBeVisible();

  const placeCard = page.locator('article').filter({ hasText: 'Naqsh-e Jahan Square' }).first();
  await placeCard.getByRole('link', { name: 'View place' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Naqsh-e Jahan Square' })).toBeVisible();
});

test('search from the Persian home page returns matching published places', async ({ page }) => {
  await page.goto('/fa');
  await page.getByRole('searchbox', { name: 'جست‌وجوی مکان' }).fill('نقش');
  await page.getByRole('button', { name: 'جست‌وجو' }).click();

  await expect(page).toHaveURL(/\/fa\/explore\?q=/);
  await expect(page.getByRole('heading', { name: 'میدان نقش جهان' })).toBeVisible();
});
