-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 24, 2026 at 07:08 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `rangparia_opticals`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_users`
--

CREATE TABLE `admin_users` (
  `id` int(10) UNSIGNED NOT NULL,
  `username` varchar(60) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `role` enum('superadmin','manager','staff') NOT NULL DEFAULT 'superadmin',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `last_login` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `admin_users`
--

INSERT INTO `admin_users` (`id`, `username`, `email`, `password_hash`, `full_name`, `role`, `is_active`, `last_login`, `created_at`, `updated_at`) VALUES
(1, 'admin', 'admin@rangpariavision.com', '$2y$10$hbiJumz/J0eNayEhvVDUl.A17W4DsOkKi.wL/zMKBa9oiCyG3hXUC', 'Rangparia Administrator', 'superadmin', 1, '2026-10-23 13:28:32', '2026-10-14 10:13:30', '2026-10-23 07:58:32');

-- --------------------------------------------------------

--
-- Table structure for table `appointments`
--

CREATE TABLE `appointments` (
  `id` int(10) UNSIGNED NOT NULL,
  `appointment_number` varchar(50) NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `full_name` varchar(120) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `appointment_date` date NOT NULL,
  `preferred_time` varchar(30) NOT NULL,
  `service_type` enum('Comprehensive Eye Exam','Contact Lens Fitting','Children Vision Check','Computer Vision Strain Consultation','Retinal Evaluation') NOT NULL DEFAULT 'Comprehensive Eye Exam',
  `notes` text DEFAULT NULL,
  `status` enum('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  `admin_remarks` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `appointments`
--

INSERT INTO `appointments` (`id`, `appointment_number`, `user_id`, `full_name`, `email`, `phone`, `appointment_date`, `preferred_time`, `service_type`, `notes`, `status`, `admin_remarks`, `created_at`, `updated_at`) VALUES
(1, 'RP-APT-DEMO01', 1, 'Demo Customer', 'demo@example.invalid', '0000000000', '2026-10-15', 'Morning: 10:30 AM - 12:00 PM', 'Comprehensive Eye Exam', 'Demo appointment', 'completed', '', '2026-10-14 12:02:33', '2026-10-17 08:21:57');

-- --------------------------------------------------------

--
-- Table structure for table `banners`
--

CREATE TABLE `banners` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(150) NOT NULL,
  `image_path` varchar(255) NOT NULL,
  `target_url` varchar(255) DEFAULT NULL,
  `display_order` int(11) NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `banners`
--

INSERT INTO `banners` (`id`, `title`, `image_path`, `target_url`, `display_order`, `is_active`, `created_at`, `updated_at`) VALUES
(6, 'new b1', 'uploads/banners/rp_6acf59a9e279c1.15679377.png', 'shop.php', 1, 1, '2026-10-14 10:30:01', '2026-10-14 10:30:01'),
(7, 'b2', 'uploads/banners/rp_6acf5a45367355.42539716.png', 'shop.php', 2, 1, '2026-10-14 10:32:37', '2026-10-14 10:32:37');

-- --------------------------------------------------------

--
-- Table structure for table `brands`
--

CREATE TABLE `brands` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `is_lens_brand` tinyint(1) NOT NULL DEFAULT 0,
  `show_in_marquee` tinyint(1) NOT NULL DEFAULT 1,
  `display_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `brands`
--

