-- Rollback for 20261029_auth_rls_appointment_rpc.sql.
-- This restores the previous email-based policies and direct INSERT capability.
-- It intentionally retains appointments created by the RPC and the reference sequence.

BEGIN;

DROP POLICY IF EXISTS users_view_own_appointments ON public.appointments;
CREATE POLICY users_view_own_appointments ON public.appointments
  FOR SELECT TO authenticated
  USING (email = LOWER(TRIM(auth.jwt() ->> 'email')) OR public.is_admin());

CREATE POLICY allow_public_insert_appointments ON public.appointments
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    (auth.role() = 'anon' AND user_id IS NULL)
    OR (auth.role() = 'authenticated' AND (user_id IS NULL OR EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = appointments.user_id
        AND (users.auth_user_id = auth.uid() OR LOWER(TRIM(users.email)) = LOWER(TRIM(auth.jwt() ->> 'email')))
    )))
  );

GRANT INSERT ON public.appointments TO anon, authenticated;
REVOKE UPDATE, DELETE ON public.appointments FROM authenticated;

DROP POLICY IF EXISTS users_view_own_profile ON public.users;
CREATE POLICY users_view_own_profile ON public.users
  FOR SELECT TO authenticated
  USING (email = LOWER(TRIM(auth.jwt() ->> 'email')) OR auth_user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS users_update_own_profile ON public.users;
CREATE POLICY users_update_own_profile ON public.users
  FOR UPDATE TO authenticated
  USING (email = LOWER(TRIM(auth.jwt() ->> 'email')) OR auth_user_id = auth.uid() OR public.is_admin())
  WITH CHECK (email = LOWER(TRIM(auth.jwt() ->> 'email')) OR auth_user_id = auth.uid() OR public.is_admin());

CREATE POLICY users_insert_own_profile ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (email = LOWER(TRIM(auth.jwt() ->> 'email')) OR public.is_admin());

DROP FUNCTION IF EXISTS public.book_appointment(text, text, text, date, text, public.appointment_service_enum, text);

ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS appointments_full_name_nonblank;
ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS appointments_email_nonblank;
ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS appointments_phone_nonblank;
ALTER TABLE public.appointments DROP CONSTRAINT IF EXISTS appointments_reference_nonblank;

COMMIT;
