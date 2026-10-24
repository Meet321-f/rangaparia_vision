-- ============================================================
-- Rangparia Vision — Product Form Fields Migration
-- Non-destructive: only ADD COLUMN IF NOT EXISTS. Safe to re-run.
-- Requires MariaDB 10.0.2+ / MySQL 8.0.29+ (XAMPP MariaDB 10.4 OK).
-- Run:  mysql -u root rangparia_opticals < database/migrations/2026_10_14_product_form_fields.sql
-- ============================================================

ALTER TABLE `products`
  ADD COLUMN IF NOT EXISTS `model_number`     VARCHAR(80)   NULL AFTER `sku`,
  ADD COLUMN IF NOT EXISTS `lens_type`        VARCHAR(60)   NULL AFTER `frame_color`,
  ADD COLUMN IF NOT EXISTS `product_weight`   DECIMAL(7,2)  NULL COMMENT 'grams' AFTER `size`,
  ADD COLUMN IF NOT EXISTS `seo_title`        VARCHAR(160)  NULL AFTER `is_active`,
  ADD COLUMN IF NOT EXISTS `meta_description` VARCHAR(320)  NULL AFTER `seo_title`;
