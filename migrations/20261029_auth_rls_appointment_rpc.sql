-- Rangparia Vision: identity-based RLS and RPC-only appointment booking.
-- Run only after db_audit/20261029_preflight_verification.sql returns zero blockers.
-- This file is atomic: any failed assertion, validation, or DDL rolls back.

BEGIN;

DO $$
DECLARE
  v_unmapped bigint;
  v_orphan_auth bigint;
  v_id_default text;
  v_is_identity text;
  v_id_sequence regclass;
BEGIN
  IF to_regclass('public.users') IS NULL OR to_regclass('public.appointments') IS NULL THEN
    RAISE EXCEPTION 'Expected public.users and public.appointments to exist';
  END IF;

  SELECT count(*) INTO v_unmapped FROM public.users WHERE auth_user_id IS NULL;
  IF v_unmapped <> 0 THEN
    RAISE EXCEPTION
      'Refusing to change identity policies: % public.users row(s) have NULL auth_user_id. Run the documented backfill plan first.',
      v_unmapped;
  END IF;

  SELECT count(*) INTO v_orphan_auth
  FROM auth.users au
  LEFT JOIN public.users u ON u.auth_user_id = au.id
  WHERE u.id IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM public.admin_users ad
      WHERE LOWER(TRIM(ad.email)) = LOWER(TRIM(au.email)) AND ad.is_active = TRUE
    );
  IF v_orphan_auth <> 0 THEN
    RAISE EXCEPTION
      'Refusing to change identity policies: % auth.users row(s) lack a public.users profile. Repair/backfill first.',
      v_orphan_auth;
  END IF;

  SELECT column_default, is_identity
    INTO v_id_default, v_is_identity
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'appointments' AND column_name = 'id';

  IF v_is_identity = 'NO' AND v_id_default NOT LIKE 'nextval(%' THEN
    RAISE EXCEPTION 'appointments.id is neither an identity nor a serial/sequence-backed column';
  END IF;

  -- Legacy serial deployments need this for any remaining direct anon INSERTs.
  -- Current expected schema is BIGINT GENERATED ... AS IDENTITY, so this is a no-op.
  IF v_is_identity = 'NO' AND v_id_default LIKE 'nextval(%' THEN
    v_id_sequence := pg_get_serial_sequence('public.appointments', 'id');
    EXECUTE format('GRANT USAGE ON SEQUENCE %s TO anon', v_id_sequence);
  END IF;
END $$;

CREATE SEQUENCE IF NOT EXISTS public.appointment_reference_seq AS bigint;
-- Preserve the existing APT-YYYY-NNNN/NNNNNN namespace before generating a new reference.
SELECT setval(
  'public.appointment_reference_seq',
  GREATEST(1, COALESCE((SELECT max((regexp_match(appointment_number, '^APT-[0-9]{4}-([0-9]+)$'))[1]::bigint) FROM public.appointments), 1)),
  true
);

-- Guest bookings must survive account deletion; make the relation nullable and SET NULL.
ALTER TABLE public.appointments ALTER COLUMN user_id DROP NOT NULL;
DO $$
DECLARE v_fk text;
BEGIN
  SELECT conname INTO v_fk FROM pg_constraint
  WHERE conrelid = 'public.appointments'::regclass AND contype = 'f'
    AND confrelid = 'public.users'::regclass AND pg_get_constraintdef(oid) LIKE '%user_id%';
  IF v_fk IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.appointments DROP CONSTRAINT %I', v_fk);
  END IF;
END $$;
ALTER TABLE public.appointments
  ADD CONSTRAINT appointments_user_id_fkey FOREIGN KEY (user_id)
  REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Keep validation online-friendly: add each CHECK as NOT VALID, then validate it.
ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_full_name_nonblank,
  ADD CONSTRAINT appointments_full_name_nonblank
  CHECK (char_length(btrim(full_name)) BETWEEN 1 AND 120) NOT VALID;
ALTER TABLE public.appointments VALIDATE CONSTRAINT appointments_full_name_nonblank;

ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_email_nonblank,
  ADD CONSTRAINT appointments_email_nonblank
  CHECK (char_length(btrim(email)) BETWEEN 3 AND 150) NOT VALID;
ALTER TABLE public.appointments VALIDATE CONSTRAINT appointments_email_nonblank;

ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_phone_nonblank,
  ADD CONSTRAINT appointments_phone_nonblank
  CHECK (char_length(btrim(phone)) BETWEEN 7 AND 30) NOT VALID;
ALTER TABLE public.appointments VALIDATE CONSTRAINT appointments_phone_nonblank;

