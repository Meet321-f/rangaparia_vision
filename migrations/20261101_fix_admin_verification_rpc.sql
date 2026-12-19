-- ============================================================================
-- RANGPARIA VISION - DATABASE SECURITY MIGRATION (NOT EXECUTED)
-- File: migrations/20261101_fix_admin_verification_rpc.sql
-- Status: PREPARED FOR USER REVIEW (DO NOT RUN AUTOMATICALLY)
--
-- ROOT CAUSE REASON:
--   The previous migration attempted to check email confirmation by inspecting
--   `auth.jwt() ->> 'email_confirmed_at'`. However, Supabase GoTrue access tokens
--   (JWTs) NEVER serialize `email_confirmed_at` into the JWT claims payload.
--   Consequently, `auth.jwt() ->> 'email_confirmed_at'` always evaluates to NULL,
--   causing `public.is_admin()` to return FALSE and `check_is_admin()` to return
--   `{ is_admin: false, role: 'customer' }` for all valid password-authenticated admins.
--
-- REMEDIATION:
--   Since `is_admin()` and `check_is_admin()` are STABLE SECURITY DEFINER functions
--   owned by `postgres`, they have direct read access to `auth.users`.
--   This migration queries `auth.users` directly to verify `u.email_confirmed_at`
--   (or `u.confirmed_at`) for the caller's verified `auth.uid()`, matching against
--   active accounts in `public.admin_users`.
-- ============================================================================

BEGIN;

-- 1. Corrected boolean authorization primitive
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
DECLARE
  v_role text;
  v_is_admin boolean;
BEGIN
  -- Service role always has administrative privileges
  IF auth.role() = 'service_role' THEN
    RETURN TRUE;
  END IF;

  -- Caller must be authenticated with a valid Supabase Auth session
  IF auth.role() <> 'authenticated' OR auth.uid() IS NULL THEN
    RETURN FALSE;
  END IF;

  -- A. Check verified server-side app_metadata (tamper-proof from client)
  v_role := COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '');
  IF v_role IN ('admin', 'superadmin', 'manager', 'staff') THEN
    RETURN TRUE;
  END IF;

  -- B. Authoritative check against auth.users and public.admin_users.
  -- Uses auth.uid() from the verified JWT and reads email_confirmed_at from auth.users.
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    JOIN public.admin_users au ON LOWER(TRIM(au.email)) = LOWER(TRIM(u.email))
    WHERE u.id = auth.uid()
      AND au.is_active = TRUE
      AND au.role IN ('superadmin', 'manager', 'staff')
      AND (
        u.email_confirmed_at IS NOT NULL
        OR u.confirmed_at IS NOT NULL
        OR COALESCE((auth.jwt() -> 'app_metadata' ->> 'email_verified')::boolean, FALSE)
      )
  ) INTO v_is_admin;

  RETURN COALESCE(v_is_admin, FALSE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public, pg_temp;

ALTER FUNCTION public.is_admin() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;


-- 2. Corrected check_is_admin() RPC returning verified role to frontend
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
  v_is_active boolean;
  v_is_confirmed boolean;
BEGIN
  -- Deny non-authenticated clients immediately
  IF auth.role() NOT IN ('authenticated', 'service_role') THEN
    RETURN jsonb_build_object('is_admin', false, 'role', 'customer');
  END IF;

  -- Service role retains full superadmin access
  IF auth.role() = 'service_role' THEN
    RETURN jsonb_build_object('is_admin', true, 'role', 'superadmin');
  END IF;

  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('is_admin', false, 'role', 'customer');
  END IF;

  -- A. Check app_metadata if explicitly provisioned
  v_app_role := auth.jwt() -> 'app_metadata' ->> 'role';
  IF v_app_role IN ('admin', 'superadmin', 'manager', 'staff') THEN
    RETURN jsonb_build_object('is_admin', true, 'role', v_app_role);
  END IF;

  -- B. Resolve role from public.admin_users matching verified auth.users session
  SELECT 
    au.role, 
    au.is_active,
    (u.email_confirmed_at IS NOT NULL OR u.confirmed_at IS NOT NULL OR COALESCE((auth.jwt() -> 'app_metadata' ->> 'email_verified')::boolean, FALSE))
  INTO v_admin_role, v_is_active, v_is_confirmed
  FROM auth.users u
  JOIN public.admin_users au ON LOWER(TRIM(au.email)) = LOWER(TRIM(u.email))
  WHERE u.id = auth.uid()
  LIMIT 1;

  -- Require an active record and verified email
  IF v_is_active = TRUE AND v_is_confirmed = TRUE AND v_admin_role IN ('superadmin', 'manager', 'staff') THEN
    RETURN jsonb_build_object('is_admin', true, 'role', v_admin_role::text);
  END IF;

  RETURN jsonb_build_object('is_admin', false, 'role', 'customer');
END;
$$;

ALTER FUNCTION public.check_is_admin() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.check_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_is_admin() TO authenticated, service_role;

COMMIT;
