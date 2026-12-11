import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { config } from '../lib/config.js';
import * as schema from './schema.js';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined,
  max: config.isTest ? 4 : 10,
});

export const db = drizzle(pool, { schema });
export type DB = typeof db;
export { schema };
