-- ============================================================
-- Rangparia Vision - Rangparia Opticals, Bilimora, Gujarat
-- Complete E-Commerce Database Schema & Seed Data
-- ============================================================

CREATE DATABASE IF NOT EXISTS `rangparia_opticals` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `rangparia_opticals`;

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- 1. Table: admin_users (Separated Admin Authentication)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `admin_users`;
CREATE TABLE `admin_users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(60) NOT NULL UNIQUE,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `role` ENUM('superadmin', 'manager', 'staff') NOT NULL DEFAULT 'superadmin',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login` DATETIME NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. Table: users (Customer Accounts)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `first_name` VARCHAR(80) NOT NULL,
  `last_name` VARCHAR(80) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `phone` VARCHAR(25) NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `address_line1` VARCHAR(255) NULL,
  `address_line2` VARCHAR(255) NULL,
  `city` VARCHAR(100) NULL,
  `state` VARCHAR(100) NULL DEFAULT 'Gujarat',
  `postal_code` VARCHAR(20) NULL,
  `country` VARCHAR(60) NULL DEFAULT 'India',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. Table: categories (Gender Categories & Core Taxonomy)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `description` TEXT NULL,
  `image` VARCHAR(255) NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 4. Table: brands (Eyewear, Fashion & Lens Brands)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `brands`;
CREATE TABLE `brands` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(120) NOT NULL UNIQUE,
  `logo` VARCHAR(255) NULL,
  `description` TEXT NULL,
  `is_lens_brand` TINYINT(1) NOT NULL DEFAULT 0,
  `show_in_marquee` TINYINT(1) NOT NULL DEFAULT 1,
  `display_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 5. Table: products (Full Inventory & Specifications)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `sku` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(200) NOT NULL,
  `slug` VARCHAR(220) NOT NULL UNIQUE,
  `brand_id` INT UNSIGNED NULL,
  `category_id` INT UNSIGNED NULL,
  `gender` ENUM('Men', 'Women', 'Kids', 'Unisex') NOT NULL DEFAULT 'Unisex',
  `product_type` ENUM('Eyeglasses', 'Sunglasses', 'Contact Lenses', 'Optical Lenses', 'Accessories') NOT NULL DEFAULT 'Eyeglasses',
  `frame_shape` VARCHAR(60) NULL,
  `frame_material` VARCHAR(60) NULL,
  `frame_color` VARCHAR(60) NULL,
  `size` VARCHAR(50) NULL,
  `short_description` VARCHAR(500) NULL,
  `description` TEXT NULL,
  `price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `discount_price` DECIMAL(10,2) NULL,
  `stock_quantity` INT NOT NULL DEFAULT 0,
  `primary_image` VARCHAR(255) NULL,
  `hover_image` VARCHAR(255) NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_bestseller` TINYINT(1) NOT NULL DEFAULT 0,
  `is_new_arrival` TINYINT(1) NOT NULL DEFAULT 0,
  `is_trending` TINYINT(1) NOT NULL DEFAULT 0,
  `is_special_offer` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL,
  INDEX `idx_gender_type` (`gender`, `product_type`),
  INDEX `idx_price` (`price`),
  INDEX `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 6. Table: product_images (Multiple Gallery Images)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT UNSIGNED NOT NULL,
  `image_path` VARCHAR(255) NOT NULL,
  `alt_text` VARCHAR(150) NULL,
  `display_order` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 7. Table: banners (Hero Image Slider - Admin Managed)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `banners`;
CREATE TABLE `banners` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(150) NOT NULL,
  `image_path` VARCHAR(255) NOT NULL,
  `target_url` VARCHAR(255) NULL,
  `display_order` INT NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 8. Table: offers (Promotions & Coupons)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `offers`;
