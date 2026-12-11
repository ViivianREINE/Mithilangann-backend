/** Development-only: drops all Mithilangan tables. Refuses to run in production. */
import { pool } from './client.js';
import { config } from '../lib/config.js';

if (config.isProd) {
  console.error('Refusing to reset a production database.');
  process.exit(1);
}

await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;');
console.log('Database reset.');
await pool.end();
