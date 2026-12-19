import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { loadEnv, type AppEnv } from './config/env.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { errorHandler, notFoundMiddleware } from './middleware/errorHandler.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { profileRouter } from './routes/profile.js';

export const createApp = (runtimeEnv: AppEnv = loadEnv()) => {
  const app = express();
  app.locals.env = runtimeEnv;
  app.disable('x-powered-by');
  // Required so rate limiting keys on the real client IP behind a proxy/LB.
  app.set('trust proxy', runtimeEnv.TRUST_PROXY);

  const allowedOrigins = runtimeEnv.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);

  app.use(helmet({ crossOriginResourcePolicy: false }));
  app.use(cors({
    origin: (origin, cb) => {
      // Non-browser clients (no Origin header) are allowed; browsers must match the allowlist.
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: false,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id'],
    maxAge: 600
  }));
  app.use(express.json({ limit: '1mb' }));
  app.use(requestIdMiddleware);

  const limiterMessage = { error: 'Too many requests. Please try again later.', code: 'rate_limit_exceeded' };

  const apiLimiter = rateLimit({
    windowMs: runtimeEnv.RATE_LIMIT_WINDOW_MS,
    limit: runtimeEnv.RATE_LIMIT_MAX,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: limiterMessage
  });

  // Stricter limiter for credential and email-sending endpoints (brute force / email bombing).
  const authLimiter = rateLimit({
    windowMs: runtimeEnv.AUTH_RATE_LIMIT_WINDOW_MS,
    limit: runtimeEnv.AUTH_RATE_LIMIT_MAX,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: limiterMessage
  });

  app.use('/api', apiLimiter);
  app.use(['/api/auth/login', '/api/auth/admin-login', '/api/auth/register', '/api/auth/password-reset'], authLimiter);

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/profile', profileRouter);

  app.use(notFoundMiddleware);
  app.use(errorHandler);

  return app;
};

export default createApp;
