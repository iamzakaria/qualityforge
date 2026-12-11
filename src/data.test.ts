import { expect, test } from 'vitest';
import { catalogRecord } from './data.js';
test('seeded data stays stable while row IDs are isolated', () => {
  const first = catalogRecord(42);
  const second = catalogRecord(42);
  expect(first.name).toBe(second.name);
  expect(first.id).not.toBe(second.id);
});
