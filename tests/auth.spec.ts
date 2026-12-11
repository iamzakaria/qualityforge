import { test, expect } from '../src/fixtures.js';

test('login rejects invalid credentials @REQ-AUTH @integration', async ({
  request,
}) => {
  const response = await request.post('/api/session', {
    data: { username: 'viewer', password: 'incorrect' },
  });
  expect(response.status()).toBe(401);
});

test('anonymous sessions cannot access inventory @REQ-AUTH @integration', async ({
  request,
}) => {
  expect((await request.get('/api/inventory')).status()).toBe(401);
});

for (const [username, status] of [
  ['viewer', 403],
  ['admin', 200],
] as const) {
  test(`${username} inventory policy and logout @REQ-AUTH @integration`, async ({
    request,
  }) => {
    const login = await request.post('/api/session', {
      data: {
        username,
        password: process.env.DEMO_PASSWORD ?? 'qualityforge-local',
      },
    });
    expect(login.status()).toBe(204);
    expect(login.headers()['set-cookie']).toContain('HttpOnly');
    const inventory = await request.get('/api/inventory');
    expect(inventory.status()).toBe(status);
    if (status === 200) expect(await inventory.json()).toEqual({ units: 25 });
    expect((await request.delete('/api/session')).status()).toBe(204);
    expect((await request.get('/api/inventory')).status()).toBe(401);
  });
}
