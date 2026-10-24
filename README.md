# 👓 Rangparia Vision — Luxury Eyewear & Ophthalmic Atelier

<div align="center">

![Rangparia Vision Logo](docs/screenshots/logo.svg)

<p align="center">
  <strong>Premier Optical Boutique & Comprehensive Eye Care Platform</strong><br>
  <em>Station Road, Opp. Municipal Market, Bilimora, Gujarat — 396321</em>
</p>

[![PHP Version](https://img.shields.io/badge/PHP-8.1%2B-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net/)
[![Database](https://img.shields.io/badge/MySQL-MariaDB-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Architecture](https://img.shields.io/badge/Architecture-PDO%20Singleton%20%7C%20MVC--Lite-4A1827?style=for-the-badge)](https://github.com/Meet321-f/rangaparia_vision_web)
[![Design System](https://img.shields.io/badge/Design-Burgundy%20Luxe-805665?style=for-the-badge)](https://github.com/Meet321-f/rangaparia_vision_web)
[![Security](https://img.shields.io/badge/Security-CSRF%20%2B%20BCRYPT%20%2B%20PDO-2e7d32?style=for-the-badge)](https://github.com/Meet321-f/rangaparia_vision_web)

</div>

---

## 📖 Executive Summary & Overview

**Rangparia Vision (Rangparia Opticals)** is a production-grade, full-stack luxury e-commerce and ophthalmic clinical appointment web application. Crafted specifically for high-end optical boutiques, it seamlessly combines an opulent editorial shopping experience with clinical ophthalmic service scheduling.

Built with clean **Native PHP 8+**, **MySQL/MariaDB with PDO Prepared Statements**, and an exclusive **Burgundy Luxe design system** (pure CSS3 and Vanilla JavaScript without bloated heavy frameworks), this repository provides an ultra-fast, zero-dependency, and deeply secure enterprise web solution.

---

## 📸 Visual Showcase & Previews

<div align="center">

### Hero Banner Experience
![Hero Banner](docs/screenshots/hero-banner.svg)

### Curated Eyewear Collections
| Luxury Aviators & Optical Specs | Designer Cat-Eye & Sunglasses |
|:---:|:---:|
| ![Product 1](docs/screenshots/product_eyewear_1.jpg) | ![Product 2](docs/screenshots/product_eyewear_2.jpg) |

### Signature Eyewear Silhouette Guide
| Aviator | Round | Cat-Eye | Browline / Clubmaster |
|:---:|:---:|:---:|:---:|
| ![Aviator](docs/screenshots/shape_aviator.jpg) | ![Round](docs/screenshots/shape_round.jpg) | ![Cat-Eye](docs/screenshots/shape_cateye.jpg) | ![Browline](docs/screenshots/shape_browline.jpg) |

</div>

---

## ✨ Key Platform Features

### 🛍️ 1. Public Storefront & Customer Experience
- **Debounced Live Search**: Real-time asynchronous database querying across product names, brands, categories, frame shapes, and SKUs (`actions/search.php`).
- **Interactive Quick-View Modal**: On-the-fly AJAX product inspection with gallery switcher, specs readout, stock check, and instant bag addition without leaving the browsing page.
- **Gender & Silhouette Taxonomy**: Dedicated curated channels for **Men**, **Women**, **Kids**, and **Unisex**, alongside shape-based filtering (Aviator, Round, Wayfarer, Cat-Eye, Geometric, Rectangle).
- **Infinite Brand Marquee**: Smooth, responsive CSS3/JS ticker streaming international eyewear and ophthalmic lens brands (**Ray-Ban, Carrera, Stepper, ZEISS, HOYA, Essilor, Rodenstock**, etc.).
- **Smart Session & Persistent Cart**: Automatically detects guest shopping sessions and silently migrates all cart items and quantities into the customer's account upon sign-in.
- **Wishlist Management**: Real-time AJAX toggling with instant badge count updates in the header navigation.

### 🩺 2. Ophthalmic Appointment Booking Engine
- **Clinical Exam Scheduling**: Customers can schedule appointments for Comprehensive Eye Exams, Contact Lens Fittings, Pediatric Vision Checks, Retinal Evaluations, and Computer Vision Strain Consultations.
- **Smart Slot & Date Picker**: Prevents invalid past date selections, captures patient details, notes, and assigns unique tracking codes (e.g., `RP-APT-XXXXXX`).
- **Administrative Review & Status Control**: Clinic staff can approve, reschedule, record internal clinical remarks, and track appointment lifecycles directly from the admin suite.

### 🛡️ 3. Full-Featured Administrative Control Suite (`/admin`)
- **Executive Dashboard**: Live key performance indicators (KPIs) showing total revenue, order count, registered patrons, pending appointments, and low-stock alerts.
- **Product Inventory Master**: Detailed product catalog controller supporting multiple high-res gallery images, lens widths, bridge sizes, temple lengths, frame materials, prescription types, and stock thresholds.
- **Bulk CSV Catalog Importer**: High-throughput CSV importer (`admin/product-import.php`) capable of batch-creating dozens of eyewear variants with automated SKU generation, category mapping, and image URL fetching.
- **Hero Slider & Banner Manager**: Real-time banner upload, priority ordering, target URL routing, and active state toggles.
- **Order Fulfillment Pipeline**: Order inspection with customer shipping details, itemized breakdown, and status progression (`Pending` ➔ `Confirmed` ➔ `Dispatched` ➔ `Delivered` ➔ `Cancelled`).
- **Offers & Coupon Codes**: Database-driven promotional discounts with minimum spend rules and expiry validation.

---

## 🔒 Security & Data Integrity Highlights

- **Sanitized Repository**: All real customer records, personal emails, phone numbers, and session logs have been purged and excluded via `.gitignore` to safeguard user privacy.
- **SQL Injection Prevention**: 100% of queries handling user input utilize **PDO prepared statements** with strict parameterized bindings.
- **CSRF Defense**: Cryptographically secure anti-CSRF tokens generated per session and validated on all mutating HTTP POST actions (`includes/csrf.php`).
- **Server-Side Price Validation**: Cart and checkout totals are recalculated strictly against database records at the moment of order placement to thwart client-side DOM or network payload tampering.
- **Cryptographic Authentication**: Passwords hashed using industry-standard `PASSWORD_BCRYPT` algorithms.
- **Session Hardening**: Sessions configured with `httponly: true`, `samesite: Lax`, and custom expiration lifetimes (`config/config.php`).
- **Upload Defense (`.htaccess`)**: Strict Apache rules blocking script execution (`.php`, `.phtml`, `.exe`) inside all upload directories.

---

## 🎨 Design System: "Burgundy Luxe"

The platform reflects the tactile sophistication of a luxury European optical atelier:

| Token Name | Hex Code | Visual Swatch | Purpose |
|:---|:---:|:---:|:---|
| **Deep Burgundy** | `#4A1827` | ![#4A1827](https://via.placeholder.com/15/4A1827/000000?text=+) | Primary brand color, header accents, luxury badges |
| **Warm Ivory** | `#F6F1E9` | ![#F6F1E9](https://via.placeholder.com/15/F6F1E9/000000?text=+) | Background canvas, soft card containers |
| **Charcoal Dark** | `#232323` | ![#232323](https://via.placeholder.com/15/232323/000000?text=+) | High-contrast typography and subtle borders |
| **Champagne Beige** | `#C7A98A` | ![#C7A98A](https://via.placeholder.com/15/C7A98A/000000?text=+) | Secondary buttons, subtle borders, highlight badges |
| **Soft Blush** | `#E9D8D5` | ![#E9D8D5](https://via.placeholder.com/15/E9D8D5/000000?text=+) | Input focus rings, card hover states |
| **Muted Rose** | `#805665` | ![#805665](https://via.placeholder.com/15/805665/000000?text=+) | Secondary text, subtle metadata labels |

**Typography**:
- **Display Headings**: *Cormorant Garamond* (Editorial luxury serif)
- **Body & Controls**: *Montserrat* & *Plus Jakarta Sans* (Clean, legible geometric sans-serif)

---

## 🚀 Installation & Local Setup

### System Requirements
- **Web Server**: Apache 2.4+ (XAMPP / WampServer / LAMP)
- **PHP**: PHP 8.1 or higher with `pdo_mysql`, `mbstring`, `fileinfo`, `gd` extensions enabled
- **Database**: MySQL 5.7+ or MariaDB 10.4+

### Step-by-Step Instructions

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/Meet321-f/rangaparia_vision_web.git
   ```
   Place the project into your web server document root:
   - On Windows (XAMPP): `C:\xampp\htdocs\rangparia-opticals\` or `D:\xampp\htdocs\rangparia-opticals\`

2. **Start Services**:
   Open **XAMPP Control Panel** and start both **Apache** and **MySQL**.

3. **Database Initialization (Choose Either Option)**:

   - **Option A: Automated 1-Click Browser Setup (Recommended)**
     Navigate to:
     ```text
     http://localhost/rangparia-opticals/tools/setup_db.php
     ```
     Click **"Run Database Initialization & Seeding"**. The script will automatically create the database `rangparia_opticals` and populate all 14 tables with clean sample products, categories, brands, and settings.

   - **Option B: Manual phpMyAdmin Import**
     1. Open `http://localhost/phpmyadmin/`.
     2. Create a database named `rangparia_opticals` (or import directly).
     3. Import the clean schema file: `database/rangparia_opticals.sql`.

4. **Verify Configuration**:
   Open `config/config.php` and verify your local database settings (defaults match standard XAMPP):
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'rangparia_opticals');
   define('DB_USER', 'root');
   define('DB_PASS', '');
   ```

5. **Launch the Application**:
   - **Public Storefront**: [http://localhost/rangparia-opticals/](http://localhost/rangparia-opticals/)
   - **Admin Management Portal**: [http://localhost/rangparia-opticals/admin/login.php](http://localhost/rangparia-opticals/admin/login.php)
     - **Default Username**: `admin`
     - **Default Password**: `Admin@123`

---

## 📂 Project Architecture

```
rangparia-opticals/
├── .htaccess                 # Security headers, URL rules, script execution prevention
├── .gitignore                # Privacy safeguards (excludes personal logs & dumps)
├── README.md                 # Project documentation & visual presentation
├── index.php                 # Homepage (Hero slider, Brand ticker, Featured products)
├── shop.php                  # Product catalog with dynamic facet filters
├── product.php               # Detailed single product showcase & specifications
├── cart.php                  # Interactive shopping cart
├── checkout.php              # Tamper-proof multi-step checkout
├── wishlist.php              # Saved customer items
├── appointment.php           # Online optical & eye exam booking form
├── brands.php                # Eyewear and ophthalmic lens brand directory
├── profile.php               # Customer account profile & address manager
├── orders.php                # Customer order tracking & historical receipts
├── login.php / register.php  # Patron authentication portals
├── config/
│   ├── config.php            # Core paths, constants, brand configuration
│   └── db.php                # Database singleton connection handler
├── database/
│   ├── rangparia_opticals.sql # Clean database schema with demo data
│   └── migrations/           # Database migration patches
├── actions/                  # Lightweight AJAX endpoints
│   ├── search.php            # Debounced product live search
│   ├── quickview.php         # Modal data fetcher
│   ├── cart-add.php          # Add to bag controller
│   ├── cart-update.php       # Quantity mutator
│   └── wishlist-toggle.php   # Wishlist state toggler
├── admin/                    # Administrative suite
│   ├── dashboard.php         # Analytics & KPI overview
│   ├── products.php          # Inventory management
│   ├── product-add.php       # Add new frame/lens
│   ├── product-edit.php      # Modify specifications
│   ├── product-import.php    # CSV batch import engine
│   ├── banners.php           # Hero slider banner manager
│   ├── appointments.php      # Clinic appointment lifecycle
│   ├── orders.php            # Fulfillment pipeline
│   └── settings.php          # Global site preferences
├── assets/
│   ├── css/                  # Burgundy Luxe stylesheets (style.css, admin.css)
│   ├── js/                   # Vanilla JS modules (main.js, cart.js, search.js)
│   └── images/               # Logos, SVG vectors, product images, shape guides
├── docs/
│   └── screenshots/          # Repository preview media for GitHub
└── tools/
    └── setup_db.php          # 1-Click local database initialization tool
```

---

## 🤝 Contributing & License

This project was engineered for **Rangparia Opticals (Bilimora, Gujarat)**.  
Developed and maintained by [Meet](https://github.com/Meet321-f).

*All brand logos, trademarks, and registered names (Ray-Ban, ZEISS, Stepper, Essilor, etc.) are property of their respective owners and are used purely for demonstration and catalog representation.*
