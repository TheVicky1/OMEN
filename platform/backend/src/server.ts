import { getEnv } from './config/env.js';
import { createApp } from './app.js';

try {
  const env = getEnv();
  const app = createApp(env.FRONTEND_URL);

  const server = app.listen(env.PORT, () => {
    console.log(`[OMEN:Server] Server listening on port ${env.PORT} in ${env.NODE_ENV} mode`);
  });

  // Graceful shutdown handling
  const shutdown = (signal: string) => {
    console.log(`[OMEN:Server] Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      console.log('[OMEN:Server] Closed out remaining connections.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
} catch (error) {
  console.error('[OMEN:Server] Startup failed:', error);
  process.exit(1);
}
