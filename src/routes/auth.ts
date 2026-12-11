import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { eq, sql } from 'drizzle-orm';
import { db, schema } from '../db/client.js';
import { ApiError, asyncHandler, parse } from '../lib/http.js';
import bcrypt from 'bcryptjs';
import { authenticate, cookieOptions, SESSION_COOKIE, signSession, verifyPassword } from '../lib/auth.js';
import { audit } from '../lib/audit.js';
import { config } from '../lib/config.js';

export const authRouter = Router();
const DUMMY_HASH = bcrypt.hashSync('timing-equaliser', 12);

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: config.isTest ? 1000 : config.LOGIN_RATE_LIMIT, standardHeaders: 'draft-7', legacyHeaders: false,
  message: { error: { code: 'rate_limited', message: 'Too many sign-in attempts. Try again in a few minutes.' } } });

authRouter.post('/login', loginLimiter, asyncHandler(async (req, res) => {
  const { email, password } = parse(z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) }), req.body);
  const [u] = await db.select().from(schema.users).where(sql`lower(${schema.users.email}) = ${email.toLowerCase()}`);
  // Same message and similar timing for unknown email vs wrong password.
  const ok = u ? await verifyPassword(password, u.passwordHash) : await verifyPassword(password, DUMMY_HASH);
  if (!u || !ok || !u.active) {
    await audit(db, u?.id, 'auth.login_failed', 'user', u?.id ?? null, {});
    throw new ApiError(401, 'invalid_credentials', 'Email or password is incorrect');
  }
  const user = { id: u.id, email: u.email, name: u.name, role: u.role };
  const token = signSession(user);
  await db.update(schema.users).set({ lastLoginAt: new Date() }).where(eq(schema.users.id, u.id));
  await audit(db, u.id, 'auth.login', 'user', u.id, {});
  res.cookie(SESSION_COOKIE, token, cookieOptions());
  // The token is also returned for non-browser clients (scripts, tests). The CMS relies on the httpOnly cookie only.
  res.json({ data: { user, token } });
}));

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { ...cookieOptions(), maxAge: undefined });
  res.json({ data: { ok: true } });
});

authRouter.get('/me', authenticate, (req, res) => { res.json({ data: { user: req.user } }); });