CREATE TABLE `offers` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `title` VARCHAR(150) NOT NULL,
  `description` TEXT NULL,
  `discount_type` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
  `discount_value` DECIMAL(10,2) NOT NULL,
  `min_order_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `start_date` DATE NULL,
  `end_date` DATE NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 9. Table: cart_items (Session & Database Shopping Cart)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `cart_items`;
CREATE TABLE `cart_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `session_id` VARCHAR(128) NOT NULL,
  `user_id` INT UNSIGNED NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  INDEX `idx_session` (`session_id`),
  UNIQUE KEY `uniq_cart_user_item` (`user_id`, `product_id`),
  UNIQUE KEY `uniq_cart_session_item` (`session_id`, `product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 10. Table: wishlist_items (Customer Saved Items)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `wishlist_items`;
CREATE TABLE `wishlist_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `session_id` VARCHAR(128) NOT NULL,
  `user_id` INT UNSIGNED NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  INDEX `idx_session_wish` (`session_id`),
  UNIQUE KEY `uniq_wish_user_item` (`user_id`, `product_id`),
  UNIQUE KEY `uniq_wish_session_item` (`session_id`, `product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 11. Table: orders (Orders with Server-Calculated Totals)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_number` VARCHAR(50) NOT NULL UNIQUE,
  `user_id` INT UNSIGNED NOT NULL,
  `subtotal` DECIMAL(10,2) NOT NULL,
  `discount_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `tax_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `shipping_cost` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total_amount` DECIMAL(10,2) NOT NULL,
  `payment_method` ENUM('cod', 'store_pickup', 'online_card', 'upi') NOT NULL DEFAULT 'cod',
  `payment_status` ENUM('pending', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  `order_status` ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
  `customer_name` VARCHAR(150) NOT NULL,
  `customer_email` VARCHAR(150) NOT NULL,
  `customer_phone` VARCHAR(30) NOT NULL,
  `shipping_address` TEXT NOT NULL,
  `shipping_city` VARCHAR(100) NOT NULL,
  `shipping_state` VARCHAR(100) NOT NULL DEFAULT 'Gujarat',
  `shipping_postal_code` VARCHAR(20) NOT NULL,
  `order_notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 12. Table: order_items
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NULL,
  `product_name` VARCHAR(200) NOT NULL,
  `product_sku` VARCHAR(50) NOT NULL,
  `unit_price` DECIMAL(10,2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL DEFAULT 1,
  `total_price` DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 13. Table: appointments (Eye Check-up Booking)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `appointments`;
CREATE TABLE `appointments` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `appointment_number` VARCHAR(50) NOT NULL UNIQUE,
  `user_id` INT UNSIGNED NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `appointment_date` DATE NOT NULL,
  `preferred_time` VARCHAR(30) NOT NULL,
  `service_type` ENUM('Comprehensive Eye Exam', 'Contact Lens Fitting', 'Children Vision Check', 'Computer Vision Strain Consultation', 'Retinal Evaluation') NOT NULL DEFAULT 'Comprehensive Eye Exam',
  `notes` TEXT NULL,
  `status` ENUM('pending', 'confirmed', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `admin_remarks` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 14. Table: site_settings
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `site_settings`;
CREATE TABLE `site_settings` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `setting_key` VARCHAR(80) NOT NULL UNIQUE,
  `setting_value` TEXT NULL,
  `setting_group` VARCHAR(50) NOT NULL DEFAULT 'general'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- INITIAL SEED DATA
-- ============================================================

-- Default Administrator
-- Username: admin
-- Password: Admin@123 (hashed using standard BCRYPT)
INSERT INTO `admin_users` (`username`, `email`, `password_hash`, `full_name`, `role`, `is_active`)
VALUES (
  'admin',
  'admin@rangpariavision.com',
  '$2y$10$wLbv3rX5Fz6j.vMsnzQJvOHlK9hJ9fFj6eZ8rR6.1hJ0aNlT7uKsy',
  'Rangparia Administrator',
  'superadmin',
  1
) ON DUPLICATE KEY UPDATE `full_name` = VALUES(`full_name`);

-- Seed Site Settings
INSERT INTO `site_settings` (`setting_key`, `setting_value`, `setting_group`) VALUES
('site_name', 'Rangparia Vision', 'general'),
('business_name', 'Rangparia Opticals', 'general'),
('site_subtitle', 'VISION ATELIER', 'general'),
('store_address', 'Station Road, Opp. Municipal Market, Bilimora, Gujarat 396321, India', 'contact'),
('store_phone', '+91 98251 00000', 'contact'),
('store_email', 'contact@rangpariavision.com', 'contact'),
('store_hours', 'Mon - Sat: 10:00 AM - 08:30 PM | Sunday: Closed', 'contact'),
('hero_slide_interval', '3500', 'display'),
('hero_first_banner', '1', 'display'),
('hero_display_mode', 'banner', 'display'),
('hero_video_url', '', 'display'),
('hero_video_poster', '', 'display'),
('hero_video_title', 'Rangparia Vision Atelier', 'display'),
('hero_video_subtitle', 'Curating iconic luxury eyewear, bespoke craftsmanship, and certified optometry in Bilimora.', 'display'),
('hero_video_btn_text', 'Explore Collections', 'display'),
('hero_video_btn_url', 'shop.php', 'display'),
('hero_video_loop', '1', 'display'),
('hero_video_muted', '1', 'display'),
('hero_video_autoplay', '1', 'display'),
('hero_video_overlay', '1', 'display'),
('currency_symbol', '₹', 'ecommerce'),
('free_shipping_threshold', '1999', 'ecommerce');

-- Seed Gender Categories
INSERT INTO `categories` (`name`, `slug`, `description`, `image`, `display_order`, `is_active`) VALUES
('Men', 'men', 'Refined optical craftsmanship and masculine silhouettes.', 'assets/images/placeholders/cat-men.jpg', 1, 1),
('Women', 'women', 'Sophisticated eyewear, subtle cat-eyes, and contemporary luxury.', 'assets/images/placeholders/cat-women.jpg', 2, 1),
('Kids', 'kids', 'Flexible, durable, and vibrant frames crafted for young vision.', 'assets/images/placeholders/cat-kids.jpg', 3, 1);

-- Seed Brands from Customer Handwritten List
-- Eyewear & Fashion Brands
INSERT INTO `brands` (`name`, `slug`, `description`, `is_lens_brand`, `show_in_marquee`, `display_order`) VALUES
('Ray-Ban', 'ray-ban', 'Timeless iconic eyewear born in 1937.', 0, 1, 1),
('Vogue', 'vogue', 'Fashion-forward glamour and trendsetting frames.', 0, 1, 2),
('Royal Enfield', 'royal-enfield', 'Rugged, heritage-inspired durable riding eyewear.', 0, 1, 3),
('Stepper', 'stepper', 'Precision German design, comfort and titanium durability.', 0, 1, 4),
('Puma', 'puma', 'Athletic performance and modern lifestyle eyewear.', 0, 1, 5),
('Esprit', 'esprit', 'Casual elegance and effortless everyday style.', 0, 1, 6),
('Armani Exchange', 'armani-exchange', 'Urban Italian street style with contemporary youth energy.', 0, 1, 7),
('Emporio Armani', 'emporio-armani', 'Prestige Milanese luxury with unmistakable style.', 0, 1, 8),
('Carrera', 'carrera', 'Bold, adrenaline-fueled racing aesthetics.', 0, 1, 9),
('Opium', 'opium', 'Edgy luxury handcrafted for statement-makers.', 0, 1, 10),
('Calvin Klein', 'calvin-klein', 'Minimalist American luxury and sleek lines.', 0, 1, 11),
('Fastrack', 'fastrack', 'Fun, funky and youthful optical frames.', 0, 1, 12),
('Titan', 'titan', 'Trusted Indian precision engineering and comfort.', 0, 1, 13),
('David Jones', 'david-jones', 'Classic gentleman’s craftsmanship and styling.', 0, 1, 14),
('Henry Jullien', 'henry-jullien', 'French master jewelers in handcrafted eyewear since 1921.', 0, 1, 15),
('Laurel Dale', 'laurel-dale', 'Bespoke optical silhouettes tailored for discerning wearers.', 0, 1, 16),
('K&D', 'k-and-d', 'Contemporary premium urban optics.', 0, 1, 17),
('Page 4', 'page-4', 'Chic, modern acetate designer optics.', 0, 1, 18),
('Kynams', 'kynams', 'Hand-finished artisanal optical wear.', 0, 1, 19);

-- Optical Lens Brands (Section H & Marquee)
INSERT INTO `brands` (`name`, `slug`, `description`, `is_lens_brand`, `show_in_marquee`, `display_order`) VALUES
('ZEISS', 'zeiss', 'World-leading German optical precision since 1846.', 1, 1, 20),
('HOYA', 'hoya', 'Advanced Japanese optical technology and anti-reflective excellence.', 1, 1, 21),
('Essilor', 'essilor', 'Pioneers of Varilux and Crizal vision solutions.', 1, 1, 22),
('The Lens Theory', 'the-lens-theory', 'High-definition digital custom progressive lenses.', 1, 1, 23),
('NOVA', 'nova', 'Next-generation panoramic digital lens surfaces.', 1, 1, 24),
('Rodenstock', 'rodenstock', 'Individualized B.I.G. EXACT biometric lenses.', 1, 1, 25);

-- Seed Hero Banners (Image-Only, Up to 5 slides, configured display orders)
INSERT INTO `banners` (`title`, `image_path`, `target_url`, `display_order`, `is_active`) VALUES
('Banner 1 - Timeless Craftsmanship', 'assets/images/banners/hero_slide_1.jpg', 'shop.php?category=eyeglasses', 1, 1),
('Banner 2 - Luxury Sunglasses Collection', 'assets/images/banners/hero_slide_2.jpg', 'shop.php?category=sunglasses', 2, 1),
('Banner 3 - Biometric Precision Lenses', 'assets/images/banners/hero_slide_3.jpg', 'brands.php', 3, 1),
('Banner 4 - The Atelier Atelier Series', 'assets/images/banners/hero_slide_4.jpg', 'shop.php?type=Eyeglasses&gender=Men', 4, 1),
('Banner 5 - Vision Examination Clinic', 'assets/images/banners/hero_slide_5.jpg', 'appointment.php', 5, 1);

-- Seed Active Promotional Offers
INSERT INTO `offers` (`code`, `title`, `description`, `discount_type`, `discount_value`, `min_order_amount`, `start_date`, `end_date`, `is_active`) VALUES
('WELCOME10', 'Inaugural Privilege', 'Enjoy 10% complimentary privilege on your first eyewear order.', 'percentage', 10.00, 1500.00, '2025-01-01', '2026-12-31', 1),
('LENSFEST', 'Complimentary Lens Coating', 'Flat ₹500 off on premium ZEISS or Essilor lens upgrades.', 'fixed', 500.00, 3500.00, '2025-01-01', '2026-12-31', 1);

-- Seed Products (Representative luxury inventory across categories & brands)
INSERT INTO `products` (
  `sku`, `name`, `slug`, `brand_id`, `category_id`, `gender`, `product_type`,
  `frame_shape`, `frame_material`, `frame_color`, `size`, `short_description`, `description`,
  `price`, `discount_price`, `stock_quantity`, `primary_image`, `hover_image`,
  `is_featured`, `is_bestseller`, `is_new_arrival`, `is_trending`, `is_special_offer`, `is_active`
) VALUES
(
  'RP-RB-3016', 'Ray-Ban Clubmaster Classic Acetate', 'ray-ban-clubmaster-classic-acetate',
  (SELECT id FROM brands WHERE slug='ray-ban' LIMIT 1),
  (SELECT id FROM categories WHERE slug='men' LIMIT 1),
  'Unisex', 'Eyeglasses', 'Browline', 'Acetate & Metal', 'Ebony Gold', 'Medium (51-21)',
  'An enduring icon worn by intellectuals and visionaries, finished in warm gold and deep ebony.',
  'Crafted with hand-polished Italian acetate and gleaming gold-tone alloy rims, the Clubmaster represents vintage sophistication at its pinnacle.',
  11290.00, 9990.00, 12,
  'assets/images/products/product_1_main.jpg', 'assets/images/products/product_1_hover.jpg',
  1, 1, 0, 1, 1, 1
),
(
  'RP-VG-4102', 'Vogue Cat-Eye Glamour In Burgundy Tortoise', 'vogue-cat-eye-glamour-in-burgundy-tortoise',
  (SELECT id FROM brands WHERE slug='vogue' LIMIT 1),
  (SELECT id FROM categories WHERE slug='women' LIMIT 1),
  'Women', 'Eyeglasses', 'Cat Eye', 'Bio-Acetate', 'Burgundy Tortoise', 'Standard (52-17)',
  'Luxe Burgundy Luxe acetate infused with warm amber flecks, uplifting feminine facial contours.',
  'A high-glamour cat-eye silhouette designed to elevate everyday presence. Features feather-light ergonomics and custom barrel hinges.',
  6490.00, 5490.00, 18,
  'assets/images/products/product_2_main.jpg', 'assets/images/products/product_2_hover.jpg',
  1, 0, 1, 1, 0, 1
),
(
  'RP-STP-2024', 'Stepper Titanium Featherweight Horizon', 'stepper-titanium-featherweight-horizon',
  (SELECT id FROM brands WHERE slug='stepper' LIMIT 1),
  (SELECT id FROM categories WHERE slug='men' LIMIT 1),
  'Men', 'Eyeglasses', 'Rectangle', 'Beta-Titanium', 'Gunmetal Matte', 'Wide (55-18)',
  'German-engineered hypoallergenic pure Beta-Titanium weighing merely 7.2 grams.',
  'Engineered for executive comfort during marathon screen sessions. 3D ergonomic nose pads and seamless solderless temple joints.',
  13800.00, 12400.00, 8,
  'assets/images/products/product_3_main.jpg', 'assets/images/products/product_3_hover.jpg',
  1, 1, 0, 0, 0, 1
),
(
  'RP-EA-4115', 'Emporio Armani Aviator In Champagne Gold', 'emporio-armani-aviator-in-champagne-gold',
  (SELECT id FROM brands WHERE slug='emporio-armani' LIMIT 1),
  (SELECT id FROM categories WHERE slug='men' LIMIT 1),
  'Men', 'Sunglasses', 'Aviator', 'Monel Metal', 'Champagne Gold & Olive Lens', 'Large (58-15)',
  'Milanese luxury pilot sunglasses with double brow bar and polarized UV400 lenses.',
  'Laser-engraved eagle insignia on subtle champagne gold temples. Scratch-resistant polarized optical grade polycarbonate lenses.',
  14500.00, 12900.00, 6,
  'assets/images/products/product_4_main.jpg', 'assets/images/products/product_4_hover.jpg',
  1, 0, 1, 1, 1, 1
),
(
  'RP-CAR-802', 'Carrera Hyper-Sport Geometric Polarized', 'carrera-hyper-sport-geometric-polarized',
  (SELECT id FROM brands WHERE slug='carrera' LIMIT 1),
  (SELECT id FROM categories WHERE slug='men' LIMIT 1),
  'Unisex', 'Sunglasses', 'Geometric', 'Optyl & Stainless', 'Matte Black Red', 'Medium (54-19)',
  'Bold aerodynamic sunglasses inspired by international motorsport racing heritage.',
  'Features Carrera signature Optyl ultra-light thermo-setting plastic, rubberized temple grips, and gradient polarized protection.',
  9800.00, 8490.00, 10,
  'assets/images/products/product_5_main.jpg', 'assets/images/products/product_5_hover.jpg',
  0, 0, 1, 1, 0, 1
),
(
  'RP-HJ-705', 'Henry Jullien Gold-Filled Filigree Masterpiece', 'henry-jullien-gold-filled-filigree-masterpiece',
  (SELECT id FROM brands WHERE slug='henry-jullien' LIMIT 1),
  (SELECT id FROM categories WHERE slug='women' LIMIT 1),
  'Women', 'Eyeglasses', 'Round Oval', 'Rolled Gold Double', 'Fine Rose Gold', 'Petite (49-20)',
  'Handcrafted French jewelry optical frame plated in genuine rolled rose gold.',
  'Each frame is hand-sculpted in the Jura mountains of France through 279 manual operations, representing heirloom optical jewelry.',
  28900.00, 26900.00, 4,
  'assets/images/products/product_6_main.jpg', 'assets/images/products/product_6_hover.jpg',
  1, 1, 0, 0, 0, 1
),
(
  'RP-CK-2114', 'Calvin Klein Minimalist Rounded Crystal', 'calvin-klein-minimalist-rounded-crystal',
  (SELECT id FROM brands WHERE slug='calvin-klein' LIMIT 1),
  (SELECT id FROM categories WHERE slug='women' LIMIT 1),
  'Unisex', 'Eyeglasses', 'Round', 'High-Density Acetate', 'Champagne Crystal', 'Standard (50-20)',
  'Translucent champagne crystal acetate reflecting modern minimalist aesthetics.',
  'A versatile unisex silhouette complementing both professional tailoring and weekend ease. Core wire visible through crystal temples.',
  8200.00, 7150.00, 15,
  'assets/images/products/product_7_main.jpg', 'assets/images/products/product_7_hover.jpg',
  0, 1, 1, 1, 1, 1
),
(
  'RP-KD-901', 'K&D Junior Flex Indestructible', 'k-and-d-junior-flex-indestructible',
  (SELECT id FROM brands WHERE slug='k-and-d' LIMIT 1),
  (SELECT id FROM categories WHERE slug='kids' LIMIT 1),
  'Kids', 'Eyeglasses', 'Rectangular Soft', 'TR90 Memory Elastomer', 'Indigo Marine', 'Kids (46-16)',
  'Ultra-flexible BPA-free rubberized frame engineered for active school life.',
  '180-degree hinge deflection, adjustable strap attachment, and shock-absorbing bridge specifically contoured for developing facial features.',
  3200.00, 2750.00, 25,
  'assets/images/products/product_8_main.jpg', 'assets/images/products/product_8_hover.jpg',
  1, 0, 1, 0, 0, 1
);
