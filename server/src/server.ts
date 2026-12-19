import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './lib/logger.js';

const app = createApp(env);

const server = app.listen(env.PORT, () => {
  logger.info('Rangparia Vision API started', {
    port: env.PORT,
    nodeEnv: env.NODE_ENV,
    serviceRoleConfigured: Boolean(env.SUPABASE_SERVICE_ROLE_KEY)
  });
});

const shutdown = (signal: string) => {
  logger.info('Shutting down', { signal });
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10000).unref();
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
