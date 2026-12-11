import { test, expect } from '../src/fixtures.js';
test('catalog visual @REQ-VISUAL @visual', async ({ catalog, page }) => {
  await catalog.open();
  await expect(page).toHaveScreenshot('catalog.png', {
    animations: 'disabled',
  });
});
