-- ============================================================================
-- RANGPARIA VISION - ADMIN PROVISIONING PRIVILEGE HARDENING
--
-- Purpose:
--   Preserve server-side administrator provisioning while preventing public,
--   anonymous, and ordinary authenticated callers from invoking it.
--
-- This migration changes function privileges only. It does not delete or alter
-- existing user, administrator, or order data.
--
-- Apply through a trusted Supabase SQL migration/deployment channel.
-- Do not put a service-role key in frontend code.
-- ============================================================================

BEGIN;

ALTER FUNCTION public.promote_user_to_admin(text, text)
  OWNER TO postgres;

ALTER FUNCTION public.promote_user_to_admin(text, text)
  SET search_path = public, pg_temp;

REVOKE ALL ON FUNCTION public.promote_user_to_admin(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.promote_user_to_admin(text, text) FROM anon;
REVOKE ALL ON FUNCTION public.promote_user_to_admin(text, text) FROM authenticated;

GRANT EXECUTE ON FUNCTION public.promote_user_to_admin(text, text) TO service_role;

COMMIT;
