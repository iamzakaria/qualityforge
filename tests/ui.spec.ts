import { test, expect } from '../src/fixtures.js';
import AxeBuilder from '@axe-core/playwright';
test('catalog displays product @REQ-UI @smoke', async ({ catalog }) => {
  await catalog.open();
  await expect(catalog.heading).toBeVisible();
  await expect(catalog.product).toContainText('Notebook');
});
test('catalog accessibility @REQ-A11Y @a11y', async ({ catalog, page }) => {
  await catalog.open();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});
