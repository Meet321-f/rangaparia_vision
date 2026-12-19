-- OPTIONAL, SEPARATE AND REVERSIBLE: retire legacy public.users.password_hash.
-- Confirm the preflight query reports no application references before applying.

BEGIN;

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS private.users_password_hash_backup (
  user_id bigint PRIMARY KEY REFERENCES public.users(id) ON DELETE RESTRICT,
  password_hash text NOT NULL,
  backed_up_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON TABLE private.users_password_hash_backup FROM PUBLIC, anon, authenticated;

INSERT INTO private.users_password_hash_backup (user_id, password_hash)
SELECT id, password_hash FROM public.users WHERE password_hash IS NOT NULL
ON CONFLICT (user_id) DO UPDATE
  SET password_hash = EXCLUDED.password_hash, backed_up_at = now();

ALTER TABLE public.users ALTER COLUMN password_hash DROP NOT NULL;
UPDATE public.users SET password_hash = NULL WHERE password_hash IS NOT NULL;

COMMIT;
