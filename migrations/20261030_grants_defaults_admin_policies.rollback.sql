BEGIN;
-- Restores broad grants/policy only; use only while rolling back the paired release.
DROP POLICY IF EXISTS admin_manage_product_images ON public.product_images;
DROP POLICY IF EXISTS admin_manage_categories ON public.categories;
DROP POLICY IF EXISTS admin_manage_brands ON public.brands;
DROP POLICY IF EXISTS admin_manage_site_settings ON public.site_settings;
DROP POLICY IF EXISTS admin_manage_users ON public.users;
CREATE POLICY public_session_cart_policy ON public.cart_items FOR ALL TO authenticated
USING (user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.users u WHERE u.id = cart_items.user_id AND u.auth_user_id = auth.uid()))
WITH CHECK (user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.users u WHERE u.id = cart_items.user_id AND u.auth_user_id = auth.uid()));
CREATE POLICY public_session_wishlist_policy ON public.wishlist_items FOR ALL TO authenticated
USING (user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.users u WHERE u.id = wishlist_items.user_id AND u.auth_user_id = auth.uid()))
WITH CHECK (user_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.users u WHERE u.id = wishlist_items.user_id AND u.auth_user_id = auth.uid()));CREATE POLICY admin_users_read_own ON public.admin_users FOR SELECT TO authenticated USING (email = LOWER(TRIM(auth.jwt() ->> 'email')) OR public.is_admin());
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointments TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
GRANT EXECUTE ON FUNCTION public.update_updated_at_column() TO authenticated;
COMMIT;