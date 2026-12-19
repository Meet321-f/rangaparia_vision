-- Least-privilege grants, admin RLS policies, and default ACLs. Apply after 20261029_auth_rls_appointment_rpc.sql.
BEGIN;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated, PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon, authenticated, PUBLIC;
REVOKE ALL ON TABLE public.admin_users FROM anon, authenticated, PUBLIC;
DROP POLICY IF EXISTS admin_users_read_own ON public.admin_users;
DROP POLICY IF EXISTS public_session_cart_policy ON public.cart_items;
DROP POLICY IF EXISTS public_session_wishlist_policy ON public.wishlist_items;

GRANT SELECT ON public.products, public.product_images, public.categories, public.brands, public.banners, public.offers, public.site_settings TO anon, authenticated;
GRANT SELECT ON public.orders, public.order_items, public.appointments TO authenticated;
GRANT SELECT (id, first_name, last_name, email, phone, address_line1, address_line2, city, state, postal_code, country, is_active, created_at, updated_at, auth_user_id) ON public.users TO authenticated;
REVOKE SELECT (password_hash) ON public.users FROM anon, authenticated, PUBLIC;
REVOKE UPDATE ON public.users FROM authenticated;
GRANT UPDATE (first_name, last_name, phone, address_line1, address_line2, city, state, postal_code, country) ON public.users TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products, public.product_images, public.categories, public.brands, public.banners, public.offers, public.site_settings TO authenticated;
GRANT UPDATE ON public.appointments, public.orders TO authenticated;

DO $$ DECLARE t text; p text; BEGIN
  FOREACH t IN ARRAY ARRAY['product_images','categories','brands','site_settings','users'] LOOP
    p := 'admin_manage_' || t;
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', p, t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', p, t);
  END LOOP;
END $$;

-- Fail closed rather than rewriting existing RLS policies. Resolve these policies manually first.
DO $
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND (qual ILIKE '%is_admin()%' OR with_check ILIKE '%is_admin()%')
      AND roles && ARRAY['public', 'anon']::name[]
  ) THEN
    RAISE EXCEPTION 'Cannot revoke anon is_admin(): one or more public/anon RLS policies still call public.is_admin()';
  END IF;
END $;

-- Legacy serial admin tables need a sequence privilege for authenticated admin CRUD.
DO $
DECLARE r record; v_sequence regclass;
BEGIN
  FOR r IN
    SELECT table_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND column_name = 'id'
      AND table_name IN ('products','product_images','categories','brands','banners','offers','site_settings','appointments','orders')
      AND is_identity = 'NO' AND column_default LIKE 'nextval(%'
  LOOP
    v_sequence := pg_get_serial_sequence(format('public.%I', r.table_name), 'id');
    IF v_sequence IS NOT NULL THEN
      EXECUTE format('GRANT USAGE ON SEQUENCE %s TO authenticated', v_sequence);
    END IF;
  END LOOP;
END $;

-- is_admin is never available to anonymous callers after the assertion above.
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, PUBLIC;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
DO $$ BEGIN
  ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated, PUBLIC;
  ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated, PUBLIC;
  ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'supabase_admin default ACL not changed: %', SQLERRM; END $$;
COMMIT;