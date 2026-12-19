import type { NextFunction, Request, Response } from 'express';
import { supabase } from '../lib/supabase.js';

const JWT_SHAPE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

export const extractBearerToken = (req: Request): string | undefined => {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return undefined;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() || undefined;
};

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  const accessToken = extractBearerToken(req);

  if (!accessToken) {
    return res.status(401).json({ error: 'Authentication required.', code: 'auth_required', requestId: req.id });
  }

  if (accessToken.length > 4096 || !JWT_SHAPE.test(accessToken)) {
    return res.status(401).json({ error: 'Invalid or expired authentication token.', code: 'invalid_token', requestId: req.id });
  }

  try {
    // getUser(token) validates the JWT with the configured Supabase project (signature + expiry + revocation).
    const { data, error } = await supabase.auth.getUser(accessToken);

    if (error || !data?.user) {
      return res.status(401).json({ error: 'Invalid or expired authentication token.', code: 'invalid_token', requestId: req.id });
    }

    req.user = {
      id: data.user.id,
      email: data.user.email ? data.user.email.toLowerCase() : undefined,
      app_metadata: data.user.app_metadata ?? {}
    };
    req.accessToken = accessToken;
    req.userRole = 'customer';
    req.isAdmin = false;
    return next();
  } catch {
    return res.status(401).json({ error: 'Authentication failed.', code: 'auth_failed', requestId: req.id });
  }
};
