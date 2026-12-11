import { expect, test } from '@playwright/test';
import { clearMailpit, waitForToken } from './mailpit';

test('registration, email verification, login and logout through the UI', async ({ page }) => {
  await clearMailpit();

  const email = `e2e-${Date.now()}@example.com`;
  const password = 'E2e secure password 123!';
  const displayName = 'E2E Traveler';

  await page.goto('/en/register');
  await page.getByLabel('Display name').fill(displayName);
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByLabel('Confirm new password').fill(password);
  await page.getByRole('button', { name: 'Create account' }).click();

  await expect(page.getByText(/verification link has been sent/i)).toBeVisible();

  const token = await waitForToken(email);

  await page.goto(`/en/verify-email#token=${token}`);
  await page.getByRole('button', { name: 'Verify email' }).click();
  await expect(page.getByText('Email verified.')).toBeVisible();

  await page.getByRole('link', { name: 'Go to sign in' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByText(displayName)).toBeVisible();

  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
});
