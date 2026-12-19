import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

let pool = new Pool(
  env.databaseUrl
    ? {
        connectionString: env.databaseUrl,
        ssl: env.nodeEnv === 'production' && process.env.PGSSLMODE === 'require'
          ? { rejectUnauthorized: false }
          : false,
      }
    : {
        host: env.pgHost,
        port: env.pgPort,
        user: env.pgUser,
        password: env.pgPassword,
        database: env.pgDatabase,
      }
);

export function setPool(customPool) {
  pool = customPool;
}

export function getPool() {
  return pool;
}

export async function query(text, params = []) {
  return pool.query(text, params);
}

export async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
