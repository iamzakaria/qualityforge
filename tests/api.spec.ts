import { test, expect } from '../src/fixtures.js';
import { validProducts } from '../src/schema.js';
test('products contract @REQ-API @smoke @contract @integration', async ({
  api,
}) => {
  const response = await api.products();
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  expect(validProducts(await response.json())).toBe(true);
});
test('unknown endpoint returns 404 @REQ-API @negative', async ({ request }) => {
  expect((await request.get('/missing')).status()).toBe(404);
});
test('security response headers @REQ-HEADERS @security', async ({ api }) => {
  const r = await api.products();
  expect(r.headers()['x-content-type-options']).toBe('nosniff');
  expect(r.headers()['content-security-policy']).toContain(
    "frame-ancestors 'none'",
  );
});
