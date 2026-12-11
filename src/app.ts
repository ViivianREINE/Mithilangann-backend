import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import path from 'node:path';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { sql } from 'drizzle-orm';
import { config } from './lib/config.js';
import { errorHandler } from './lib/http.js';
import { db } from './db/client.js';
import { publicRouter } from './routes/public.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';
import { openapi } from './openapi.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({
    origin: (origin, cb) => cb(null, !origin || config.corsOrigins.includes(origin)),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Mithilangan-Client'],
  }));
  if (!config.isTest) app.use(pinoHttp({ redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'] }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', rateLimit({ windowMs: 60_000, limit: config.isTest ? 100000 : 600, standardHeaders: 'draft-7', legacyHeaders: false }));

  app.get('/api/v1/health', async (_req, res) => {
    try {
      await db.execute(sql`select 1`);
      res.json({ status: 'ok', database: 'up', time: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: 'degraded', database: 'down' });
    }
  });
  app.get('/api/v1/openapi.json', (_req, res) => { res.json(openapi); });
  app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'Mithilangan API' }));

  if (config.STORAGE_DRIVER === 'local') {
    app.use('/uploads', express.static(path.resolve(config.UPLOAD_DIR), { fallthrough: false, index: false, dotfiles: 'deny', maxAge: '7d',
      setHeaders: (res) => { res.set('X-Content-Type-Options', 'nosniff'); res.set('Content-Security-Policy', "default-src 'none'"); } }));
  }

  app.use('/api/v1/public', publicRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/admin', adminRouter);
  app.use('/api', (_req, res) => { res.status(404).json({ error: { code: 'not_found', message: 'No such endpoint' } }); });
  app.use(errorHandler);
  return app;
}
