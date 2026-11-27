import express, { Express } from 'express';
import path from 'node:path';
import { createEventsRouter } from './routes/events.js';
import { createHealthRouter } from './routes/health.js';
import { createSavesRouter } from './routes/saves.js';

export interface ServerAppOptions {
  saveDataDir?: string;
  allowedOrigins?: string[];
}

export function createApiApp(options: ServerAppOptions = {}): Express {
  const app = express();
  const saveDataDir =
    options.saveDataDir ??
    process.env.SAVE_DATA_DIR ??
    path.resolve(import.meta.dirname, '../../data/saves');

  const allowedOrigins = new Set(
    (options.allowedOrigins ??
      (
        process.env.CLIENT_ORIGIN ||
        'http://localhost:3000,https://reviewvex.site,https://www.reviewvex.site'
      )
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean))
  );

  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const origin = req.headers.origin;
    if (origin && allowedOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  });

  const savesRouter = createSavesRouter(saveDataDir);
  app.use('/api/health', createHealthRouter());
  app.use('/api/save', savesRouter);
  app.use('/api/saves', savesRouter);
  app.use('/api/events', createEventsRouter());

  return app;
}
