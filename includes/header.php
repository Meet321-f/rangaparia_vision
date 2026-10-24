<?php
/**
 * Rangparia Vision - Site Header
 * Bilimora, Gujarat
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/functions.php';
require_once __DIR__ . '/auth.php';

$pageTitle = isset($pageTitle) ? $pageTitle . ' | ' . SITE_NAME : SITE_NAME . ' — Luxury Eyewear & Opticals, Bilimora';
$metaDescription = $metaDescription ?? 'Rangparia Vision (Rangparia Opticals, Bilimora) — Haute couture eyewear, designer sunglasses, and clinical ophthalmic examination.';
$cartCount = getCartCount();
$wishlistCount = getWishlistCount();
$currentUser = getCurrentUser();
$storePhone = getSiteSetting('store_phone', STORE_PHONE);
$storeHours = getSiteSetting('store_hours', 'Mon - Sat: 10:00 AM - 08:30 PM');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title><?= e($pageTitle) ?></title>
  <meta name="description" content="<?= e($metaDescription) ?>">
  <meta name="theme-color" content="#4A1827">

  <!-- Favicon -->
  <link rel="icon" type="image/svg+xml" href="<?= BASE_URL ?>assets/images/logo/logo.svg">

  <!-- Fonts & Styles -->
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/style.css?v=1.9">
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/responsive.css?v=1.9">
</head>
<body<?= !empty($bodyClass) ? ' class="' . e($bodyClass) . '"' : '' ?>>

  <!-- Section 4.A: Main Header -->
  <header class="main-header" id="mainHeader">
    <div class="header-inner">
      
      <!-- LEFT: Rangparia Vision Logo & Typography -->
      <a href="<?= BASE_URL ?>" class="header-brand" aria-label="Rangparia Vision Homepage">
        <img src="<?= BASE_URL ?>assets/images/logo/logo.svg" alt="Rangparia Opticals Logo" class="brand-logo-img">
        <div class="brand-text-block">
          <span class="brand-name">RANGPARIA</span>
          <span class="brand-subtitle">VISION ATELIER</span>
        </div>
      </a>

      <!-- PRIMARY NAVIGATION -->
      <?php require_once __DIR__ . '/navbar.php'; ?>

      <!-- CENTER-RIGHT: Search Input with Live Suggestions -->
      <div class="header-search">
        <form action="<?= BASE_URL ?>search.php" method="GET" class="search-form" id="searchForm" role="search">
          <div class="search-input-wrapper">
            <input 
              type="search" 
              name="q" 
              id="globalSearchInput" 
              class="search-input" 
              placeholder="Search designer frames, Ray-Ban, ZEISS, SKU..." 
              autocomplete="off"
              value="<?= isset($_GET['q']) ? e($_GET['q']) : '' ?>"
              aria-label="Search catalog">
            <button type="submit" class="search-icon-btn" aria-label="Submit Search">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </button>
          </div>
          <!-- Live Autocomplete Container -->
          <div class="search-results-dropdown" id="searchResultsDropdown"></div>
        </form>
      </div>

      <!-- RIGHT: Wishlist, Shopping Bag, Account -->
      <div class="header-actions">
        <!-- Wishlist -->
        <a href="<?= BASE_URL ?>wishlist.php" class="action-icon-link" aria-label="Wishlist" title="View Wishlist">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
          <span class="badge-count wishlist-counter" id="wishlistCounter"><?= $wishlistCount ?></span>
        </a>

        <!-- Shopping Cart / Bag -->
        <a href="<?= BASE_URL ?>cart.php" class="action-icon-link" aria-label="Shopping Bag" title="View Shopping Bag">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
          <span class="badge-count cart-counter" id="cartCounter"><?= $cartCount ?></span>
        </a>

        <!-- Account / Profile -->
        <div class="account-menu-wrapper">
          <a href="<?= $currentUser ? BASE_URL . 'profile.php' : BASE_URL . 'login.php' ?>" class="action-icon-link" aria-label="<?= $currentUser ? 'My account' : 'Sign in' ?>" title="<?= $currentUser ? 'My account' : 'Sign in' ?>">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </a>
          <div class="account-dropdown">
            <?php if ($currentUser): ?>
              <div class="account-dropdown-header">
                <strong>Hello, <?= e($currentUser['first_name']) ?></strong>
                <div style="font-size:0.75rem; color:#7A726D;"><?= e($currentUser['email']) ?></div>
              </div>
              <a href="<?= BASE_URL ?>profile.php">My Profile</a>
              <a href="<?= BASE_URL ?>orders.php">Order History</a>
              <a href="<?= BASE_URL ?>appointment.php">My Appointments</a>
              <a href="<?= BASE_URL ?>logout.php" style="color:var(--color-danger);">Sign Out</a>
            <?php else: ?>
              <div class="account-dropdown-header">
                <strong>Welcome to Rangparia</strong>
                <div style="font-size:0.75rem; color:#7A726D;">Sign in to access your bespoke orders</div>
              </div>
              <a href="<?= BASE_URL ?>login.php">Customer Sign In</a>
              <a href="<?= BASE_URL ?>register.php">Create Account</a>
            <?php endif; ?>
          </div>
        </div>

        <!-- Mobile Menu Toggle Button -->
        <button class="mobile-menu-toggle" id="mobileMenuToggle" aria-label="Toggle navigation menu">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>

      </div>

    </div>
  </header>

  <!-- Flash Messages Notifications -->
  <div class="toast-container" id="toastContainer">
    <?php foreach (getFlashes() as $flash): ?>
      <div class="toast toast-<?= e($flash['type']) ?>" role="alert">
        <span><?= e($flash['message']) ?></span>
      </div>
    <?php endforeach; ?>
  </div>

  <main id="mainContent">
