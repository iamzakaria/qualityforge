import { Pool as PostgresPool } from 'pg';
import { createPool, type RowDataPacket } from 'mysql2/promise';

export interface CatalogRepository {
  save(id: string, name: string): Promise<void>;
  find(id: string): Promise<string | undefined>;
  remove(id: string): Promise<void>;
  close(): Promise<void>;
}

export function postgres(url: string): CatalogRepository {
  const pool = new PostgresPool({
    connectionString: url,
    connectionTimeoutMillis: 5000,
  });
  return {
    async save(id, name) {
      await pool.query('INSERT INTO test_catalog(id,name) VALUES ($1,$2)', [
        id,
        name,
      ]);
    },
    async find(id) {
      const result = await pool.query<{ name: string }>(
        'SELECT name FROM test_catalog WHERE id=$1',
        [id],
      );
      return result.rows[0]?.name;
    },
    async remove(id) {
      await pool.query('DELETE FROM test_catalog WHERE id=$1', [id]);
    },
    async close() {
      await pool.end();
    },
  };
}

export function mysql(url: string): CatalogRepository {
  const pool = createPool({ uri: url, connectTimeout: 5000 });
  return {
    async save(id, name) {
      await pool.execute('INSERT INTO test_catalog(id,name) VALUES (?,?)', [
        id,
        name,
      ]);
    },
    async find(id) {
      const [rows] = await pool.execute<(RowDataPacket & { name: string })[]>(
        'SELECT name FROM test_catalog WHERE id=?',
        [id],
      );
      return rows[0]?.name;
    },
    async remove(id) {
      await pool.execute('DELETE FROM test_catalog WHERE id=?', [id]);
    },
    async close() {
      await pool.end();
    },
  };
}
