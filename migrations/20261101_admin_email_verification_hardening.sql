-- ============================================================================
-- RANGPARIA VISION - SECURITY HARDENING MIGRATION
-- File: migrations/20261101_admin_email_verification_hardening.sql
--
-- Security Fix:
--   Prevent admin role spoofing via unverified email addresses.
--   Enforces that public.is_admin() and public.check_is_admin() only grant
--   admin privileges if the JWT session email has been confirmed by Supabase Auth,
--   or if verified server-side app_metadata 'role' is present.
-- ============================================================================

BEGIN;

-- 1. Hardened is_admin() function
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
DECLARE
  v_role text;
  v_email text;
  v_email_confirmed_at text;
  v_is_email_verified boolean;
BEGIN
  -- Service role always has administrative privileges
  IF auth.role() = 'service_role' THEN
    RETURN TRUE;
  END IF;

  -- Caller must be authenticated
  IF auth.role() <> 'authenticated' THEN
    RETURN FALSE;
  END IF;

  -- A. Verified server-side app_metadata (tamper-proof from client)
  v_role := COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '');
  IF v_role IN ('admin', 'superadmin', 'manager', 'staff') THEN
    RETURN TRUE;
  END IF;

  -- B. Email confirmation check: unverified emails MUST NEVER gain admin access
  v_email := LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', '')));
  v_email_confirmed_at := auth.jwt() ->> 'email_confirmed_at';
  v_is_email_verified := COALESCE((auth.jwt() -> 'app_metadata' ->> 'email_verified')::boolean, FALSE);

  IF v_email = '' THEN
    RETURN FALSE;
  END IF;

  IF v_email_confirmed_at IS NULL AND NOT v_is_email_verified THEN
    RETURN FALSE;
  END IF;

  -- C. Check against authorized active administrator directory
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users au
    WHERE LOWER(TRIM(au.email)) = v_email
      AND au.is_active = TRUE
      AND au.role IN ('superadmin', 'manager', 'staff')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public, pg_temp;

ALTER FUNCTION public.is_admin() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- 2. Hardened check_is_admin() RPC function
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
  v_email text;
  v_email_confirmed_at text;
  v_is_email_verified boolean;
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

  v_email := LOWER(TRIM(COALESCE(auth.jwt() ->> 'email', '')));
  v_email_confirmed_at := auth.jwt() ->> 'email_confirmed_at';
  v_is_email_verified := COALESCE((auth.jwt() -> 'app_metadata' ->> 'email_verified')::boolean, FALSE);

  IF v_email <> '' AND (v_email_confirmed_at IS NOT NULL OR v_is_email_verified) THEN
    SELECT role
    INTO v_admin_role
    FROM public.admin_users
    WHERE LOWER(TRIM(email)) = v_email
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
REVOKE ALL ON FUNCTION public.check_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_is_admin() TO authenticated, service_role;

COMMIT;
