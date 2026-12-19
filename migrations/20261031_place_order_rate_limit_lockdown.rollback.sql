-- ============================================================================
-- ROLLBACK: RANGPARIA VISION - PLACE_ORDER BOT & RATE-LIMIT LOCKDOWN
-- File: migrations/20261031_place_order_rate_limit_lockdown.rollback.sql
-- ============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.place_order(p_order jsonb, p_items jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 50 THEN
    RAISE EXCEPTION 'Order must contain between 1 and 50 items.';
  END IF;
  IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_items) i
             WHERE char_length(COALESCE(i->>'quantity','')) > 3 OR COALESCE(i->>'quantity','') !~ '^[0-9]+$'
                OR (i->>'quantity')::integer NOT BETWEEN 1 AND 100) THEN
    RAISE EXCEPTION 'Each item quantity must be between 1 and 100.';
  END IF;
  RETURN public.place_order_impl(p_order, p_items);
EXCEPTION WHEN raise_exception THEN
  IF auth.role() = 'anon' AND SQLERRM LIKE 'An account with email % already exists%' THEN
    RAISE EXCEPTION 'Unable to place order with these details.';
  END IF;
  RAISE;
END;
$$;

ALTER FUNCTION public.place_order(jsonb, jsonb) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.place_order(jsonb, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order(jsonb, jsonb) TO anon, authenticated, service_role;

COMMIT;
