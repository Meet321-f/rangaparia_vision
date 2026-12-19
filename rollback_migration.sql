-- ============================================================
-- Supabase PostgreSQL Rollback Script for Rangparia Opticals
-- CAUTION: Drops all 14 tables, custom enums, and triggers
-- ============================================================

BEGIN;

-- 1. Drop Tables (in reverse dependency order)
DROP TABLE IF EXISTS wishlist_items CASCADE;
DROP TABLE IF EXISTS product_images CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS site_settings CASCADE;
DROP TABLE IF EXISTS offers CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS brands CASCADE;
DROP TABLE IF EXISTS banners CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS admin_users CASCADE;

-- 2. Drop Custom ENUM Types
DROP TYPE IF EXISTS product_type_enum CASCADE;
DROP TYPE IF EXISTS product_gender_enum CASCADE;
DROP TYPE IF EXISTS order_status_enum CASCADE;
DROP TYPE IF EXISTS payment_status_enum CASCADE;
DROP TYPE IF EXISTS payment_method_enum CASCADE;
DROP TYPE IF EXISTS discount_type_enum CASCADE;
DROP TYPE IF EXISTS appointment_status_enum CASCADE;
DROP TYPE IF EXISTS appointment_service_enum CASCADE;
DROP TYPE IF EXISTS admin_role_enum CASCADE;

-- 3. Drop Helper Function
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;

COMMIT;
