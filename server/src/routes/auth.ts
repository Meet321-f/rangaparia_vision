import { Router, type Request } from 'express';
import { z } from 'zod';
import { supabaseFactory } from '../lib/supabase.js';
import { logger } from '../lib/logger.js';
import { requireAuth } from '../middleware/requireAuth.js';
import type { AppEnv } from '../config/env.js';

export const authRouter = Router();

const email = z.string().trim().toLowerCase().email().max(254);

const loginSchema = z.object({
  email,
  password: z.string().min(6).max(128)
}).strict();

const signUpSchema = z.object({
  email,
  password: z.string().min(8).max(128),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().max(80).optional().or(z.literal('')),
  phone: z.string().trim().regex(/^[+0-9 ()-]{7,20}$/).optional().or(z.literal(''))
}).strict();

const passwordResetSchema = z.object({ email }).strict();

const sessionPayload = (session: { access_token: string; refresh_token: string; expires_at?: number }) => ({
  accessToken: session.access_token,
  refreshToken: session.refresh_token,
  expiresAt: session.expires_at
});

const appEnv = (req: Request) => req.app.locals.env as AppEnv;

authRouter.post('/login', async (req, res, next) => {
  try {
    const payload = loginSchema.parse(req.body);
    // Fresh client per request: no session is shared between users.
    const client = supabaseFactory.anon();
    const { data, error } = await client.auth.signInWithPassword(payload);

    if (error || !data.session || !data.user) {
      return res.status(401).json({ error: 'Invalid email or password.', code: 'invalid_credentials', requestId: req.id });
    }

    return res.status(200).json({
      user: { id: data.user.id, email: data.user.email },
      session: sessionPayload(data.session),
      requestId: req.id
    });
  } catch (error) {
    return next(error);
  }
});

authRouter.post('/admin-login', async (req, res, next) => {
  try {
    const payload = loginSchema.parse(req.body);
    const client = supabaseFactory.anon();
    const { data, error } = await client.auth.signInWithPassword(payload);

    if (error || !data.session || !data.user) {
      return res.status(401).json({ error: 'Invalid administrator credentials.', code: 'invalid_credentials', requestId: req.id });
    }

    const { data: authData, error: authError } = await supabaseFactory
      .forToken(data.session.access_token)
      .rpc('check_is_admin');

    if (authError || !authData?.is_admin) {
      // Revoke the session that was just issued; scoped to this client only.
      await client.auth.signOut().catch(() => undefined);
      return res.status(403).json({ error: 'Account is not authorized for administrator access.', code: 'forbidden', requestId: req.id });
    }

    return res.status(200).json({
      user: { id: data.user.id, email: data.user.email, role: authData.role },
      session: sessionPayload(data.session),
      requestId: req.id
    });
  } catch (error) {
    return next(error);
  }
});

authRouter.post('/register', async (req, res, next) => {
  try {
    const payload = signUpSchema.parse(req.body);
    const client = supabaseFactory.anon();
    const { data, error } = await client.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        emailRedirectTo: `${appEnv(req).APP_URL}/login`,
        data: {
          first_name: payload.firstName,
          last_name: payload.lastName ?? '',
          phone: payload.phone ?? ''
        }
      }
    });

    if (error) {
      const code = (error as { code?: string }).code;
      // Enumeration-safe: an existing account gets the same response as a new one.
      if (code === 'user_already_exists' || /already registered/i.test(error.message)) {
        return res.status(200).json({ needsEmailVerification: true, requestId: req.id });
      }
      if (code === 'weak_password') {
        return res.status(400).json({ error: 'Password does not meet the strength requirements.', code: 'weak_password', requestId: req.id });
      }
      logger.warn('Registration failed', { requestId: req.id, code });
      return res.status(400).json({ error: 'Registration could not be completed.', code: 'registration_failed', requestId: req.id });
    }

    return res.status(200).json({ needsEmailVerification: !data.session, requestId: req.id });
  } catch (error) {
    return next(error);
  }
});

authRouter.post('/password-reset', async (req, res, next) => {
  try {
    const payload = passwordResetSchema.parse(req.body);
    // Redirect comes from trusted config, never from the Host header.
    const { error } = await supabaseFactory.anon().auth.resetPasswordForEmail(payload.email, {
      redirectTo: `${appEnv(req).APP_URL}/reset-password`
    });

    if (error) {
      logger.warn('Password reset request failed', { requestId: req.id, code: (error as { code?: string }).code });
    }

    // Always identical response to avoid account enumeration.
    return res.status(200).json({
      message: 'If an account exists for this email, password reset instructions have been sent.',
      requestId: req.id
    });
  } catch (error) {
    return next(error);
  }
});

authRouter.get('/session', requireAuth, (req, res) => {
  return res.status(200).json({ user: req.user, requestId: req.id });
});
