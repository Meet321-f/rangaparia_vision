import { Router } from 'express';
import { z } from 'zod';
import { supabaseFactory } from '../lib/supabase.js';
import { logger } from '../lib/logger.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const profileRouter = Router();

const PROFILE_COLUMNS = 'id, email, first_name, last_name, phone, address, city, state, postal_code';

const text = (max: number) => z.string().trim().min(1).max(max);

const profileUpdateSchema = z.object({
  firstName: text(80).optional(),
  lastName: text(80).optional(),
  phone: z.string().trim().regex(/^[+0-9 ()-]{7,20}$/).optional(),
  address: text(300).optional(),
  city: text(80).optional(),
  state: text(80).optional(),
  postalCode: z.string().trim().regex(/^[0-9A-Za-z -]{3,12}$/).optional()
}).strict().refine((v) => Object.keys(v).length > 0, { message: 'No fields to update' });

profileRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    // Identity comes only from the verified JWT; query runs under the caller's RLS.
    const client = supabaseFactory.forToken(req.accessToken!);
    const { data, error } = await client
      .from('users')
      .select(PROFILE_COLUMNS)
      .eq('auth_user_id', req.user!.id)
      .maybeSingle();

    if (error) {
      logger.error('Profile read failed', { requestId: req.id, code: error.code });
      return res.status(502).json({ error: 'Unable to load profile.', code: 'upstream_error', requestId: req.id });
    }

    return res.status(200).json({
      user: { id: req.user!.id, email: req.user!.email, profile: data ?? null },
      requestId: req.id
    });
  } catch (error) {
    return next(error);
  }
});

profileRouter.patch('/me', requireAuth, async (req, res, next) => {
  try {
    const p = profileUpdateSchema.parse(req.body);
    const updates: Record<string, string> = {};
    if (p.firstName !== undefined) updates.first_name = p.firstName;
    if (p.lastName !== undefined) updates.last_name = p.lastName;
    if (p.phone !== undefined) updates.phone = p.phone;
    if (p.address !== undefined) updates.address = p.address;
    if (p.city !== undefined) updates.city = p.city;
    if (p.state !== undefined) updates.state = p.state;
    if (p.postalCode !== undefined) updates.postal_code = p.postalCode;

    // Only whitelisted columns are written; role/email can never be changed here.
    const client = supabaseFactory.forToken(req.accessToken!);
    const { data, error } = await client
      .from('users')
      .update(updates)
      .eq('auth_user_id', req.user!.id)
      .select(PROFILE_COLUMNS)
      .maybeSingle();

    if (error) {
      logger.error('Profile update failed', { requestId: req.id, code: error.code });
      return res.status(502).json({ error: 'Unable to update profile.', code: 'upstream_error', requestId: req.id });
    }
    if (!data) {
      return res.status(404).json({ error: 'Profile not found.', code: 'not_found', requestId: req.id });
    }

    return res.status(200).json({ user: { id: req.user!.id, email: req.user!.email, profile: data }, requestId: req.id });
  } catch (error) {
    return next(error);
  }
});
