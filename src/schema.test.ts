import { describe, it, expect } from 'vitest';
import { validProducts } from './schema.js';
describe('product contract', () => {
  it('accepts valid data', () =>
    expect(validProducts([{ id: 1, name: 'Notebook', price: 12 }])).toBe(true));
  it('rejects negative prices', () =>
    expect(validProducts([{ id: 1, name: 'Notebook', price: -1 }])).toBe(
      false,
    ));
});
