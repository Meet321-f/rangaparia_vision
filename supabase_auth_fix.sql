-- ============================================================================
-- RANGPARIA VISION — PRODUCTION SUPABASE AUTHENTICATION & SECURITY MIGRATION
-- File: supabase_auth_fix.sql
-- 
-- Summary:
-- 1. Adds non-destructive auth_user_id column to public.users mapping to auth.users(id).
-- 2. Defines tamper-proof public.is_admin() & public.check_is_admin() functions.
-- 3. Enables secure RLS policies for admin_users, users, orders, order_items, appointments, products.
-- 4. Creates automated profile synchronization trigger from auth.users -> public.users.
-- 5. Provides secure admin promotion procedure (promote_user_to_admin).
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Schema Hardening & User Identity Mapping
-- ----------------------------------------------------------------------------

-- Add auth_user_id UUID reference to map Supabase Auth UUID to profile row
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS auth_user_id UUID UNIQUE;

-- Create performance index on auth_user_id
CREATE INDEX IF NOT EXISTS idx_users_auth_user_id ON public.users(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON public.admin_users(email);

-- ----------------------------------------------------------------------------
-- 2. Server-Side Administrative Verification Functions
-- ----------------------------------------------------------------------------

-- is_admin() checks unforgeable auth.jwt() app_metadata OR verified admin_users table
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  -- A. Check verified app_metadata in JWT (only editable via server-side / dashboard)
  IF (COALESCE(auth.jwt() -> 'app_metadata' ->> 'role', '')) IN ('admin', 'superadmin', 'manager', 'staff') THEN
    RETURN TRUE;
  END IF;

  -- B. Check authorized administrators table matching confirmed email
  RETURN (
    (auth.jwt() ->> 'email_confirmed_at' IS NOT NULL 
     OR COALESCE((auth.jwt() -> 'app_metadata' ->> 'email_verified')::boolean, FALSE))
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE email = LOWER(TRIM(auth.jwt() ->> 'email'))
        AND is_active = TRUE
        AND role IN ('superadmin', 'manager', 'staff')
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public, pg_temp;

-- check_is_admin() RPC callable by frontend client during session handshake
CREATE OR REPLACE FUNCTION public.check_is_admin()
RETURNS jsonb AS $$
DECLARE
  v_role text;
  v_admin record;
BEGIN
  IF auth.role() NOT IN ('authenticated', 'service_role') THEN
    RETURN jsonb_build_object('is_admin', false, 'role', 'customer');
  END IF;

  -- A. Check app_metadata
  v_role := auth.jwt() -> 'app_metadata' ->> 'role';
  IF v_role IN ('admin', 'superadmin', 'manager', 'staff') THEN
    RETURN jsonb_build_object('is_admin', true, 'role', v_role);
  END IF;

  -- B. Check admin_users table
  SELECT role, is_active INTO v_admin
  FROM public.admin_users
  WHERE email = LOWER(TRIM(auth.jwt() ->> 'email'))
    AND is_active = TRUE;

  IF FOUND THEN
    RETURN jsonb_build_object('is_admin', true, 'role', v_admin.role::text);
  END IF;

  RETURN jsonb_build_object('is_admin', false, 'role', 'customer');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE SET search_path = public, pg_temp;

ALTER FUNCTION public.check_is_admin() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.check_is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.check_is_admin() FROM anon;
REVOKE ALL ON FUNCTION public.check_is_admin() FROM authenticated;
GRANT EXECUTE ON FUNCTION public.check_is_admin() TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 3. Row Level Security Policies
-- ----------------------------------------------------------------------------

-- A. admin_users: Allow authenticated staff to view their own record and admins to view all
DROP POLICY IF EXISTS admin_users_read_own ON public.admin_users;
CREATE POLICY admin_users_read_own ON public.admin_users
FOR SELECT TO authenticated
USING (
  email = LOWER(TRIM(auth.jwt() ->> 'email')) 
  OR public.is_admin()
);

-- B. users: Protect customer profile coordinates from other users
DROP POLICY IF EXISTS users_view_own_profile ON public.users;
CREATE POLICY users_view_own_profile ON public.users
FOR SELECT TO authenticated
USING (
  email = LOWER(TRIM(auth.jwt() ->> 'email'))
  OR auth_user_id = auth.uid()
  OR public.is_admin()
);

DROP POLICY IF EXISTS users_update_own_profile ON public.users;
CREATE POLICY users_update_own_profile ON public.users
FOR UPDATE TO authenticated
USING (
  email = LOWER(TRIM(auth.jwt() ->> 'email'))
  OR auth_user_id = auth.uid()
  OR public.is_admin()
)
WITH CHECK (
  email = LOWER(TRIM(auth.jwt() ->> 'email'))
  OR auth_user_id = auth.uid()
  OR public.is_admin()
);

DROP POLICY IF EXISTS users_insert_own_profile ON public.users;
CREATE POLICY users_insert_own_profile ON public.users
FOR INSERT TO authenticated
WITH CHECK (
  email = LOWER(TRIM(auth.jwt() ->> 'email'))
  OR public.is_admin()
);

-- C. orders: Customers see only their orders; administrators manage all
DROP POLICY IF EXISTS users_view_own_orders ON public.orders;
CREATE POLICY users_view_own_orders ON public.orders
FOR SELECT TO authenticated
USING (
  customer_email = LOWER(TRIM(auth.jwt() ->> 'email'))
  OR public.is_admin()
);

DROP POLICY IF EXISTS users_insert_orders ON public.orders;
-- Orders can only be created by the validated place_order() RPC.

DROP POLICY IF EXISTS admin_manage_orders ON public.orders;
CREATE POLICY admin_manage_orders ON public.orders
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- D. order_items: Protect line items
DROP POLICY IF EXISTS users_view_own_order_items ON public.order_items;
CREATE POLICY users_view_own_order_items ON public.order_items
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_items.order_id
      AND orders.customer_email = LOWER(TRIM(auth.jwt() ->> 'email'))
  )
  OR public.is_admin()
);

