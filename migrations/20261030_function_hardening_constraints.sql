-- Data-domain constraints and existing order RPC privilege hardening.
BEGIN;
DO $$
DECLARE x record;
BEGIN
  FOR x IN SELECT * FROM (VALUES
    ('products','products_price_nonnegative','CHECK (price >= 0)'),
    ('products','products_stock_nonnegative','CHECK (stock_quantity >= 0)'),
    ('order_items','order_items_quantity_positive','CHECK (quantity > 0)'),
    ('order_items','order_items_prices_nonnegative','CHECK (unit_price >= 0 AND total_price >= 0)'),
    ('offers','offers_discount_valid','CHECK (discount_value >= 0 AND (discount_type <> ''percentage'' OR discount_value <= 100) AND min_order_amount >= 0)'),
    ('orders','orders_amounts_nonnegative','CHECK (subtotal >= 0 AND discount_amount >= 0 AND tax_amount >= 0 AND shipping_cost >= 0 AND total_amount >= 0)')
  ) AS q(tab, con, def) LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_constraint c WHERE c.conrelid = format('public.%I',x.tab)::regclass AND c.conname=x.con) THEN
      EXECUTE format('ALTER TABLE public.%I ADD CONSTRAINT %I %s NOT VALID', x.tab, x.con, x.def);
    END IF;
  END LOOP;
END $$;ALTER TABLE public.products VALIDATE CONSTRAINT products_price_nonnegative;
ALTER TABLE public.products VALIDATE CONSTRAINT products_stock_nonnegative;
ALTER TABLE public.order_items VALIDATE CONSTRAINT order_items_quantity_positive;
ALTER TABLE public.order_items VALIDATE CONSTRAINT order_items_prices_nonnegative;
ALTER TABLE public.offers VALIDATE CONSTRAINT offers_discount_valid;
ALTER TABLE public.orders VALIDATE CONSTRAINT orders_amounts_nonnegative;
-- Wrap the reviewed implementation: enforce request cardinality before it can lock/write rows.
DO $$ BEGIN
  IF to_regprocedure('public.place_order_impl(jsonb,jsonb)') IS NULL
     AND to_regprocedure('public.place_order(jsonb,jsonb)') IS NOT NULL THEN
    ALTER FUNCTION public.place_order(jsonb,jsonb) RENAME TO place_order_impl;
  END IF;
END $$;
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
ALTER FUNCTION public.place_order_impl(jsonb,jsonb) SET search_path TO public, pg_temp;
REVOKE ALL ON FUNCTION public.place_order_impl(jsonb,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.place_order_impl(jsonb,jsonb) TO service_role;REVOKE ALL ON FUNCTION public.place_order(jsonb,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order(jsonb,jsonb) TO anon, authenticated, service_role;
COMMIT;