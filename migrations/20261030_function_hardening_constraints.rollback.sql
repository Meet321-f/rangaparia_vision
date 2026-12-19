BEGIN;
DROP FUNCTION IF EXISTS public.place_order(jsonb,jsonb);
DO $$ BEGIN
  IF to_regprocedure('public.place_order_impl(jsonb,jsonb)') IS NOT NULL THEN
    ALTER FUNCTION public.place_order_impl(jsonb,jsonb) RENAME TO place_order;
  END IF;
END $$;
GRANT EXECUTE ON FUNCTION public.place_order(jsonb,jsonb) TO anon, authenticated, service_role;
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_price_nonnegative;
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_stock_nonnegative;
ALTER TABLE public.order_items DROP CONSTRAINT IF EXISTS order_items_quantity_positive;
ALTER TABLE public.order_items DROP CONSTRAINT IF EXISTS order_items_prices_nonnegative;
ALTER TABLE public.offers DROP CONSTRAINT IF EXISTS offers_discount_valid;
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_amounts_nonnegative;
COMMIT;