DROP POLICY IF EXISTS users_insert_order_items ON public.order_items;
-- Order items can only be created by the validated place_order() RPC.

DROP POLICY IF EXISTS admin_manage_order_items ON public.order_items;
CREATE POLICY admin_manage_order_items ON public.order_items
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- E. appointments: Customers see own bookings; admins manage status
DROP POLICY IF EXISTS users_view_own_appointments ON public.appointments;
CREATE POLICY users_view_own_appointments ON public.appointments
FOR SELECT TO authenticated
USING (
  email = LOWER(TRIM(auth.jwt() ->> 'email'))
  OR public.is_admin()
);

DROP POLICY IF EXISTS allow_public_insert_appointments ON public.appointments;
CREATE POLICY allow_public_insert_appointments ON public.appointments
FOR INSERT TO anon, authenticated
WITH CHECK (
  (auth.role() = 'anon' AND user_id IS NULL)
  OR (
    auth.role() = 'authenticated'
    AND (
      user_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.users
        WHERE users.id = appointments.user_id
          AND (
            users.auth_user_id = auth.uid()
            OR LOWER(TRIM(users.email)) = LOWER(TRIM(auth.jwt() ->> 'email'))
          )
      )
    )
  )
);

DROP POLICY IF EXISTS admin_manage_appointments ON public.appointments;
CREATE POLICY admin_manage_appointments ON public.appointments
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- F. products: Catalog readable to public; writable only by admins
DROP POLICY IF EXISTS public_read_products ON public.products;
CREATE POLICY public_read_products ON public.products
FOR SELECT TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS admin_manage_products ON public.products;
CREATE POLICY admin_manage_products ON public.products
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- G. offers & banners: Public read, Admin write
DROP POLICY IF EXISTS public_read_offers ON public.offers;
CREATE POLICY public_read_offers ON public.offers FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS admin_manage_offers ON public.offers;
CREATE POLICY admin_manage_offers ON public.offers FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS public_read_banners ON public.banners;
CREATE POLICY public_read_banners ON public.banners FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS admin_manage_banners ON public.banners;
CREATE POLICY admin_manage_banners ON public.banners FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Automatic Profile Synchronization Trigger
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (
    auth_user_id,
    first_name,
    last_name,
    email,
    phone,
    password_hash,
    is_active
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    LOWER(TRIM(NEW.email)),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'SUPABASE_AUTH_MANAGED',
    TRUE
  )
  ON CONFLICT (email) DO UPDATE SET
    auth_user_id = EXCLUDED.auth_user_id,
    first_name = CASE WHEN EXCLUDED.first_name <> '' THEN EXCLUDED.first_name ELSE public.users.first_name END,
    last_name = CASE WHEN EXCLUDED.last_name <> '' THEN EXCLUDED.last_name ELSE public.users.last_name END,
    phone = CASE WHEN EXCLUDED.phone <> '' THEN EXCLUDED.phone ELSE public.users.phone END,
    updated_at = CURRENT_TIMESTAMP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- ----------------------------------------------------------------------------
-- 5. Administrative Account Provisioning Procedure
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.promote_user_to_admin(admin_email text, admin_role text DEFAULT 'superadmin')
RETURNS void AS $$
BEGIN
  IF COALESCE(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'Admin provisioning is restricted to the trusted server-side role.';
  END IF;

  IF admin_email IS NULL OR POSITION('@' IN TRIM(admin_email)) = 0 THEN
    RAISE EXCEPTION 'A valid administrator email address is required.';
  END IF;

  IF admin_role NOT IN ('superadmin', 'manager', 'staff', 'admin') THEN
    RAISE EXCEPTION 'Invalid role: %', admin_role;
  END IF;

  -- Update auth.users app_metadata
  UPDATE auth.users
  SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', admin_role)
  WHERE email = LOWER(TRIM(admin_email));

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No Supabase Auth user exists for administrator email "%".', LOWER(TRIM(admin_email));
  END IF;

  -- Ensure record exists in public.admin_users
  INSERT INTO public.admin_users (username, email, password_hash, full_name, role, is_active)
  VALUES (
    SPLIT_PART(LOWER(TRIM(admin_email)), '@', 1),
    LOWER(TRIM(admin_email)),
    'SUPABASE_AUTH_MANAGED',
    'Rangparia Administrator',
    CASE WHEN admin_role = 'admin' THEN 'superadmin'::admin_role_enum ELSE admin_role::admin_role_enum END,
    TRUE
  )
  ON CONFLICT (email) DO UPDATE SET
    role = CASE WHEN admin_role = 'admin' THEN 'superadmin'::admin_role_enum ELSE admin_role::admin_role_enum END,
    is_active = TRUE,
    updated_at = CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

ALTER FUNCTION public.promote_user_to_admin(text, text) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.promote_user_to_admin(text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.promote_user_to_admin(text, text) FROM anon;
REVOKE ALL ON FUNCTION public.promote_user_to_admin(text, text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.promote_user_to_admin(text, text) TO service_role;

COMMIT;
