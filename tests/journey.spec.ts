import { test, expect } from '../src/fixtures.js';

test('inventory sign-in and sign-out @REQ-UI @e2e @regression', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Inventory' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.getByLabel('Username').fill('admin');
  await page
    .getByLabel('Password')
    .fill(process.env.DEMO_PASSWORD ?? 'qualityforge-local');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Inventory' })).toBeVisible();
  await expect(page.getByText('25 units')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});
