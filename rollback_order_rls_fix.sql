-- ============================================================================
-- RANGPARIA VISION — ROLLBACK MIGRATION FOR ORDER RLS FIX
-- File: rollback_order_rls_fix.sql
-- 
-- Description:
-- Safely reverts the changes applied by `order_rls_fix.sql` back to the original
-- baseline from `supabase_migration.sql`.
-- 
-- IMPORTANT:
-- This rollback file is ONLY needed if you previously executed `order_rls_fix.sql`
-- and want to revert back. Do NOT run this if you want to apply the fix!
-- ============================================================================

BEGIN;

-- 1. Drop the place_order RPC function
DROP FUNCTION IF EXISTS public.place_order(jsonb, jsonb);

-- 2. Drop the order number sequence
DROP SEQUENCE IF EXISTS public.order_number_seq;

-- 3. Reset policies on order_items to initial migration baseline
DROP POLICY IF EXISTS admin_manage_order_items ON public.order_items;
DROP POLICY IF EXISTS users_view_own_order_items ON public.order_items;
DROP POLICY IF EXISTS service_role_order_items_policy ON public.order_items;

CREATE POLICY service_role_order_items_policy ON public.order_items
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY users_view_own_order_items ON public.order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE orders.id = order_items.order_id 
        AND orders.customer_email = (auth.jwt() ->> 'email')
    )
  );

-- 4. Reset policies on orders to initial migration baseline
DROP POLICY IF EXISTS admin_manage_orders ON public.orders;
DROP POLICY IF EXISTS users_view_own_orders ON public.orders;
DROP POLICY IF EXISTS service_role_orders_policy ON public.orders;

CREATE POLICY service_role_orders_policy ON public.orders
  FOR ALL TO service_role
  USING (true)
  WITH CHECK (true);

CREATE POLICY users_view_own_orders ON public.orders
  FOR SELECT TO authenticated
  USING (customer_email = (auth.jwt() ->> 'email'));

COMMIT;
