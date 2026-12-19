-- Restores password hashes from the private backup created by the optional retirement step.

BEGIN;

UPDATE public.users u
SET password_hash = b.password_hash
FROM private.users_password_hash_backup b
WHERE b.user_id = u.id;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.users WHERE password_hash IS NULL) THEN
    RAISE EXCEPTION 'Cannot restore NOT NULL: one or more users have no backup password_hash';
  END IF;
END $$;

ALTER TABLE public.users ALTER COLUMN password_hash SET NOT NULL;

COMMIT;
