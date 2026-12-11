import { expect, test } from '@playwright/test';

const ADMIN_EMAIL = 'e2e-admin@example.com';
const ADMIN_PASSWORD = 'E2e admin password 123!';

test('admin can log in, open the content list and create a draft', async ({ page }) => {
  await page.goto('/en/login');
  await page.getByLabel('Email').fill(ADMIN_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/en$/);

  await page.goto('/en/admin');
  await expect(page.getByRole('heading', { name: 'Content admin' })).toBeVisible();

  await page.goto('/en/admin/places');
  await expect(page.getByRole('heading', { name: 'Places' })).toBeVisible();
  await page.getByRole('link', { name: 'New record' }).click();

  const slug = `admin-e2e-${Date.now()}`;
  await page.locator('#admin-slug').fill(slug);
  await page.locator('#admin-destination').selectOption({ label: 'Isfahan' });
  await page.locator('#admin-category').selectOption({ label: 'History & Culture' });
  await page.locator('#admin-fa-name').fill('مکان آزمون مدیریت');
  await page.locator('#admin-fa-description').fill('توضیح کوتاه برای آزمون رابط مدیریت.');
  await page.locator('#admin-en-name').fill('Admin E2E Place');
  await page.locator('#admin-en-description').fill('Short description for the admin interface test.');
  await page.getByRole('button', { name: 'Create' }).click();

  await expect(page).toHaveURL(new RegExp(`/en/admin/places/[0-9a-f-]+$`));
  await expect(page.getByRole('heading', { name: 'Admin E2E Place' })).toBeVisible();
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('Draft saved.')).toBeVisible();
});
