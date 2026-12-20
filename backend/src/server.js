import app from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.port, () => {
  console.log(`[AI Workspace API] Listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
