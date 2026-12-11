import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  CORS_ORIGINS: z.string().default('http://localhost:3000,http://localhost:3001'),
  DATABASE_URL: z.string().min(1),
  TEST_DATABASE_URL: z.string().optional(),
  DATABASE_SSL: z.string().default('false'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  SESSION_TTL_HOURS: z.coerce.number().default(12),
  COOKIE_DOMAIN: z.string().optional(),
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  STORAGE_DRIVER: z.enum(['local', 'supabase']).default('local'),
  UPLOAD_DIR: z.string().default('./uploads'),
  PUBLIC_API_URL: z.string().default('http://localhost:4000'),
  MAX_IMAGE_MB: z.coerce.number().default(10),
  MAX_AUDIO_MB: z.coerce.number().default(40),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_STORAGE_BUCKET: z.string().default('mithilangan-media'),
  LOGIN_RATE_LIMIT: z.coerce.number().int().positive().default(10),
  SEED_DEV_PASSWORD: z.string().default('MithilaDev#2026'),
  SEED_PUBLISH: z.string().default('true'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  // Never print values, only which keys are wrong.
  const keys = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Invalid environment configuration: ${keys}`);
}

const env = parsed.data;
const isTest = env.NODE_ENV === 'test';

export const config = {
  ...env,
  isProd: env.NODE_ENV === 'production',
  isTest,
  databaseUrl: isTest
    ? env.TEST_DATABASE_URL ?? env.DATABASE_URL.replace(/\/([^/?]+)(\?|$)/, '/$1_test$2')
    : env.DATABASE_URL,
  databaseSsl: env.DATABASE_SSL === 'true',
  corsOrigins: env.CORS_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean),
};

if (config.COOKIE_SAMESITE === 'none' && !config.isProd) {
  // Browsers only accept SameSite=None on Secure cookies, which need HTTPS.
  console.warn('COOKIE_SAMESITE=none needs HTTPS; sessions will not stick on http://localhost.');
}

if (config.isProd && config.STORAGE_DRIVER === 'supabase' && (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY)) {
  throw new Error('STORAGE_DRIVER=supabase requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
}