ALTER TABLE public.appointments
  DROP CONSTRAINT IF EXISTS appointments_reference_nonblank,
  ADD CONSTRAINT appointments_reference_nonblank
  CHECK (char_length(btrim(appointment_number)) BETWEEN 1 AND 50) NOT VALID;
ALTER TABLE public.appointments VALIDATE CONSTRAINT appointments_reference_nonblank;

CREATE OR REPLACE FUNCTION public.book_appointment(
  p_full_name text,
  p_email text,
  p_phone text,
  p_appointment_date date,
  p_preferred_time text,
  p_service_type public.appointment_service_enum,
  p_notes text DEFAULT NULL
)
RETURNS public.appointments
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_user_id bigint;
  v_reference text;
  v_appointment public.appointments;
BEGIN
  IF COALESCE(auth.role(), '') NOT IN ('anon', 'authenticated') THEN
    RAISE EXCEPTION 'Appointment booking is only available to website visitors';
  END IF;
  IF char_length(btrim(COALESCE(p_full_name, ''))) NOT BETWEEN 1 AND 120 THEN
    RAISE EXCEPTION 'A valid full name is required';
  END IF;
  IF lower(btrim(COALESCE(p_email, ''))) !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN
    RAISE EXCEPTION 'A valid email address is required';
  END IF;
  IF btrim(COALESCE(p_phone, '')) !~ '^[+0-9 ()-]{7,30}$' THEN
    RAISE EXCEPTION 'A valid phone number is required';
  END IF;
  IF p_appointment_date IS NULL OR p_appointment_date < CURRENT_DATE THEN
    RAISE EXCEPTION 'Appointment date must be today or later';
  END IF;
  IF char_length(btrim(COALESCE(p_preferred_time, ''))) NOT BETWEEN 1 AND 30 THEN
    RAISE EXCEPTION 'A preferred time is required';
  END IF;
  IF p_notes IS NOT NULL AND char_length(p_notes) > 5000 THEN
    RAISE EXCEPTION 'Notes must not exceed 5000 characters';
  END IF;

  IF auth.role() = 'authenticated' THEN
    SELECT id INTO v_user_id FROM public.users WHERE auth_user_id = auth.uid();
    IF v_user_id IS NULL THEN
      RAISE EXCEPTION 'Authenticated user has no linked customer profile';
    END IF;
  END IF;

  IF (SELECT count(*) FROM public.appointments a WHERE lower(a.email) = lower(btrim(p_email)) AND a.created_at >= now() - interval '1 hour') >= 3 THEN
    RAISE EXCEPTION 'Too many appointment requests. Please try again later.';
  END IF;

  v_reference := format('APT-%s-%s', to_char(CURRENT_DATE, 'YYYY'),
                        lpad(nextval('public.appointment_reference_seq')::text, 6, '0'));

  INSERT INTO public.appointments (
    appointment_number, user_id, full_name, email, phone, appointment_date,
    preferred_time, service_type, notes, status
  ) VALUES (
    v_reference, v_user_id, btrim(p_full_name), lower(btrim(p_email)), btrim(p_phone),
    p_appointment_date, btrim(p_preferred_time), p_service_type, NULLIF(btrim(p_notes), ''), 'pending'
  ) RETURNING * INTO v_appointment;

  RETURN v_appointment;
END;
$$;

ALTER FUNCTION public.book_appointment(text, text, text, date, text, public.appointment_service_enum, text) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.book_appointment(text, text, text, date, text, public.appointment_service_enum, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.book_appointment(text, text, text, date, text, public.appointment_service_enum, text) TO anon, authenticated;

-- Direct client writes are replaced by book_appointment(); authenticated admins retain UPDATE/DELETE through RLS.
REVOKE INSERT, UPDATE, DELETE ON public.appointments FROM anon;
REVOKE INSERT ON public.appointments FROM authenticated;
GRANT SELECT, UPDATE, DELETE ON public.appointments TO authenticated;

DROP POLICY IF EXISTS allow_public_insert_appointments ON public.appointments;
DROP POLICY IF EXISTS users_view_own_appointments ON public.appointments;
CREATE POLICY users_view_own_appointments ON public.appointments
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = appointments.user_id AND u.auth_user_id = auth.uid()
    ) OR public.is_admin()
  );

DROP POLICY IF EXISTS users_view_own_profile ON public.users;
CREATE POLICY users_view_own_profile ON public.users
  FOR SELECT TO authenticated
  USING (auth_user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS users_update_own_profile ON public.users;
CREATE POLICY users_update_own_profile ON public.users
  FOR UPDATE TO authenticated
  USING (auth_user_id = auth.uid() OR public.is_admin())
  WITH CHECK (auth_user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS users_insert_own_profile ON public.users;

COMMIT;
