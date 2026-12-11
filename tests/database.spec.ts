import { expect, test } from '@playwright/test';
import { mysql, postgres } from '../src/database.js';
import { catalogRecord } from '../src/data.js';

for (const [name, url, connect] of [
  ['PostgreSQL', process.env.POSTGRES_URL, postgres],
  ['MySQL', process.env.MYSQL_URL, mysql],
] as const) {
  test(`${name} round trip @REQ-DB @integration`, async () => {
    if (!url)
      throw new Error(
        `Configure the ${name} connection URL before running the database project`,
      );
    const repository = connect(url);
    const row = catalogRecord(42);
    try {
      expect(await repository.find(row.id)).toBeUndefined();
      await repository.save(row.id, row.name);
      expect(await repository.find(row.id)).toBe(row.name);
      await repository.remove(row.id);
      expect(await repository.find(row.id)).toBeUndefined();
    } finally {
      try {
        await repository.remove(row.id);
      } finally {
        await repository.close();
      }
    }
  });
}
