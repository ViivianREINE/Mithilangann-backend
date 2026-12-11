import { db, schema } from '../db/client.js';

type Tx = Pick<typeof db, 'insert'>;

export async function audit(tx: Tx, actorId: string | null | undefined, action: string, entityType: string, entityId: string | null, meta: Record<string, unknown> = {}) {
  await tx.insert(schema.auditLogs).values({ actorId: actorId ?? null, action, entityType, entityId, meta });
}
