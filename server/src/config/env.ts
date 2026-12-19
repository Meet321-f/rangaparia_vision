import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const DEV_PLACEHOLDERS = new Set([
  'https://localhost:54321',
  'development-anon-key',
  'development-service-role-key'
]);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CORS_ORIGIN: z.string().min(1),
  // Public site URL used to build password-reset links. Never derived from request headers.
  APP_URL: z.string().url().default('http://localhost:5173'),
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(10),
  // Optional: only required for server-side privileged operations.
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10).optional(),
  // Number of reverse-proxy hops to trust for client IP (0 = none).
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(120),
  AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60000),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(20)
});

export type AppEnv = z.infer<typeof envSchema>;

export const loadEnv = (source: NodeJS.ProcessEnv = process.env): AppEnv => {
  const isProduction = source.NODE_ENV === 'production';
  const devDefault = (value: string | undefined, fallback: string) =>
    value ?? (isProduction ? undefined : fallback);

  const parsed = envSchema.safeParse({
    ...source,
    SUPABASE_URL: devDefault(source.SUPABASE_URL ?? source.VITE_SUPABASE_URL, 'https://localhost:54321'),
    SUPABASE_ANON_KEY: devDefault(source.SUPABASE_ANON_KEY ?? source.VITE_SUPABASE_ANON_KEY, 'development-anon-key'),
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY ?? source.SUPABASE_SERVICE_KEY ?? undefined,
    CORS_ORIGIN: devDefault(source.CORS_ORIGIN, 'http://localhost:5173,http://127.0.0.1:5173')
  });

  if (!parsed.success) {
    // Only field names and rule messages are reported; values are never printed.
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }

  if (isProduction) {
    const data = parsed.data;
    const placeholders = [
      ['SUPABASE_URL', data.SUPABASE_URL],
      ['SUPABASE_ANON_KEY', data.SUPABASE_ANON_KEY],
      ['SUPABASE_SERVICE_ROLE_KEY', data.SUPABASE_SERVICE_ROLE_KEY ?? '']
    ].filter(([, v]) => DEV_PLACEHOLDERS.has(v) || v.includes('['));
    if (placeholders.length) {
      throw new Error(`Invalid environment configuration: placeholder values for ${placeholders.map(([k]) => k).join(', ')}`);
    }
    if (data.CORS_ORIGIN.split(',').some((o) => o.trim() === '*' || o.includes('localhost'))) {
      throw new Error('Invalid environment configuration: CORS_ORIGIN must list explicit production origins');
    }
    if (!data.APP_URL.startsWith('https://')) {
      throw new Error('Invalid environment configuration: APP_URL must use https in production');
    }
  }

  return parsed.data;
};

export const env = loadEnv();
