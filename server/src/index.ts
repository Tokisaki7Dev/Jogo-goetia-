import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createApiApp } from './app.js';

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const workspaceRoot = path.resolve(import.meta.dirname, '../..');
const clientDir = path.resolve(workspaceRoot, 'client');
const clientDistDir = path.resolve(clientDir, 'dist');
const saveDataDir = process.env.SAVE_DATA_DIR
  ? path.resolve(workspaceRoot, 'server', process.env.SAVE_DATA_DIR)
  : path.resolve(workspaceRoot, 'server/data/saves');

async function bootstrap(): Promise<void> {
  const app = createApiApp({ saveDataDir });
  const httpServer = http.createServer(app);

  if (!IS_PRODUCTION) {
    const vitePkg = 'vite';
    const viteMod = (await import(vitePkg)) as {
      createServer: (config: Record<string, unknown>) => Promise<{
        middlewares: express.RequestHandler;
      }>;
    };

    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await viteMod.createServer({
      configFile: path.resolve(clientDir, 'vite.config.ts'),
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: { server: httpServer },
        watch: disableHmr ? null : {},
      },
      appType: 'spa',
    });

    app.use(vite.middlewares);
  } else if (fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.resolve(clientDistDir, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.status(200).json({
        status: 'ok',
        message: 'Ars Goetia API online. Build client/dist para servir o front-end.',
      });
    });
  }

  httpServer.listen(PORT, HOST, () => {
    console.log(`[ars-goetia-server] http://${HOST}:${PORT} (${IS_PRODUCTION ? 'prod' : 'dev'})`);
  });
}

bootstrap().catch((error) => {
  console.error('[ars-goetia-server] fatal startup error:', error);
  process.exit(1);
});
