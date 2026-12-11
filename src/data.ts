import { randomUUID } from 'node:crypto';
import { Faker, en } from '@faker-js/faker';

/** Stable values for assertions; a unique ID isolates parallel writes. */
export function catalogRecord(seed: number) {
  const faker = new Faker({ locale: en, seed });
  return { id: randomUUID(), name: faker.commerce.productName() };
}
