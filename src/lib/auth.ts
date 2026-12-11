import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { config } from './config.js';
import { ApiError, forbidden } from './http.js';
import { db, schema } from '../db/client.js';
import type { Role } from './taxonomy.js';

export const SESSION_COOKIE = 'mth_session';
const RANK: Record<Role, number> = { editor: 1, reviewer: 2, publisher: 3, admin: 4 };

export interface AuthUser { id: string; email: string; name: string; role: Role }
declare module 'express-serve-static-core' {
  interface Request { user?: AuthUser }
}

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export function signSession(user: AuthUser) {
  return jwt.sign({ sub: user.id, role: user.role }, config.JWT_SECRET, { expiresIn: `${config.SESSION_TTL_HOURS}h`, issuer: 'mithilangan-api' });
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: config.isProd || config.COOKIE_SAMESITE === 'none',
    sameSite: config.COOKIE_SAMESITE,
    domain: config.COOKIE_DOMAIN || undefined,
    maxAge: config.SESSION_TTL_HOURS * 3600 * 1000,
    path: '/',
  };
}

/** Accepts the httpOnly session cookie (CMS) or an Authorization: Bearer token (scripts/tests). */
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : req.cookies?.[SESSION_COOKIE];
    if (!token) throw new ApiError(401, 'unauthenticated', 'Please sign in');
    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(token, config.JWT_SECRET, { issuer: 'mithilangan-api' }) as jwt.JwtPayload;
    } catch {
      throw new ApiError(401, 'session_expired', 'Your session has expired, please sign in again');
    }
    const [u] = await db.select().from(schema.users).where(eq(schema.users.id, String(payload.sub)));
    if (!u || !u.active) throw new ApiError(401, 'unauthenticated', 'Account not found or disabled');
    req.user = { id: u.id, email: u.email, name: u.name, role: u.role };
    // Cookie-authenticated state-changing requests must carry the CMS header (CSRF defence in depth on top of SameSite=Lax).
    if (!header && !['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers['x-mithilangan-client'] !== 'cms') {
      throw new ApiError(403, 'csrf', 'Missing client header');
    }
    next();
  } catch (e) { next(e); }
}

export const atLeast = (user: AuthUser | undefined, role: Role) => !!user && RANK[user.role] >= RANK[role];

export const requireRole = (role: Role) => (req: Request, _res: Response, next: NextFunction) => {
  if (!atLeast(req.user, role)) return next(forbidden(`This action requires the ${role} role or higher`));
  next();
};
