import { test as base, expect } from '@playwright/test';
import { CatalogPage, CatalogApi } from './catalog.js';
export const test = base.extend<{ catalog: CatalogPage; api: CatalogApi }>({
  catalog: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  api: async ({ request }, use) => {
    await use(new CatalogApi(request));
  },
});
export { expect };
