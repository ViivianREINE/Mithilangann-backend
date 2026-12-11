import { createApp } from './app.js';
import { config } from './lib/config.js';
import { pool } from './db/client.js';

const app = createApp();
const server = app.listen(config.PORT, () => {
  console.log(`Mithilangan API listening on http://localhost:${config.PORT} (docs at /api/v1/docs)`);
});

const shutdown = () => { server.close(() => { pool.end().finally(() => process.exit(0)); }); };
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
