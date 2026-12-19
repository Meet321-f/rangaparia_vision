import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

const statelessAuth = {
  persistSession: false,
  autoRefreshToken: false,
  detectSessionInUrl: false
} as const;

/**
 * Shared anon client. ONLY use for stateless calls that take the token as an
 * argument (e.g. `auth.getUser(token)`). Never call signIn/signOut/updateUser
 * on it — that would store a session shared by every request.
 */
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, { auth: statelessAuth });

let cachedAdmin: SupabaseClient | null | undefined;

/**
 * Indirection layer so tests can replace client construction without network access.
 */
export const supabaseFactory = {
  /** Fresh anon client for a single request (e.g. sign-in flows). */
  anon(): SupabaseClient {
    return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, { auth: statelessAuth });
  },

  /** Client acting as the caller: every query is subject to RLS for that user. */
  forToken(token: string): SupabaseClient {
    if (!token) {
      throw new Error('forToken requires an access token');
    }
    return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: statelessAuth
    });
  },

  /** Service-role client (bypasses RLS). Returns null if not configured — never falls back to anon. */
  admin(): SupabaseClient | null {
    if (cachedAdmin !== undefined) return cachedAdmin;
    cachedAdmin = env.SUPABASE_SERVICE_ROLE_KEY
      ? createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: statelessAuth })
      : null;
    return cachedAdmin;
  }
};

/** Back-compat helper. */
export const getSupabaseClientForToken = (token: string) => supabaseFactory.forToken(token);