INSERT INTO `brands` (`id`, `name`, `slug`, `logo`, `description`, `is_lens_brand`, `show_in_marquee`, `display_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Ray-Ban', 'ray-ban', NULL, 'Timeless iconic eyewear born in 1937.', 0, 1, 1, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(2, 'Vogue', 'vogue', NULL, 'Fashion-forward glamour and trendsetting frames.', 0, 1, 2, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(3, 'Royal Enfield', 'royal-enfield', NULL, 'Rugged, heritage-inspired durable riding eyewear.', 0, 1, 3, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(4, 'Stepper', 'stepper', NULL, 'Precision German design, comfort and titanium durability.', 0, 1, 4, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(5, 'Puma', 'puma', NULL, 'Athletic performance and modern lifestyle eyewear.', 0, 1, 5, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(6, 'Esprit', 'esprit', NULL, 'Casual elegance and effortless everyday style.', 0, 1, 6, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(7, 'Armani Exchange', 'armani-exchange', NULL, 'Urban Italian street style with contemporary youth energy.', 0, 1, 7, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(8, 'Emporio Armani', 'emporio-armani', NULL, 'Prestige Milanese luxury with unmistakable style.', 0, 1, 8, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(9, 'Carrera', 'carrera', NULL, 'Bold, adrenaline-fueled racing aesthetics.', 0, 1, 9, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(10, 'Opium', 'opium', NULL, 'Edgy luxury handcrafted for statement-makers.', 0, 1, 10, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(11, 'Calvin Klein', 'calvin-klein', NULL, 'Minimalist American luxury and sleek lines.', 0, 1, 11, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(12, 'Fastrack', 'fastrack', NULL, 'Fun, funky and youthful optical frames.', 0, 1, 12, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(13, 'Titan', 'titan', NULL, 'Trusted Indian precision engineering and comfort.', 0, 1, 13, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(14, 'David Jones', 'david-jones', NULL, 'Classic gentleman???s craftsmanship and styling.', 0, 1, 14, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(15, 'Henry Jullien', 'henry-jullien', NULL, 'French master jewelers in handcrafted eyewear since 1921.', 0, 1, 15, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(16, 'Laurel Dale', 'laurel-dale', NULL, 'Bespoke optical silhouettes tailored for discerning wearers.', 0, 1, 16, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(17, 'K&D', 'k-and-d', NULL, 'Contemporary premium urban optics.', 0, 1, 17, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(18, 'Page 4', 'page-4', NULL, 'Chic, modern acetate designer optics.', 0, 1, 18, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(19, 'Kynams', 'kynams', NULL, 'Hand-finished artisanal optical wear.', 0, 1, 19, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(20, 'ZEISS', 'zeiss', NULL, 'World-leading German optical precision since 1846.', 1, 1, 20, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(21, 'HOYA', 'hoya', NULL, 'Advanced Japanese optical technology and anti-reflective excellence.', 1, 1, 21, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(22, 'Essilor', 'essilor', NULL, 'Pioneers of Varilux and Crizal vision solutions.', 1, 1, 22, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(23, 'The Lens Theory', 'the-lens-theory', NULL, 'High-definition digital custom progressive lenses.', 1, 1, 23, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(24, 'NOVA', 'nova', NULL, 'Next-generation panoramic digital lens surfaces.', 1, 1, 24, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30'),
(25, 'Rodenstock', 'rodenstock', NULL, 'Individualized B.I.G. EXACT biometric lenses.', 1, 1, 25, 1, '2026-10-14 10:13:30', '2026-10-14 10:13:30');

-- --------------------------------------------------------

--
-- Table structure for table `cart_items`
--

CREATE TABLE `cart_items` (
  `id` int(10) UNSIGNED NOT NULL,
  `session_id` varchar(128) NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cart_items`
--

INSERT INTO `cart_items` (`id`, `session_id`, `user_id`, `product_id`, `quantity`, `created_at`, `updated_at`) VALUES
(3, '9ajmd9b7b7dc895kebntvd8h51', NULL, 1, 1, '2026-10-17 05:32:17', '2026-10-17 05:32:17'),
(5, 'uou8sbcs6kvvorb3o0d6ojrv4n', 1, 16, 2, '2026-10-19 04:40:08', '2026-10-19 04:40:10'),
(7, 'jqi49rfvvpvfrkikj6v1605a4p', NULL, 1, 1, '2026-10-19 05:31:16', '2026-10-19 05:31:16'),
(8, 'lmhvrkqk4i0a15b2k4b5pqii34', 1, 17, 2, '2026-10-19 12:58:29', '2026-10-19 12:58:29');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `display_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `description`, `image`, `display_order`, `is_active`, `created_at`) VALUES
(2, 'Women', 'women', 'Sophisticated eyewear, subtle cat-eyes, and contemporary luxury.', 'assets/images/placeholders/cat-women.jpg', 2, 1, '2026-10-14 10:13:30'),
(3, 'Kids', 'kids', 'Flexible, durable, and vibrant frames crafted for young vision.', 'assets/images/placeholders/cat-kids.jpg', 3, 1, '2026-10-14 10:13:30');

-- --------------------------------------------------------

--
-- Table structure for table `offers`
--

CREATE TABLE `offers` (
  `id` int(10) UNSIGNED NOT NULL,
  `code` varchar(50) NOT NULL,
  `title` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `discount_type` enum('percentage','fixed') NOT NULL DEFAULT 'percentage',
  `discount_value` decimal(10,2) NOT NULL,
  `min_order_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `offers`
--

INSERT INTO `offers` (`id`, `code`, `title`, `description`, `discount_type`, `discount_value`, `min_order_amount`, `start_date`, `end_date`, `is_active`, `created_at`) VALUES
(1, 'WELCOME10', 'Inaugural Privilege', 'Enjoy 10% complimentary privilege on your first eyewear order.', 'percentage', 10.00, 1500.00, '2025-01-01', '2026-12-31', 1, '2026-10-14 10:13:30'),
(2, 'LENSFEST', 'Complimentary Lens Coating', 'Flat ???500 off on premium ZEISS or Essilor lens upgrades.', 'fixed', 500.00, 3500.00, '2025-01-01', '2026-12-31', 1, '2026-10-14 10:13:30');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(10) UNSIGNED NOT NULL,
  `order_number` varchar(50) NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `discount_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `tax_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `shipping_cost` decimal(10,2) NOT NULL DEFAULT 0.00,
  `total_amount` decimal(10,2) NOT NULL,
  `payment_method` enum('cod','store_pickup','online_card','upi') NOT NULL DEFAULT 'cod',
  `payment_status` enum('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  `order_status` enum('pending','confirmed','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `customer_name` varchar(150) NOT NULL,
  `customer_email` varchar(150) NOT NULL,
  `customer_phone` varchar(30) NOT NULL,
  `shipping_address` text NOT NULL,
  `shipping_city` varchar(100) NOT NULL,
  `shipping_state` varchar(100) NOT NULL DEFAULT 'Gujarat',
  `shipping_postal_code` varchar(20) NOT NULL,
  `order_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_number`, `user_id`, `subtotal`, `discount_amount`, `tax_amount`, `shipping_cost`, `total_amount`, `payment_method`, `payment_status`, `order_status`, `customer_name`, `customer_email`, `customer_phone`, `shipping_address`, `shipping_city`, `shipping_state`, `shipping_postal_code`, `order_notes`, `created_at`, `updated_at`) VALUES
(1, 'RP-ORD-DEMO01', 1, 2750.00, 0.00, 0.00, 0.00, 2750.00, 'store_pickup', 'pending', 'confirmed', 'Demo Customer', 'demo@example.invalid', '0000000000', 'Demo address', 'Demo city', 'Demo state', '000000', '', '2026-10-17 08:45:56', '2026-10-17 08:47:23');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(10) UNSIGNED NOT NULL,
  `order_id` int(10) UNSIGNED NOT NULL,
  `product_id` int(10) UNSIGNED DEFAULT NULL,
  `product_name` varchar(200) NOT NULL,
  `product_sku` varchar(50) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `total_price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `product_name`, `product_sku`, `unit_price`, `quantity`, `total_price`) VALUES
(1, 1, NULL, 'K&D Junior Flex Indestructible', 'RP-KD-901', 2750.00, 1, 2750.00);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(10) UNSIGNED NOT NULL,
  `sku` varchar(50) NOT NULL,
  `model_number` varchar(80) DEFAULT NULL,
  `name` varchar(200) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `brand_id` int(10) UNSIGNED DEFAULT NULL,
  `category_id` int(10) UNSIGNED DEFAULT NULL,
  `gender` enum('Men','Women','Kids','Unisex') NOT NULL DEFAULT 'Unisex',
  `product_type` enum('Eyeglasses','Sunglasses','Contact Lenses','Optical Lenses','Accessories') NOT NULL DEFAULT 'Eyeglasses',
  `frame_shape` varchar(60) DEFAULT NULL,
  `frame_material` varchar(60) DEFAULT NULL,
  `frame_color` varchar(60) DEFAULT NULL,
  `lens_color` varchar(60) DEFAULT NULL,
  `lens_type` varchar(60) DEFAULT NULL,
  `size` varchar(50) DEFAULT NULL,
  `product_weight` decimal(7,2) DEFAULT NULL COMMENT 'grams',
  `short_description` varchar(500) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `discount_price` decimal(10,2) DEFAULT NULL,
  `stock_quantity` int(11) NOT NULL DEFAULT 0,
  `primary_image` varchar(255) DEFAULT NULL,
  `hover_image` varchar(255) DEFAULT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `is_bestseller` tinyint(1) NOT NULL DEFAULT 0,
  `is_new_arrival` tinyint(1) NOT NULL DEFAULT 0,
  `is_trending` tinyint(1) NOT NULL DEFAULT 0,
  `is_special_offer` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `seo_title` varchar(160) DEFAULT NULL,
  `meta_description` varchar(320) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `sku`, `model_number`, `name`, `slug`, `brand_id`, `category_id`, `gender`, `product_type`, `frame_shape`, `frame_material`, `frame_color`, `lens_color`, `lens_type`, `size`, `product_weight`, `short_description`, `description`, `price`, `discount_price`, `stock_quantity`, `primary_image`, `hover_image`, `is_featured`, `is_bestseller`, `is_new_arrival`, `is_trending`, `is_special_offer`, `is_active`, `seo_title`, `meta_description`, `created_at`, `updated_at`) VALUES
(1, 'CK-EYE-5460-001', 'CK5460 001', 'Calvin Klein Matte Black Rectangle Eyeglasses', 'ray-ban-clubmaster-classic-acetate', 11, 2, 'Unisex', 'Eyeglasses', 'Rectangle', 'Acetate', 'Matte Black', NULL, 'Clear', 'Medium (54-16-140)', 22.00, 'An enduring icon worn by intellectuals and visionaries, finished in warm gold and deep ebony.', 'Calvin Klein CK5460 eyeglasses clean minimalism aur modern sophisticated design ka perfect namoona hai. High-grade lightweight acetate frame se bana yeh rectangular silhouette daily office, reading aur computer use ke liye ideal hai. Sleek temples par understated Calvin Klein logo branding isko premium aur subtle designer finish deti hai.', 9500.00, 7600.00, 12, 'https://www.mygiftstop.com/cdn/shop/products/calvin-klein-unisex-eyeglasses-matte-black-rectangular-shaped-frame-or-ck20710-001-my-gift-stop-1.jpg?v=1716733911&utm_source=chatgpt.com', 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSicqRgqnYow15mM6pqcWL4CzDJaVO1ragmmsPLf_9KzA&s', 1, 1, 0, 1, 1, 1, 'Calvin Klein CK21500S Geometric Aviator Sunglasses', 'Shop authentic Calvin Klein CK21500S gunmetal pilot sunglasses with gradient lenses. Complete UV protection and iconic designer fashion.', '2026-10-14 10:13:30', '2026-10-17 11:01:48'),
(15, 'AX-EYE-3016-8078', 'AX3016 8078', 'Armani Exchange Matte Black Square Eyeglasses', 'armani-exchange-matte-black-square-eyeglasses-ax-eye-3016-8078', 7, 2, 'Unisex', 'Eyeglasses', 'Square', 'Acetate', 'Matte Black', NULL, 'Clear', 'Medium (53-17-145)', 24.00, 'Armani Exchange AX3016 frame contemporary style aur lightweight comfort ka perfect combination hai. Premium durable acetate material se bana yeh square/rectangular shape frame daily wear aur office look ke liye behtareen hai. Iske temples par iconic A|X logo embossed hai jo isko ek sleek aur premium', 'Armani Exchange AX3016 frame contemporary style aur lightweight comfort ka perfect combination hai. Premium durable acetate material se bana yeh square/rectangular shape frame daily wear aur office look ke liye behtareen hai. Iske temples par iconic A|X logo embossed hai jo isko ek sleek aur premium look deta hai.', 8490.00, 6790.00, 15, 'https://images.openai.com/static-rsc-4/CNv5LcxAxBsJrL2SI_DYrPOTeDQtz7IsgZs5jx_HXMyClztDx-KCJ1DSwo6minj4RMz5a9XQuB9FDc_hPNz7LCRamqH1zp0vkqDpl690wQuGvxaqQqWcBswYTZu6a1J44gTMGWRXPUUuQcE8642SN8kIg8o5wNwGRrSI-R2CXkOOAotT5ynxKs5OqG_rdoBo?purpose=fullsize', 'https://images.openai.com/static-rsc-4/l--4OKev4IiUQ2y9V_14T1LVa3AKNLiBIDdgh7c-Nd7soWUlyKAciu6g9W13iX6phHC6_p5xPjqPImuB0VrbmKVt343LZPhzIGIWrRDLgF-PheVWIP3tQ3O0qzCfIc9qpA7kwUci_xUVzXfNPFSJ0yVwUVy8IEXgIBUxtYh4PB-YQpYWyIyuLkJXFroKeKOv?purpose=fullsize', 0, 0, 0, 0, 0, 1, 'AX3016 Matte Black Square Eyeglasses', 'Buy authentic Armani Exchange AX3016 square eyeglasses online. Lightweight matte black full-rim optical frame for men and women at the best price.', '2026-10-17 10:50:07', '2026-10-17 10:50:07'),
(16, 'CAR-SUN-CHAMP65-003JO', 'CHAMPION/65 003/JO', 'Carrera Champion/65 Aviator Sunglasses', 'carrera-champion-65-aviator-sunglasses-car-sun-champ65-003jo', 9, 2, 'Men', 'Eyeglasses', 'Aviator', 'Plastic', 'Matte Black & Red', NULL, 'Other', 'Medium (62-12-130)', 32.00, 'Carrera Champion eyewear history ka ek landmark design hai. Ultra-lightweight aur hypoallergenic Optyl material se bana yeh aviator frame iconic \'C\' bridge logo aur teardrop lens shape ke saath aata hai. Isme gradient polycarbonate lenses diye gaye hain jo 100% UV400 protection provide karte hain au', 'Carrera Champion eyewear history ka ek landmark design hai. Ultra-lightweight aur hypoallergenic Optyl material se bana yeh aviator frame iconic \'C\' bridge logo aur teardrop lens shape ke saath aata hai. Isme gradient polycarbonate lenses diye gaye hain jo 100% UV400 protection provide karte hain aur driving ya outdoor use me glare-free clear vision dete hain.', 12500.00, 10000.00, 0, 'https://us.carreraworld.com/cdn/shop/products/2037990807IR_P02_3addb30c-0b0d-4784-9347-c8093b84bcfc.jpg?v=1754351936&width=1206', 'https://us.carreraworld.com/cdn/shop/products/2037990807IR_P00_bb6d9d18-2073-42fa-b4fa-9b4fa0725a48.jpg?v=1754351936&width=1206', 1, 1, 0, 0, 0, 1, 'Carrera Champion 65 Polarized Aviator Sunglasses', 'Buy 100% authentic Carrera Champion 65 aviator sunglasses online in India. Iconic sporty pilot frame with 100% UV protection and signature C-logo.', '2026-10-17 11:08:52', '2026-10-19 04:53:47'),
(17, '0RB3025-112/4L-blue', '0RB3025 112/4L 58', 'Ray-Ban Aviator Mirror Sunglasses', 'ray-ban-aviator-mirror-sunglasses-0rb3025-112-4l-blue', 1, 2, 'Unisex', 'Sunglasses', 'Aviator', 'Metal', 'Matte Gold', NULL, 'Polarized', '58???14???135 mm', NULL, 'Iconic Aviator Mirror sunglasses featuring a matte gold metal frame and blue polarized mirror lenses.', 'Iconic Aviator Mirror sunglasses featuring a matte gold metal frame and blue polarized mirror lenses.', 18290.00, NULL, 20, 'https://india.ray-ban.com/media/catalog/product/cache/c5a5bd13e2650a156913221dd914de35/0/r/0rb3025_112_4l_030a_new.png', 'https://india.ray-ban.com/media/catalog/product/cache/c5a5bd13e2650a156913221dd914de35/0/r/0rb3025_112_4l_000a_new.png', 0, 0, 0, 0, 0, 1, NULL, NULL, '2026-10-19 05:22:23', '2026-10-19 05:22:23'),
(18, '0RX6489_silver-2501', '0RX6489 2501 58', 'Ray-Ban Aviator Optics Silver', 'ray-ban-aviator-optics-silver-0rx6489-silver-2501', 1, 2, 'Unisex', 'Eyeglasses', 'Other', 'Metal', 'Silver', NULL, 'Other', '58???14???140 mm', NULL, 'Classic Aviator optical eyeglasses featuring a polished silver metal frame, double bridge and adjustable nose pads.', 'Classic Aviator optical eyeglasses featuring a polished silver metal frame, double bridge and adjustable nose pads.', 9290.00, 7000.00, 10, 'https://india.ray-ban.com/media/catalog/product/cache/c5a5bd13e2650a156913221dd914de35/0/r/0rx6489_2501_1.png', NULL, 0, 0, 0, 0, 0, 1, NULL, NULL, '2026-10-19 05:30:01', '2026-10-19 05:30:01'),
(21, '0RB3625-919631-58', 'RB3625', 'Ray-Ban New Aviator RB3625 919631 Gold Green Sunglasses', 'ray-ban-new-aviator-rb3625-919631-gold-green-sunglasses-0rb3625-919631-58', 1, NULL, 'Men', 'Sunglasses', 'Aviator', 'Metal', 'Polished Gold', NULL, 'Other', '58-14-140', NULL, 'An evolution of the iconic 1937 Ray-Ban pilot design, the New Aviator RB3625 919631 features a polished gold metal frame with premium engravings on the temples and double bridge, paired with solid G-15 green crystal lenses (Category 3N) and adjustable nose pads.', 'An evolution of the iconic 1937 Ray-Ban pilot design, the New Aviator RB3625 919631 features a polished gold metal frame with premium engravings on the temples and double bridge, paired with solid G-15 green crystal lenses (Category 3N) and adjustable nose pads.', 13590.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/306839f4-bfa6-4dbe-bd42-b361013e5f8d/0RB3625__919631__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 1, 1, 0, 0, 0, 1, 'Ray-Ban New Aviator RB3625 919631 Gold Men Sunglasses | Rangparia Vision', 'Shop authentic Ray-Ban New Aviator RB3625 919631 men sunglasses in Polished Gold metal frame with G-15 Green lenses (58-14-140) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(22, '0RB2140-901-50', 'RB2140', 'Ray-Ban Original Wayfarer Classic RB2140 901 Black Sunglasses', 'ray-ban-original-wayfarer-classic-rb2140-901-black-sunglasses-0rb2140-901-50', 1, NULL, 'Men', 'Sunglasses', 'Wayfarer', 'Acetate', 'Polished Black', NULL, 'Other', '50-22-150', NULL, 'Crafted from durable polished black acetate since 1952, the Ray-Ban Original Wayfarer Classic RB2140 901 delivers a structured full-rim Wayfarer silhouette fitted with classic G-15 green solid lenses providing 100% UVA/UVB protection.', 'Crafted from durable polished black acetate since 1952, the Ray-Ban Original Wayfarer Classic RB2140 901 delivers a structured full-rim Wayfarer silhouette fitted with classic G-15 green solid lenses providing 100% UVA/UVB protection.', 12790.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/298c1087-b9f4-4c25-9a73-b35d00c66100/0RB2140__901__P21__shad__fr.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'https://kapooropticalco.com/cdn/shop/files/901_c3e5e67a-9830-4b86-a961-a34f5e129b1b.png?v=1790164748&width=1080', 1, 1, 0, 0, 0, 1, 'Ray-Ban Original Wayfarer Classic RB2140 901 Black Sunglasses | Rangparia Vision', 'Buy genuine Ray-Ban Original Wayfarer Classic RB2140 901 sunglasses with Polished Black acetate frame and G-15 Green lenses (50-22-150) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(23, '0RB4165-601/8G-54', 'RB4165', 'Ray-Ban Justin Classic RB4165 601/8G Rubber Black Sunglasses', 'ray-ban-justin-classic-rb4165-601-8g-rubber-black-sunglasses-0rb4165-601-8g-54', 1, NULL, 'Men', 'Sunglasses', 'Wayfarer', 'Plastic', 'Rubber Black', NULL, 'Gradient', '54-16-145', NULL, 'Inspired by the iconic Wayfarer, the Ray-Ban Justin Classic RB4165 601/8G pairs a lightweight rubberized black nylon shell frame with grey gradient lenses (Category 3N) and squared proportions for durable everyday comfort.', 'Inspired by the iconic Wayfarer, the Ray-Ban Justin Classic RB4165 601/8G pairs a lightweight rubberized black nylon shell frame with grey gradient lenses (Category 3N) and squared proportions for durable everyday comfort.', 11490.00, 9690.00, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/988e2333-b578-4644-995e-b42600a49e41/0RB4165__601_8G__P21__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 1, 1, 0, 0, 0, 1, 'Ray-Ban Justin Classic RB4165 601/8G Rubber Black Sunglasses | Rangparia Vision', 'Shop Ray-Ban Justin Classic RB4165 601/8G men sunglasses in Rubber Black frame with Grey Gradient lenses (54-16-145) online at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(24, '0RB3016-W0365-51', 'RB3016', 'Ray-Ban Clubmaster Classic RB3016 W0365 Black On Gold Sunglasses', 'ray-ban-clubmaster-classic-rb3016-w0365-black-on-gold-sunglasses-0rb3016-w0365-51', 1, NULL, 'Men', 'Sunglasses', 'Square', 'Acetate', 'Black On Gold', NULL, 'Other', '51-21-145', NULL, 'The Ray-Ban Clubmaster Classic RB3016 W0365 features a retro browline silhouette combining a polished black acetate upper brow with gold metal lower rims, adjustable nose pads, and solid G-15 green lenses (Category 3N).', 'The Ray-Ban Clubmaster Classic RB3016 W0365 features a retro browline silhouette combining a polished black acetate upper brow with gold metal lower rims, adjustable nose pads, and solid G-15 green lenses (Category 3N).', 12790.00, 11190.00, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/0db3121e-4066-4643-b758-b35d00d06419/0RB3016__W0365__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/2c32ad7f-398d-4a05-b1e4-b35d00d0658b/0RB3016__W0365__STD__shad__al2.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 1, 1, 0, 0, 0, 1, 'Ray-Ban Clubmaster Classic RB3016 W0365 Black On Gold Sunglasses | Rangparia Vision', 'Discover authentic Ray-Ban Clubmaster Classic RB3016 W0365 sunglasses in Black On Gold frame with G-15 Green lenses (51-21-145) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(25, '0RX7141-5754-52', 'RX7141', 'Ray-Ban RB7141 Optics RX7141 5754 Havana Square Eyeglasses', 'ray-ban-rb7141-optics-rx7141-5754-havana-square-eyeglasses-0rx7141-5754-52', 1, NULL, 'Men', 'Eyeglasses', 'Square', 'Plastic', 'Polished Havana', NULL, 'Clear', '52-20-150', NULL, 'Designed for everyday prescription wear, the Ray-Ban RB7141 Optics (RX7141 5754) pairs a polished Havana brown injected front with sleek metal temples in a balanced full-rim square silhouette.', 'Designed for everyday prescription wear, the Ray-Ban RB7141 Optics (RX7141 5754) pairs a polished Havana brown injected front with sleek metal temples in a balanced full-rim square silhouette.', 8590.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/3c4306b0-c697-4177-94ec-b35f00976c23/0RX7141__5754_030A.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 0, 0, 1, 0, 0, 1, 'Ray-Ban RX7141 5754 Havana Square Men Eyeglasses | Rangparia Vision', 'Shop genuine Ray-Ban RB7141 Optics RX7141 5754 men prescription eyeglasses in Polished Havana square frame (52-20-150) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(26, '0RB4171-622/8G-54', 'RB4171', 'Ray-Ban Erika Classic RB4171 622/8G Rubber Black Sunglasses', 'ray-ban-erika-classic-rb4171-622-8g-rubber-black-sunglasses-0rb4171-622-8g-54', 1, NULL, 'Women', 'Sunglasses', 'Round', 'Plastic', 'Rubber Black', NULL, 'Gradient', '54-18-145', NULL, 'The Ray-Ban Erika Classic RB4171 622/8G features an oversized round phantos-style rubber black shell front with delicate metal temples, tone-on-tone temple tips, and grey gradient lenses (Category 3N) for full UV protection.', 'The Ray-Ban Erika Classic RB4171 622/8G features an oversized round phantos-style rubber black shell front with delicate metal temples, tone-on-tone temple tips, and grey gradient lenses (Category 3N) for full UV protection.', 11490.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/07a67ce9-b761-4a15-8f59-b35d00dd7aa4/0RB4171__622_8G__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/7e075e5e-d330-4bf0-ab64-b35d00dd7d83/0RB4171__622_8G__STD__shad__bk.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 1, 1, 0, 0, 0, 1, 'Ray-Ban Erika Classic RB4171 622/8G Women Sunglasses | Rangparia Vision', 'Buy authentic Ray-Ban Erika Classic RB4171 622/8G women sunglasses in Rubber Black frame with Grey Gradient lenses (54-18-145) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(27, '0RB4171-865/13-54', 'RB4171', 'Ray-Ban Erika Classic RB4171 865/13 Rubber Havana Sunglasses', 'ray-ban-erika-classic-rb4171-865-13-rubber-havana-sunglasses-0rb4171-865-13-54', 1, NULL, 'Women', 'Sunglasses', 'Round', 'Plastic', 'Rubber Havana', NULL, 'Gradient', '54-18-145', NULL, 'Styled with a warm tortoise rubber Havana front and slim metal temples, the Ray-Ban Erika Classic RB4171 865/13 offers a flattering oversized round profile with brown gradient lenses (Category 3N).', 'Styled with a warm tortoise rubber Havana front and slim metal temples, the Ray-Ban Erika Classic RB4171 865/13 offers a flattering oversized round profile with brown gradient lenses (Category 3N).', 11490.00, 9690.00, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/75cb6ac1-760f-4e23-b595-b35d00dd61e9/0RB4171__865_13__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 1, 1, 0, 0, 0, 1, 'Ray-Ban Erika Classic RB4171 865/13 Havana Women Sunglasses | Rangparia Vision', 'Shop genuine Ray-Ban Erika Classic RB4171 865/13 tortoise sunglasses for women with Brown Gradient lenses (54-18-145) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(28, '0RB3447-001/58-50', 'RB3447', 'Ray-Ban Round Metal Polarized RB3447 001/58 Arista Gold Sunglasses', 'ray-ban-round-metal-polarized-rb3447-001-58-arista-gold-sunglasses-0rb3447-001-58-50', 1, NULL, 'Women', 'Sunglasses', 'Round', 'Metal', 'Arista Gold', NULL, 'Polarized', '50-21-145', NULL, 'Inspired by 1960s counter-culture heritage, the Ray-Ban Round Metal Polarized RB3447 001/58 combines a finely crafted Arista Gold metal frame, curved brow bar, and adjustable nose pads with glare-blocking G-15 green polarized crystal lenses (Category 3P).', 'Inspired by 1960s counter-culture heritage, the Ray-Ban Round Metal Polarized RB3447 001/58 combines a finely crafted Arista Gold metal frame, curved brow bar, and adjustable nose pads with glare-blocking G-15 green polarized crystal lenses (Category 3P).', 14990.00, 13290.00, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/0f4cb1ba-3acd-430a-b656-b36000690f2c/0RB3447__001_58__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 1, 1, 0, 0, 0, 1, 'Ray-Ban Round Metal Polarized RB3447 001/58 Gold Sunglasses | Rangparia Vision', 'Buy authentic Ray-Ban Round Metal Polarized RB3447 001/58 sunglasses in Arista Gold metal frame with G-15 Green Polarized lenses (50-21-145).', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(29, '0RB2180-601/71-49', 'RB2180', 'Ray-Ban RB2180 601/71 Polished Black Round Sunglasses', 'ray-ban-rb2180-601-71-polished-black-round-sunglasses-0rb2180-601-71-49', 1, NULL, 'Women', 'Sunglasses', 'Round', 'Plastic', 'Polished Black', NULL, 'Other', '49-21-145', NULL, 'Modern design comes full circle in the Ray-Ban RB2180 601/71, featuring a sleek flattened bridge, signature front rivets, sculpted temples in polished black injected shell, and solid dark green lenses (Category 3N).', 'Modern design comes full circle in the Ray-Ban RB2180 601/71, featuring a sleek flattened bridge, signature front rivets, sculpted temples in polished black injected shell, and solid dark green lenses (Category 3N).', 11890.00, 9690.00, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/b0ba41db-3f09-4788-b589-b35d018588f7/0RB2180__601_71__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 0, 0, 1, 0, 0, 1, 'Ray-Ban RB2180 601/71 Black Round Women Sunglasses | Rangparia Vision', 'Shop Ray-Ban RB2180 601/71 round sunglasses in Polished Black frame with Dark Green lenses (49-21-145) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(30, '0RX5422-8311-52', 'RX5422', 'Ray-Ban RB5422 Optics RX5422 8311 Red Cat-Eye Eyeglasses', 'ray-ban-rb5422-optics-rx5422-8311-red-cat-eye-eyeglasses-0rx5422-8311-52', 1, NULL, 'Women', 'Eyeglasses', 'Cat-Eye', 'Acetate', 'Red & Pink', NULL, 'Clear', '52-16-140', NULL, 'Crafted from premium acetate in an expressive red and pink colourway, the Ray-Ban RB5422 Optics (RX5422 8311) women cat-eye optical frame delivers an upswept silhouette with high-bridge fit for all-day prescription comfort.', 'Crafted from premium acetate in an expressive red and pink colourway, the Ray-Ban RB5422 Optics (RX5422 8311) women cat-eye optical frame delivers an upswept silhouette with high-bridge fit for all-day prescription comfort.', 9290.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/7b68b650-a545-4c5c-92c2-b36201362854/0RX5422__8311__P21__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 0, 0, 1, 0, 0, 1, 'Ray-Ban RX5422 8311 Red Cat-Eye Women Eyeglasses | Rangparia Vision', 'Order genuine Ray-Ban RB5422 Optics RX5422 8311 women Cat-Eye prescription eyeglasses in Red & Pink acetate (52-16-140) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(31, '0RJ9052S-100/71-47', 'RJ9052S', 'Ray-Ban Junior New Wayfarer Kids RJ9052S 100/71 Black Sunglasses', 'ray-ban-junior-new-wayfarer-kids-rj9052s-100-71-black-sunglasses-0rj9052s-100-71-47', 1, NULL, 'Kids', 'Sunglasses', 'Wayfarer', 'Plastic', 'Black', NULL, 'Other', '47-15-125', NULL, 'Scaled specifically for young wearers from the iconic New Wayfarer, the Ray-Ban Junior RJ9052S 100/71 features a lightweight black injected shell frame and solid dark green lenses (Category 3N) with 100% UV protection.', 'Scaled specifically for young wearers from the iconic New Wayfarer, the Ray-Ban Junior RJ9052S 100/71 features a lightweight black injected shell frame and solid dark green lenses (Category 3N) with 100% UV protection.', 4690.00, 4290.00, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/e67e5e81-4323-4e98-b6ab-b35d00e3fda0/0RJ9052S__100_71__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 1, 1, 0, 0, 0, 1, 'Ray-Ban Junior New Wayfarer RJ9052S 100/71 Kids Sunglasses | Rangparia Vision', 'Buy authentic Ray-Ban Junior New Wayfarer RJ9052S 100/71 kids sunglasses in Black frame with Dark Green lenses (47-15-125) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(32, '0RJ9052S-714855-47', 'RJ9052S', 'Ray-Ban Junior New Wayfarer Kids RJ9052S 714855 Opal Blue Sunglasses', 'ray-ban-junior-new-wayfarer-kids-rj9052s-714855-opal-blue-sunglasses-0rj9052s-714855-47', 1, NULL, 'Kids', 'Sunglasses', 'Wayfarer', 'Plastic', 'Polished Opal Blue', NULL, 'Other', '47-15-125', NULL, 'Built for children who love vibrant colour and classic Wayfarer styling, the Ray-Ban Junior RJ9052S 714855 pairs a polished opal blue injected frame with solid blue mirror lenses (Category 3N) and a petite high-bridge fit.', 'Built for children who love vibrant colour and classic Wayfarer styling, the Ray-Ban Junior RJ9052S 714855 pairs a polished opal blue injected frame with solid blue mirror lenses (Category 3N) and a petite high-bridge fit.', 5590.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/4a73d01f-ff3f-4118-901b-b36200e064cf/0RJ9052S__714855__P21__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 0, 0, 1, 0, 0, 1, 'Ray-Ban Junior New Wayfarer RJ9052S 714855 Blue Kids Sunglasses | Rangparia Vision', 'Shop genuine Ray-Ban Junior New Wayfarer RJ9052S 714855 kids sunglasses in Opal Blue frame with Blue Mirror lenses (47-15-125) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(33, '0RJ9052S-100S/6Q-47', 'RJ9052S', 'Ray-Ban Junior New Wayfarer Kids RJ9052S 100S/6Q Matte Black Sunglasses', 'ray-ban-junior-new-wayfarer-kids-rj9052s-100s-6q-matte-black-sunglasses-0rj9052s-100s-6q-47', 1, NULL, 'Kids', 'Sunglasses', 'Wayfarer', 'Plastic', 'Matte Black', NULL, 'Other', '47-15-125', NULL, 'The Ray-Ban Junior New Wayfarer RJ9052S 100S/6Q combines a durable matte black rubberized shell frame with brown mirror orange lenses (Category 3N) engineered for active junior wearers.', 'The Ray-Ban Junior New Wayfarer RJ9052S 100S/6Q combines a durable matte black rubberized shell frame with brown mirror orange lenses (Category 3N) engineered for active junior wearers.', 4690.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/ec0c903b-aa9d-41ff-80c0-b35d00e42f93/0RJ9052S__100S6Q__STD__shad__cfr.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/84efc5ae-75b6-4884-802c-b35d00e42b56/0RJ9052S__100S6Q__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 0, 1, 0, 0, 0, 1, 'Ray-Ban Junior New Wayfarer RJ9052S 100S/6Q Matte Black Kids Sunglasses', 'Buy authentic Ray-Ban Junior New Wayfarer RJ9052S 100S/6Q kids sunglasses in Matte Black with Brown Mirror Orange lenses (47-15-125) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(34, '0RJ9565S-212/80-47', 'RJ9565S', 'Ray-Ban Junior Jack Kids RJ9565S 212/80 Silver Sunglasses', 'ray-ban-junior-jack-kids-rj9565s-212-80-silver-sunglasses-0rj9565s-212-80-47', 1, NULL, 'Kids', 'Sunglasses', 'Round', 'Metal', 'Polished Silver', NULL, 'Other', '47-19-130', NULL, 'Crafted in a sleek polished silver full-metal frame, the Ray-Ban Junior Jack Kids RJ9565S 212/80 features a rounded geometric profile paired with solid dark blue lenses (Category 3N) and adjustable nose pads.', 'Crafted in a sleek polished silver full-metal frame, the Ray-Ban Junior Jack Kids RJ9565S 212/80 features a rounded geometric profile paired with solid dark blue lenses (Category 3N) and adjustable nose pads.', 5290.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/2fd7262a-3e57-4bec-84b7-b36200196557/0RJ9565S__212_80__P21__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 0, 0, 1, 0, 0, 1, 'Ray-Ban Junior Jack Kids RJ9565S 212/80 Silver Sunglasses | Rangparia Vision', 'Shop genuine Ray-Ban Junior Jack Kids RJ9565S 212/80 sunglasses in Polished Silver metal frame with Dark Blue lenses (47-19-130) at Rangparia Vision.', '2026-10-22 17:14:42', '2026-10-22 17:14:42'),
(35, '0RJ9506S-212/6G-50', 'RJ9506S', 'Ray-Ban Junior Aviator Kids RJ9506S 212/6G Silver Mirror Sunglasses', 'ray-ban-junior-aviator-kids-rj9506s-212-6g-silver-mirror-sunglasses-0rj9506s-212-6g-50', 1, NULL, 'Kids', 'Sunglasses', 'Aviator', 'Metal', 'Polished Silver', NULL, 'Other', '50-13-120', NULL, 'Designed for future pilots, the Ray-Ban Junior Aviator RJ9506S 212/6G offers the iconic teardrop metal pilot frame in polished silver with grey/silver mirror lenses (Category 3N), adjustable nose pads, and 100% UV protection.', 'Designed for future pilots, the Ray-Ban Junior Aviator RJ9506S 212/6G offers the iconic teardrop metal pilot frame in polished silver with grey/silver mirror lenses (Category 3N), adjustable nose pads, and 100% UV protection.', 5290.00, NULL, 0, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/b5b03491-23bf-4aa2-9339-b35d00c591e8/0RJ9506S__212_6G__STD__shad__fr.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', NULL, 1, 1, 0, 0, 0, 1, 'Ray-Ban Junior Aviator RJ9506S 212/6G Silver Kids Sunglasses | Rangparia Vision', 'Order authentic Ray-Ban Junior Aviator RJ9506S 212/6G kids sunglasses in Polished Silver metal frame with Grey/Silver Mirror lenses (50-13-120).', '2026-10-22 17:14:42', '2026-10-22 17:14:42');

-- --------------------------------------------------------

--
-- Table structure for table `product_images`
--

CREATE TABLE `product_images` (
  `id` int(10) UNSIGNED NOT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `image_path` varchar(255) NOT NULL,
  `alt_text` varchar(150) DEFAULT NULL,
  `display_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_images`
--

INSERT INTO `product_images` (`id`, `product_id`, `image_path`, `alt_text`, `display_order`, `created_at`) VALUES
(35, 15, 'https://images.openai.com/static-rsc-4/CNv5LcxAxBsJrL2SI_DYrPOTeDQtz7IsgZs5jx_HXMyClztDx-KCJ1DSwo6minj4RMz5a9XQuB9FDc_hPNz7LCRamqH1zp0vkqDpl690wQuGvxaqQqWcBswYTZu6a1J44gTMGWRXPUUuQcE8642SN8kIg8o5wNwGRrSI-R2CXkOOAotT5ynxKs5OqG_rdoBo?purpose=fullsize', 'Front', 1, '2026-10-17 10:50:07'),
(36, 15, 'https://images.openai.com/static-rsc-4/l--4OKev4IiUQ2y9V_14T1LVa3AKNLiBIDdgh7c-Nd7soWUlyKAciu6g9W13iX6phHC6_p5xPjqPImuB0VrbmKVt343LZPhzIGIWrRDLgF-PheVWIP3tQ3O0qzCfIc9qpA7kwUci_xUVzXfNPFSJ0yVwUVy8IEXgIBUxtYh4PB-YQpYWyIyuLkJXFroKeKOv?purpose=fullsize', 'Side', 2, '2026-10-17 10:50:07'),
(37, 15, 'https://images.openai.com/static-rsc-4/k6x-ztwlXdWiHJYmlsp0d5PraN2lExKeZv44t-SsKH7rkJzn_WGHD4laH3J9_DGPInxUUXFcKqfXRjaVx89dAD7_z4E50dRdcr1bkBnaK3n6Homfu1gy0o873jnA83dwWxoS2hY9rf0mc73N_STGLqH4y173HLbMdhMFVuuiXiIIMPHRbzH6OTPJyYn0VyNt?purpose=fullsize', 'Side', 3, '2026-10-17 10:50:07'),
(38, 1, 'https://www.mygiftstop.com/cdn/shop/products/calvin-klein-unisex-eyeglasses-matte-black-rectangular-shaped-frame-or-ck20710-001-my-gift-stop-1.jpg?v=1716733911&utm_source=chatgpt.com', 'Front', 1, '2026-10-17 10:58:33'),
(39, 1, 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSicqRgqnYow15mM6pqcWL4CzDJaVO1ragmmsPLf_9KzA&s', 'Side', 3, '2026-10-17 10:58:33'),
(40, 16, 'https://us.carreraworld.com/cdn/shop/products/2037990807IR_P02_3addb30c-0b0d-4784-9347-c8093b84bcfc.jpg?v=1754351936&width=1206', 'Front', 1, '2026-10-17 11:08:52'),
(41, 16, 'https://us.carreraworld.com/cdn/shop/products/2037990807IR_P00_bb6d9d18-2073-42fa-b4fa-9b4fa0725a48.jpg?v=1754351936&width=1206', 'Side', 2, '2026-10-17 11:08:52'),
(42, 16, 'https://us.carreraworld.com/cdn/shop/products/2037990807IR_P01_29889b21-2afc-4fc4-9e2e-854cc08268ac.jpg?v=1754351936&width=1206', 'Side', 3, '2026-10-17 11:08:52'),
(43, 16, 'https://us.carreraworld.com/cdn/shop/products/2037990807IR_P07_14d20489-d02e-4d58-a0ab-364735ad68ac.jpg?v=1654833630&width=1206', 'Side', 4, '2026-10-17 11:08:52'),
(44, 17, 'https://india.ray-ban.com/media/catalog/product/cache/c5a5bd13e2650a156913221dd914de35/0/r/0rb3025_112_4l_030a_new.png', 'Front', 1, '2026-10-19 05:22:23'),
(45, 17, 'https://india.ray-ban.com/media/catalog/product/cache/c5a5bd13e2650a156913221dd914de35/0/r/0rb3025_112_4l_000a_new.png', 'Side', 2, '2026-10-19 05:22:23'),
(46, 17, 'https://india.ray-ban.com/media/catalog/product/cache/c5a5bd13e2650a156913221dd914de35/0/r/0rb3025_112_4l_060a_new.png', 'Side', 3, '2026-10-19 05:22:23'),
(47, 17, 'https://india.ray-ban.com/media/catalog/product/cache/c5a5bd13e2650a156913221dd914de35/0/r/0rb3025_112_4l_090a_new.png', 'Side', 4, '2026-10-19 05:22:23'),
(48, 18, 'https://india.ray-ban.com/media/catalog/product/cache/c5a5bd13e2650a156913221dd914de35/0/r/0rx6489_2501_1.png', 'Front', 1, '2026-10-19 05:30:01'),
(52, 21, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/306839f4-bfa6-4dbe-bd42-b361013e5f8d/0RB3625__919631__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(53, 22, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/298c1087-b9f4-4c25-9a73-b35d00c66100/0RB2140__901__P21__shad__fr.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(54, 22, 'https://kapooropticalco.com/cdn/shop/files/901_c3e5e67a-9830-4b86-a961-a34f5e129b1b.png?v=1790164748&width=1080', 'Side', 1, '2026-10-22 17:14:42'),
(55, 23, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/988e2333-b578-4644-995e-b42600a49e41/0RB4165__601_8G__P21__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(56, 24, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/0db3121e-4066-4643-b758-b35d00d06419/0RB3016__W0365__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(57, 24, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/2c32ad7f-398d-4a05-b1e4-b35d00d0658b/0RB3016__W0365__STD__shad__al2.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Side', 1, '2026-10-22 17:14:42'),
(58, 25, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/3c4306b0-c697-4177-94ec-b35f00976c23/0RX7141__5754_030A.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(59, 26, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/07a67ce9-b761-4a15-8f59-b35d00dd7aa4/0RB4171__622_8G__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(60, 26, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/7e075e5e-d330-4bf0-ab64-b35d00dd7d83/0RB4171__622_8G__STD__shad__bk.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Other', 1, '2026-10-22 17:14:42'),
(61, 27, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/75cb6ac1-760f-4e23-b595-b35d00dd61e9/0RB4171__865_13__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(62, 28, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/0f4cb1ba-3acd-430a-b656-b36000690f2c/0RB3447__001_58__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(63, 29, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/b0ba41db-3f09-4788-b589-b35d018588f7/0RB2180__601_71__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(64, 30, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/7b68b650-a545-4c5c-92c2-b36201362854/0RX5422__8311__P21__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(65, 31, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/e67e5e81-4323-4e98-b6ab-b35d00e3fda0/0RJ9052S__100_71__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(66, 32, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/4a73d01f-ff3f-4118-901b-b36200e064cf/0RJ9052S__714855__P21__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(67, 33, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/ec0c903b-aa9d-41ff-80c0-b35d00e42f93/0RJ9052S__100S6Q__STD__shad__cfr.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(68, 33, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/84efc5ae-75b6-4884-802c-b35d00e42b56/0RJ9052S__100S6Q__STD__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Side', 1, '2026-10-22 17:14:42'),
(69, 34, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/2fd7262a-3e57-4bec-84b7-b36200196557/0RJ9565S__212_80__P21__shad__qt.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42'),
(70, 35, 'https://images2.ray-ban.com//prod-onecp-record-files/pieyewear/b5b03491-23bf-4aa2-9339-b35d00c591e8/0RJ9506S__212_6G__STD__shad__fr.png?impolicy=RB_Product_clone&width=700&bgc=%23f2f2f2', 'Front', 1, '2026-10-22 17:14:42');

-- --------------------------------------------------------

--
-- Table structure for table `site_settings`
--

CREATE TABLE `site_settings` (
  `id` int(10) UNSIGNED NOT NULL,
  `setting_key` varchar(80) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `setting_group` varchar(50) NOT NULL DEFAULT 'general'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `site_settings`
--

INSERT INTO `site_settings` (`id`, `setting_key`, `setting_value`, `setting_group`) VALUES
(1, 'site_name', 'Rangparia Vision', 'general'),
(2, 'business_name', 'Rangparia Opticals', 'general'),
(3, 'site_subtitle', 'VISION ATELIER', 'general'),
(4, 'store_address', 'Station Road, Opp. Municipal Market, Bilimora, Gujarat 396321, India', 'contact'),
(5, 'store_phone', '+91 98251 00000', 'contact'),
(6, 'store_email', 'contact@rangpariavision.com', 'contact'),
(7, 'store_hours', 'Mon - Sat: 10:00 AM - 08:30 PM | Sunday: Closed', 'contact'),
(8, 'hero_slide_interval', '3500', 'display'),
(9, 'hero_first_banner', '1', 'display'),
(10, 'currency_symbol', '???', 'ecommerce'),
(11, 'free_shipping_threshold', '1999', 'ecommerce'),
(14, 'hero_display_mode', 'video', 'display'),
(15, 'hero_video_url', 'uploads/videos/rp_vid_6ad2315b735b48.59298462.mp4', 'display'),
(16, 'hero_video_poster', '', 'display'),
(17, 'hero_video_title', 'Curated Eyewear & Haute Optics', 'display'),
(18, 'hero_video_subtitle', 'Experience handcrafted titanium frames and German precision lenses at Bilimora.', 'display'),
(19, 'hero_video_btn_text', 'Explore Collections', 'display'),
(20, 'hero_video_btn_url', 'shop.php', 'display'),
(21, 'hero_video_loop', '1', 'display'),
(22, 'hero_video_muted', '1', 'display'),
(23, 'hero_video_autoplay', '1', 'display'),
(24, 'hero_video_overlay', '1', 'display');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `first_name` varchar(80) NOT NULL,
  `last_name` varchar(80) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(25) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `address_line1` varchar(255) DEFAULT NULL,
  `address_line2` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT 'Gujarat',
  `postal_code` varchar(20) DEFAULT NULL,
  `country` varchar(60) DEFAULT 'India',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `first_name`, `last_name`, `email`, `phone`, `password_hash`, `address_line1`, `address_line2`, `city`, `state`, `postal_code`, `country`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Demo', 'Customer', 'demo@example.invalid', '0000000000', '$2y$10$invalid-demo-seed-hash', 'Demo address', 'Demo area', 'Demo city', 'Demo state', '000000', 'India', 1, '2026-10-14 12:01:07', '2026-10-22 11:58:01');

-- --------------------------------------------------------

--
-- Table structure for table `wishlist_items`
--

CREATE TABLE `wishlist_items` (
  `id` int(10) UNSIGNED NOT NULL,
  `session_id` varchar(128) NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `product_id` int(10) UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wishlist_items`
--

INSERT INTO `wishlist_items` (`id`, `session_id`, `user_id`, `product_id`, `created_at`) VALUES
(1, '9ajmd9b7b7dc895kebntvd8h51', NULL, 1, '2026-10-17 05:32:17'),
(3, 'hmv9cnasuetmk2m3u35ah531t1', NULL, 1, '2026-10-17 14:34:37');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_users`
--
ALTER TABLE `admin_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `appointments`
--
ALTER TABLE `appointments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `appointment_number` (`appointment_number`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `banners`
--
ALTER TABLE `banners`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `brands`
--
ALTER TABLE `brands`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_cart_session_item` (`session_id`,`product_id`),
  ADD UNIQUE KEY `uniq_cart_user_item` (`user_id`,`product_id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `idx_session` (`session_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `offers`
--
ALTER TABLE `offers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_number` (`order_number`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sku` (`sku`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `brand_id` (`brand_id`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `idx_gender_type` (`gender`,`product_type`),
  ADD KEY `idx_price` (`price`),
  ADD KEY `idx_active` (`is_active`);

--
-- Indexes for table `product_images`
--
ALTER TABLE `product_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `site_settings`
--
ALTER TABLE `site_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `wishlist_items`
--
ALTER TABLE `wishlist_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_wish_session_item` (`session_id`,`product_id`),
  ADD UNIQUE KEY `uniq_wish_user_item` (`user_id`,`product_id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `idx_session_wish` (`session_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_users`
--
ALTER TABLE `admin_users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `appointments`
--
ALTER TABLE `appointments`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `banners`
--
ALTER TABLE `banners`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `brands`
--
ALTER TABLE `brands`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `cart_items`
--
ALTER TABLE `cart_items`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `offers`
--
ALTER TABLE `offers`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT for table `product_images`
--
ALTER TABLE `product_images`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=71;

--
-- AUTO_INCREMENT for table `site_settings`
--
ALTER TABLE `site_settings`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `wishlist_items`
--
ALTER TABLE `wishlist_items`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `appointments`
--
ALTER TABLE `appointments`
  ADD CONSTRAINT `appointments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `cart_items`
--
ALTER TABLE `cart_items`
  ADD CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`brand_id`) REFERENCES `brands` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `products_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `product_images`
--
ALTER TABLE `product_images`
  ADD CONSTRAINT `product_images_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `wishlist_items`
--
ALTER TABLE `wishlist_items`
  ADD CONSTRAINT `wishlist_items_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `wishlist_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
