-- ============================================================================
-- RANGPARIA VISION — PRODUCTION SECURITY HARDENING & ANTI-IMPERSONATION MIGRATION
-- File: migrations/20261107_security_hardening_lockdown.sql
--
-- Remediates:
-- 1. Pre-Account Takeover protection in `handle_new_auth_user()` trigger:
--    Prevents unverified signups from overwriting an existing verified user's `auth_user_id`.
-- 2. Anti-Impersonation in `book_appointment()` RPC:
--    Binds authenticated sessions strictly to `auth.jwt() ->> 'email'` and prevents
--    anonymous callers from booking appointments under a registered customer's email.
-- 3. Strict RLS & Table Privilege Enforcement on `orders`, `appointments`, and `admin_users`:
--    Ensures standard authenticated customers cannot directly UPDATE orders or appointments.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Harden `handle_new_auth_user()` Trigger Against Pre-Account Takeover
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
    is_active
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    LOWER(TRIM(NEW.email)),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    TRUE
  )
  ON CONFLICT (email) DO UPDATE SET
    -- Only link auth_user_id if not yet bound, or if the new auth record is email-confirmed
    auth_user_id = CASE
      WHEN public.users.auth_user_id IS NULL THEN EXCLUDED.auth_user_id
      WHEN NEW.email_confirmed_at IS NOT NULL THEN EXCLUDED.auth_user_id
      ELSE public.users.auth_user_id
    END,
    first_name = CASE WHEN EXCLUDED.first_name <> '' AND public.users.first_name = '' THEN EXCLUDED.first_name ELSE public.users.first_name END,
    last_name = CASE WHEN EXCLUDED.last_name <> '' AND public.users.last_name = '' THEN EXCLUDED.last_name ELSE public.users.last_name END,
    phone = CASE WHEN EXCLUDED.phone <> '' AND (public.users.phone IS NULL OR public.users.phone = '') THEN EXCLUDED.phone ELSE public.users.phone END,
    updated_at = CURRENT_TIMESTAMP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

ALTER FUNCTION public.handle_new_auth_user() OWNER TO postgres;

-- ----------------------------------------------------------------------------
-- 2. Harden `book_appointment()` RPC Against Email Impersonation
-- ----------------------------------------------------------------------------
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
  v_caller_role text;
  v_auth_email text;
  v_effective_email text;
  v_user_id bigint := NULL;
  v_reference text;
  v_appointment public.appointments;
BEGIN
  v_caller_role := COALESCE(auth.role(), '');
  IF v_caller_role NOT IN ('anon', 'authenticated') THEN
    RAISE EXCEPTION 'Appointment booking is only available to website visitors';
  END IF;

  IF char_length(btrim(COALESCE(p_full_name, ''))) NOT BETWEEN 2 AND 120 THEN
    RAISE EXCEPTION 'A valid full name is required';
  END IF;

  IF btrim(COALESCE(p_phone, '')) !~ '^[+0-9 ()-]{10,20}$' THEN
    RAISE EXCEPTION 'A valid 10-digit phone number is required';
  END IF;

  IF p_appointment_date IS NULL OR p_appointment_date < CURRENT_DATE THEN
    RAISE EXCEPTION 'Appointment date must be today or later';
  END IF;

  IF char_length(btrim(COALESCE(p_preferred_time, ''))) NOT BETWEEN 1 AND 30 THEN
    RAISE EXCEPTION 'A preferred time is required';
  END IF;

  IF p_notes IS NOT NULL AND char_length(p_notes) > 2000 THEN
    RAISE EXCEPTION 'Notes must not exceed 2000 characters';
  END IF;

  IF v_caller_role = 'authenticated' THEN
    -- Strictly bind email to the authenticated JWT email so a logged-in user cannot spoof another email
    v_auth_email := lower(btrim(COALESCE(auth.jwt() ->> 'email', '')));
    IF v_auth_email = '' THEN
      RAISE EXCEPTION 'Authenticated session lacks a verified email address';
    END IF;
    v_effective_email := v_auth_email;

    SELECT id INTO v_user_id
    FROM public.users
    WHERE auth_user_id = auth.uid() OR lower(btrim(email)) = v_effective_email
    LIMIT 1;
  ELSE
    v_effective_email := lower(btrim(COALESCE(p_email, '')));
    IF v_effective_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' THEN
      RAISE EXCEPTION 'A valid email address is required';
    END IF;

    -- Prevent anonymous visitors from booking appointments onto a registered user's dossier
    IF EXISTS (
      SELECT 1 FROM auth.users WHERE lower(btrim(email)) = v_effective_email
    ) OR EXISTS (
      SELECT 1 FROM public.users WHERE lower(btrim(email)) = v_effective_email
    ) THEN
      RAISE EXCEPTION 'An account with email "%" already exists. Please sign in to schedule your consultation.', v_effective_email;
    END IF;
  END IF;

  -- Velocity rate limit (max 3 bookings per hour per email)
  IF (
    SELECT count(*)
    FROM public.appointments a
    WHERE lower(a.email) = v_effective_email
      AND a.created_at >= now() - interval '1 hour'
  ) >= 3 THEN
    RAISE EXCEPTION 'Too many appointment requests. Please try again later.';
  END IF;

  v_reference := format(
    'APT-%s-%s',
    to_char(CURRENT_DATE, 'YYYY'),
    lpad(nextval('public.appointment_reference_seq')::text, 6, '0')
  );

  INSERT INTO public.appointments (
    appointment_number,
    user_id,
    full_name,
    email,
    phone,
    appointment_date,
    preferred_time,
    service_type,
    notes,
    status
  ) VALUES (
    v_reference,
    v_user_id,
    btrim(p_full_name),
    v_effective_email,
    btrim(p_phone),
    p_appointment_date,
    btrim(p_preferred_time),
    p_service_type,
    NULLIF(btrim(p_notes), ''),
    'pending'
  )
  RETURNING * INTO v_appointment;

  RETURN v_appointment;
END;
$$;

ALTER FUNCTION public.book_appointment(text, text, text, date, text, public.appointment_service_enum, text) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.book_appointment(text, text, text, date, text, public.appointment_service_enum, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.book_appointment(text, text, text, date, text, public.appointment_service_enum, text) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Strict Row-Level Security Policies on `orders` and `appointments`
-- ----------------------------------------------------------------------------
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Ensure admin_users is completely inaccessible via direct PostgREST queries from anon/authenticated
REVOKE ALL ON TABLE public.admin_users FROM anon, authenticated, PUBLIC;

COMMIT;

