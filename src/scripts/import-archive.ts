/**
 * Loads the researched starter archive into an EMPTY database, attributing every action to one existing admin.
 * Works in production. Without --publish, entries stop at "in review" so the team can review them in the CMS
 * before anything goes public. With --publish, entries whose researched state is "published" are approved and
 * published by that admin (the admin self-approval exception), and the audit log records who did it.
 *
 *   npm run archive:import -- --as admin@example.org            # review first (recommended)
 *   npm run archive:import -- --as admin@example.org --publish  # publish immediately
 */
import { parseArgs } from 'node:util';
import { eq } from 'drizzle-orm';
import { db, pool, schema } from '../db/client.js';
import type { AuthUser } from '../lib/auth.js';
import { assertEmpty, loadArchive } from '../seed/index.js';

const { values } = parseArgs({ options: { as: { type: 'string' }, publish: { type: 'boolean', default: false } } });

async function main() {
  const email = values.as?.trim().toLowerCase();
  if (!email) throw new Error('Pass --as <admin email> (create one first with npm run user:create).');
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!u || !u.active) throw new Error(`No active account for ${email}.`);
  if (u.role !== 'admin') throw new Error('The importing account must be an admin.');
  await assertEmpty();
  const actor: AuthUser = { id: u.id, email: u.email, name: u.name, role: u.role };
  const { published } = await loadArchive({ editor: actor, reviewer: actor, publisher: actor }, { publish: values.publish });
  console.log(values.publish ? `Published ${published} entries.` : 'Entries are waiting in review in the CMS.');
}

main().then(() => pool.end()).catch((e: Error) => { console.error(e.message); process.exit(1); });
