import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from './config.js';

export interface StoredFile { key: string; url: string }

const safeExt = (name: string) => (path.extname(name).toLowerCase().match(/^\.[a-z0-9]{1,5}$/)?.[0] ?? '');

/**
 * Storage abstraction. Browser code never sees credentials: uploads always pass through this API.
 * - local: writes to UPLOAD_DIR, served read-only at /uploads (development)
 * - supabase: writes to a Supabase Storage bucket using the service role key (production)
 */
export async function putFile(buf: Buffer, originalName: string, mime: string): Promise<StoredFile> {
  const now = new Date();
  const key = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}/${crypto.randomUUID()}${safeExt(originalName)}`;
  if (config.STORAGE_DRIVER === 'supabase') {
    const base = config.SUPABASE_URL!.replace(/\/$/, '');
    const res = await fetch(`${base}/storage/v1/object/${config.SUPABASE_STORAGE_BUCKET}/${key}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': mime, 'x-upsert': 'false' },
      body: new Uint8Array(buf),
    });
    if (!res.ok) throw new Error(`Storage upload failed with status ${res.status}`);
    return { key, url: `${base}/storage/v1/object/public/${config.SUPABASE_STORAGE_BUCKET}/${key}` };
  }
  const dest = path.resolve(config.UPLOAD_DIR, key);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, buf);
  return { key, url: `${config.PUBLIC_API_URL.replace(/\/$/, '')}/uploads/${key}` };
}

export async function removeFile(key: string | null | undefined) {
  if (!key) return;
  if (config.STORAGE_DRIVER === 'supabase') {
    const base = config.SUPABASE_URL!.replace(/\/$/, '');
    await fetch(`${base}/storage/v1/object/${config.SUPABASE_STORAGE_BUCKET}/${key}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${config.SUPABASE_SERVICE_ROLE_KEY}` },
    }).catch(() => undefined);
    return;
  }
  const resolved = path.resolve(config.UPLOAD_DIR, key);
  if (!resolved.startsWith(path.resolve(config.UPLOAD_DIR))) return;
  await unlink(resolved).catch(() => undefined);
}

/** Checks magic bytes so a renamed executable cannot be stored as an image or audio file. */
export function sniffMime(buf: Buffer): string | null {
  const h = buf.subarray(0, 16);
  if (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) return 'image/jpeg';
  if (h.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (h.toString('ascii', 0, 4) === 'RIFF' && h.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (h.toString('ascii', 0, 4) === 'RIFF' && h.toString('ascii', 8, 12) === 'WAVE') return 'audio/wav';
  if (h.toString('ascii', 0, 3) === 'ID3' || (h[0] === 0xff && (h[1] & 0xe0) === 0xe0)) return 'audio/mpeg';
  if (h.toString('ascii', 0, 4) === 'OggS') return 'audio/ogg';
  if (h.toString('ascii', 4, 8) === 'ftyp') return 'audio/mp4';
  if (h.toString('ascii', 0, 4) === 'fLaC') return 'audio/flac';
  if (h.toString('ascii', 0, 5) === '%PDF-') return 'application/pdf';
  return null;
}
