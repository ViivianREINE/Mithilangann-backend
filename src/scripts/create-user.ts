/**
 * Creates a CMS account. Safe for production: this is how the first admin is made.
 *
 *   NEW_USER_PASSWORD='<at least 12 characters>' npm run user:create -- --email you@example.org --name "Your Name" --role admin
 *
 * The password is read from the NEW_USER_PASSWORD environment variable, never from the command line,
 * so it does not end up in shell history or process listings.
 */
import { parseArgs } from 'node:util';
import { eq } from 'drizzle-orm';
import { db, pool, schema } from '../db/client.js';
import { hashPassword } from '../lib/auth.js';
import { ROLES } from '../lib/taxonomy.js';

const { values } = parseArgs({ options: { email: { type: 'string' }, name: { type: 'string' }, role: { type: 'string', default: 'editor' } } });
const email = values.email?.trim().toLowerCase();
const name = values.name?.trim();
const role = values.role as (typeof ROLES)[number];
const password = process.env.NEW_USER_PASSWORD ?? '';

async function main() {
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error('Pass a valid --email.');
  if (!name) throw new Error('Pass --name.');
  if (!ROLES.includes(role)) throw new Error(`--role must be one of: ${ROLES.join(', ')}.`);
  if (password.length < 12) throw new Error('Set NEW_USER_PASSWORD to at least 12 characters.');
  const [existing] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email));
  if (existing) throw new Error(`An account for ${email} already exists.`);
  await db.insert(schema.users).values({ email, name, role, passwordHash: await hashPassword(password) });
  console.log(`Created ${role} account for ${email}.`);
}

main().then(() => pool.end()).catch((e: Error) => { console.error(e.message); process.exit(1); });
