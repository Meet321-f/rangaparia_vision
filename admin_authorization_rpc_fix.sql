-- ============================================================================
-- RANGPARIA VISION - ADMIN AUTHORIZATION RPC
--
-- Purpose:
--   Deploy the RPC required by the admin login/session restoration flow.
--   This migration creates no users, grants no admin roles, and changes no
--   existing customer, order, or appointment data.
--
-- The public.is_admin() function remains the boolean authorization primitive.
-- This RPC exposes only the current caller's verified authorization result and
-- role to authenticated frontend sessions.
--
-- Apply through a trusted Supabase SQL migration/deployment channel.
-- ============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.check_is_admin()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
  v_app_role text;
  v_admin_role public.admin_role_enum;
BEGIN
  IF auth.role() NOT IN ('authenticated', 'service_role') THEN
    RETURN jsonb_build_object('is_admin', false, 'role', 'customer');
  END IF;

  IF NOT public.is_admin() THEN
    RETURN jsonb_build_object('is_admin', false, 'role', 'customer');
  END IF;

  v_app_role := auth.jwt() -> 'app_metadata' ->> 'role';
  IF v_app_role IN ('admin', 'superadmin', 'manager', 'staff') THEN
    RETURN jsonb_build_object('is_admin', true, 'role', v_app_role);
  END IF;

  -- Verify email confirmation exists before trusting email claim
  IF (auth.jwt() ->> 'email_confirmed_at') IS NOT NULL 
     OR COALESCE((auth.jwt() -> 'app_metadata' ->> 'email_verified')::boolean, FALSE) THEN
    SELECT role
    INTO v_admin_role
    FROM public.admin_users
    WHERE email = LOWER(TRIM(auth.jwt() ->> 'email'))
      AND is_active = TRUE
    LIMIT 1;

    IF v_admin_role IS NOT NULL THEN
      RETURN jsonb_build_object('is_admin', true, 'role', v_admin_role::text);
    END IF;
  END IF;

  RETURN jsonb_build_object('is_admin', false, 'role', 'customer');
END;
$$;

ALTER FUNCTION public.check_is_admin() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.check_is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_is_admin() FROM anon;
REVOKE ALL ON FUNCTION public.check_is_admin() FROM authenticated;
GRANT EXECUTE ON FUNCTION public.check_is_admin() TO authenticated, service_role;

COMMIT;
