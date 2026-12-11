import type { Page, APIRequestContext } from '@playwright/test';
export class CatalogPage {
  constructor(private page: Page) {}
  async open() {
    await this.page.goto('/');
  }
  get heading() {
    return this.page.getByRole('heading', { name: 'Product catalog' });
  }
  get product() {
    return this.page.getByRole('listitem');
  }
}
export class CatalogApi {
  constructor(private request: APIRequestContext) {}
  products() {
    return this.request.get('/api/products');
  }
}
