import type { NextFunction, Request, Response } from 'express';
import { supabaseFactory } from '../lib/supabase.js';
import { logger } from '../lib/logger.js';

const ADMIN_ROLES = new Set(['admin', 'superadmin', 'manager', 'staff']);

/** Must be mounted after requireAuth. Fails closed on any error. */
export const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || !req.accessToken) {
    return res.status(401).json({ error: 'Authentication required.', code: 'auth_required', requestId: req.id });
  }

  try {
    const client = supabaseFactory.forToken(req.accessToken);
    const { data, error } = await client.rpc('check_is_admin');

    if (error || !data?.is_admin || !ADMIN_ROLES.has(String(data.role))) {
      return res.status(403).json({ error: 'Administrator access required.', code: 'forbidden', requestId: req.id });
    }

    req.userRole = String(data.role);
    req.isAdmin = true;
    return next();
  } catch (error) {
    logger.warn('Admin verification failed', { requestId: req.id, reason: (error as Error).message });
    return res.status(403).json({ error: 'Unable to verify administrator privileges.', code: 'forbidden', requestId: req.id });
  }
};
