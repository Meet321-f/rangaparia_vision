<?php
/**
 * Rangparia Vision - Amazon-Style Luxury Product Detail Page
 * Burgundy Luxe Design System • Bilimora, Gujarat
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$productId = (int)($_GET['id'] ?? 0);
$db = getDB();

if (!$db || $productId <= 0) {
    header('Location: ' . BASE_URL . 'shop.php');
    exit;
}

try {
    // 1. Fetch Complete Product Details
    $stmt = $db->prepare("
        SELECT p.*, b.name as brand_name, b.slug as brand_slug, b.description as brand_desc, b.logo as brand_logo,
               c.name as category_name, c.slug as category_slug
        FROM products p
        LEFT JOIN brands b ON p.brand_id = b.id
        LEFT JOIN categories c ON p.category_id = c.id
        WHERE p.id = ? AND p.is_active = 1
    ");
    $stmt->execute([$productId]);
    $product = $stmt->fetch();

    if (!$product) {
        header('Location: ' . BASE_URL . 'shop.php');
        exit;
    }

    // 2. Fetch Gallery Images (Ordered)
    $imgStmt = $db->prepare("SELECT image_path, alt_text FROM product_images WHERE product_id = ? ORDER BY display_order ASC, id ASC");
    $imgStmt->execute([$productId]);
    $dbGalleryRows = $imgStmt->fetchAll(PDO::FETCH_ASSOC);

    // 3. Assemble and Deduplicate Image Views (Main + up to 6 views)
    $allImages = [];
    $seenUrls = [];

    // Helper to add unique image
    $addImage = function(?string $path, string $alt = 'Eyewear View', string $label = '') use (&$allImages, &$seenUrls, $product) {
        if (empty($path)) return;
        $url = productImageUrl($path);
        if (!in_array($url, $seenUrls, true)) {
            $seenUrls[] = $url;
            $allImages[] = [
                'url'   => $url,
                'alt'   => $alt ?: ($product['name'] . ' - ' . $label),
                'label' => $label
            ];
        }
    };

    // Primary image
    $addImage($product['primary_image'] ?? null, $product['name'] . ' Front View', 'Front');

    // Hover image
    if (!empty($product['hover_image'])) {
        $addImage($product['hover_image'], $product['name'] . ' Angle View', 'Angle');
    }

    // Gallery images from database
    foreach ($dbGalleryRows as $idx => $row) {
        $label = !empty($row['alt_text']) ? $row['alt_text'] : ('View ' . ($idx + 1));
        $alt = $product['name'] . ' ' . $label;
        $addImage($row['image_path'], $alt, $label);
        if (count($allImages) >= 7) break; // Main + up to 6 additional views
    }

    // Fallback placeholder if no images exist
    if (empty($allImages)) {
        $allImages[] = [
            'url'   => BASE_URL . 'assets/images/placeholders/frame_placeholder.svg',
            'alt'   => $product['name'],
            'label' => 'Standard'
        ];
    }

    // 4. Check Wishlist Status for Active User or Session
    $inWishlist = false;
    $wSessionId = session_id();
    $wUserId = $_SESSION['user_id'] ?? null;
    if ($wUserId) {
        $wStmt = $db->prepare("SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ? LIMIT 1");
        $wStmt->execute([$wUserId, $productId]);
    } else {
        $wStmt = $db->prepare("SELECT id FROM wishlist_items WHERE session_id = ? AND product_id = ? LIMIT 1");
        $wStmt->execute([$wSessionId, $productId]);
    }
    $inWishlist = (bool)$wStmt->fetch();

    // 5. Update Recently Viewed in Session
    if (!isset($_SESSION['recently_viewed']) || !is_array($_SESSION['recently_viewed'])) {
        $_SESSION['recently_viewed'] = [];
    }
    $_SESSION['recently_viewed'] = array_values(array_diff($_SESSION['recently_viewed'], [$productId]));
    array_unshift($_SESSION['recently_viewed'], $productId);
    $_SESSION['recently_viewed'] = array_slice($_SESSION['recently_viewed'], 0, 10);

    // 6. Fetch Recently Viewed Products from Database (excluding current)
    $recentIds = array_values(array_diff($_SESSION['recently_viewed'], [$productId]));
    $recentlyViewedProducts = [];
    if (!empty($recentIds)) {
        $recentIdsSlice = array_slice($recentIds, 0, 4);
        $placeholders = implode(',', array_fill(0, count($recentIdsSlice), '?'));
        $recentStmt = $db->prepare("
            SELECT p.*, b.name as brand_name 
            FROM products p
            LEFT JOIN brands b ON p.brand_id = b.id
            WHERE p.is_active = 1 AND p.id IN ($placeholders)
        ");
        $recentStmt->execute($recentIdsSlice);
        $fetched = $recentStmt->fetchAll();
        $recentMap = [];
        foreach ($fetched as $item) {
            $recentMap[$item['id']] = $item;
        }
        foreach ($recentIdsSlice as $rid) {
            if (isset($recentMap[$rid])) {
                $recentlyViewedProducts[] = $recentMap[$rid];
            }
        }
    }

    // 7. Fetch Related Products (same brand or same product type)
    $relStmt = $db->prepare("
        SELECT p.*, b.name as brand_name 
        FROM products p
        LEFT JOIN brands b ON p.brand_id = b.id
        WHERE p.is_active = 1 AND p.id != ? AND (p.brand_id = ? OR p.product_type = ?)
        ORDER BY p.id DESC LIMIT 4
    ");
    $relStmt->execute([$productId, $product['brand_id'], $product['product_type']]);
    $relatedProducts = $relStmt->fetchAll();

} catch (PDOException $e) {
    header('Location: ' . BASE_URL . 'shop.php');
    exit;
}

// Pricing and Inventory Calculations
$price = (float)$product['price'];
$discPrice = !empty($product['discount_price']) ? (float)$product['discount_price'] : null;
$hasDiscount = ($discPrice && $discPrice < $price);
$sellingPrice = $hasDiscount ? $discPrice : $price;
$discountPercent = $hasDiscount ? round((($price - $discPrice) / $price) * 100) : 0;
$stockQuantity = (int)$product['stock_quantity'];

// Free Shipping Threshold (from site_settings)
$freeShippingThreshold = (float)getSiteSetting('free_shipping_threshold', '1999');
$isFreeShipping = ($sellingPrice >= $freeShippingThreshold);

// Page SEO Metadata
$pageTitle = !empty($product['seo_title']) ? $product['seo_title'] : $product['name'] . ' — ' . ($product['brand_name'] ?? 'Rangparia Vision');
$metaDescription = !empty($product['meta_description'])
    ? $product['meta_description']
    : substr(strip_tags($product['description'] ?? $product['short_description'] ?? ''), 0, 155);

require_once __DIR__ . '/includes/header.php';
?>

<!-- Dedicated Amazon-Style Product Detail CSS -->
<link rel="stylesheet" href="<?= BASE_URL ?>assets/css/product-detail.css?v=2.0">

<!-- Breadcrumb Navigation Bar -->
<nav class="pdp-breadcrumb-bar" aria-label="Breadcrumb">
  <div class="container">
    <div class="pdp-breadcrumbs">
      <a href="<?= BASE_URL ?>">Home</a>
      <span class="sep">&gt;</span>
      <a href="<?= BASE_URL ?>shop.php">Eyewear</a>
      <span class="sep">&gt;</span>
      <a href="<?= BASE_URL ?>shop.php?type=<?= urlencode($product['product_type']) ?>"><?= e($product['product_type']) ?></a>
      <?php if (!empty($product['brand_name'])): ?>
        <span class="sep">&gt;</span>
        <a href="<?= BASE_URL ?>shop.php?brand=<?= urlencode($product['brand_slug'] ?? '') ?>"><?= e($product['brand_name']) ?></a>
      <?php endif; ?>
      <span class="sep">&gt;</span>
      <span class="current" aria-current="page"><?= e($product['name']) ?></span>
    </div>
  </div>
</nav>

<!-- Main Amazon-Style 3-Column Experience -->
<section class="pdp-main-section">
  <div class="container">
    <div class="pdp-grid-layout">

      <!-- ========================================================
           COLUMN 1: IMAGE GALLERY (Vertical Thumbnails + Main View)
           ======================================================== -->
      <div class="pdp-gallery-col">
        <div class="pdp-gallery-wrap">
          
          <!-- Vertical Thumbnail Strip (Amazon Style) -->
          <?php if (count($allImages) > 1): ?>
            <div class="pdp-thumb-strip" role="tablist" aria-label="Product Image Thumbnails">
              <?php foreach ($allImages as $idx => $img): ?>
                <button 
                  type="button" 
                  class="pdp-thumb-item <?= $idx === 0 ? 'is-active' : '' ?>" 
                  role="tab" 
                  aria-selected="<?= $idx === 0 ? 'true' : 'false' ?>"
                  aria-label="<?= e($img['alt']) ?>"
                  data-index="<?= $idx ?>"
                  data-full-src="<?= e($img['url']) ?>"
                  data-alt-text="<?= e($img['alt']) ?>">
                  <img src="<?= e($img['url']) ?>" alt="<?= e($img['alt']) ?>" loading="lazy">
                  <?php if (!empty($img['label'])): ?>
                    <span class="pdp-thumb-badge"><?= e($img['label']) ?></span>
                  <?php endif; ?>
                </button>
              <?php endforeach; ?>
            </div>
          <?php endif; ?>

          <!-- Main Product Image Viewport -->
          <div class="pdp-main-viewport" id="pdpMainViewport" title="Hover to zoom, click to view fullscreen">
            <img 
              id="pdpMainImg" 
              src="<?= e($allImages[0]['url']) ?>" 
              alt="<?= e($allImages[0]['alt']) ?>" 
              class="pdp-main-img" 
              loading="eager"
              onerror="this.onerror=null; this.src='<?= BASE_URL ?>assets/images/placeholders/frame_placeholder.svg';">
            
            <div class="pdp-zoom-hint">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>
              <span>Roll over image to zoom</span>
            </div>

            <button type="button" class="pdp-expand-btn" id="pdpExpandBtn" aria-label="Open Fullscreen Lightbox" title="View Fullscreen">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
            </button>
          </div>

        </div>
      </div>

      <!-- ========================================================
           COLUMN 2: PRODUCT INFORMATION (Amazon Center Experience)
           ======================================================== -->
      <div class="pdp-info-col">
        
        <!-- Brand Link & Atelier Badge -->
        <div class="pdp-brand-header">
          <?php if (!empty($product['brand_name'])): ?>
            <a href="<?= BASE_URL ?>shop.php?brand=<?= urlencode($product['brand_slug'] ?? '') ?>" class="pdp-brand-link">
              Visit the <?= e($product['brand_name']) ?> Store
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </a>
          <?php else: ?>
            <span class="pdp-brand-link">Rangparia Vision Atelier</span>
          <?php endif; ?>
          <span class="pdp-atelier-badge">100% Genuine</span>
        </div>

        <!-- Full Product Name -->
        <h1 class="pdp-title"><?= e($product['name']) ?></h1>

        <!-- Customer Rating / Review Line (Honest Real State) -->
        <div class="pdp-review-summary">
          <div class="pdp-stars" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
          </div>
          <span>No ratings yet</span>
          <span>•</span>
          <a href="#customer-reviews" class="pdp-review-link">Be the first to review this frame</a>
        </div>

        <!-- Eyewear Metadata Chips -->
        <div class="pdp-sku-meta">
          <span class="chip">SKU: <strong><?= e($product['sku']) ?></strong></span>
          <?php if (!empty($product['model_number'])): ?>
            <span class="chip">Model: <strong><?= e($product['model_number']) ?></strong></span>
          <?php endif; ?>
          <span class="chip">Gender: <strong><?= e($product['gender']) ?></strong></span>
          <span class="chip">Category: <strong><?= e($product['product_type']) ?></strong></span>
        </div>

        <!-- Center Price Block -->
        <div class="pdp-price-wrap">
          <div class="pdp-price-primary">
            <span class="pdp-selling-price"><?= formatPrice($sellingPrice) ?></span>
            <?php if ($hasDiscount): ?>
              <span class="pdp-mrp-price">M.R.P.: <?= formatPrice($price) ?></span>
              <span class="pdp-discount-pill"><?= $discountPercent ?>% OFF</span>
            <?php endif; ?>
          </div>
          <div class="pdp-tax-note">Inclusive of all taxes. Free insured dispatch on orders above <?= formatPrice($freeShippingThreshold) ?>.</div>
        </div>

        <!-- Amazon-Style Key Specifications Summary -->
        <div class="pdp-specs-summary">
          <div class="pdp-specs-summary-header">Frame & Silhouette Overview</div>
          <div class="pdp-specs-grid">
            <div class="pdp-spec-cell">
              <span class="pdp-spec-label">Brand</span>
              <span class="pdp-spec-value"><?= e($product['brand_name'] ?? 'Rangparia Atelier') ?></span>
            </div>
            <div class="pdp-spec-cell">
              <span class="pdp-spec-label">Frame Shape</span>
              <span class="pdp-spec-value"><?= e($product['frame_shape'] ?: 'Classic Silhouette') ?></span>
            </div>
            <div class="pdp-spec-cell">
              <span class="pdp-spec-label">Frame Material</span>
              <span class="pdp-spec-value"><?= e($product['frame_material'] ?: 'High-Grade Acetate') ?></span>
            </div>
            <div class="pdp-spec-cell">
              <span class="pdp-spec-label">Frame Colour</span>
              <span class="pdp-spec-value"><?= e($product['frame_color'] ?: 'Atelier Finish') ?></span>
            </div>
            <div class="pdp-spec-cell">
              <span class="pdp-spec-label">Lens Type</span>
              <span class="pdp-spec-value"><?= e($product['lens_type'] ?: 'Standard Optical Demo') ?></span>
            </div>
            <div class="pdp-spec-cell">
              <span class="pdp-spec-label">Calibrated Size</span>
              <span class="pdp-spec-value"><?= e($product['size'] ?: 'Standard Fit') ?></span>
            </div>
            <?php if (!empty($product['product_weight']) && (float)$product['product_weight'] > 0): ?>
              <div class="pdp-spec-cell">
                <span class="pdp-spec-label">Frame Weight</span>
                <span class="pdp-spec-value"><?= (float)$product['product_weight'] ?> grams</span>
              </div>
            <?php endif; ?>
            <div class="pdp-spec-cell">
              <span class="pdp-spec-label">Target Fit</span>
              <span class="pdp-spec-value"><?= e($product['gender']) ?> • Ergonomic Bridge</span>
            </div>
          </div>
        </div>

        <!-- About this item Highlights -->
        <div class="pdp-about-highlights">
          <h3>About This Eyewear</h3>
          <ul class="pdp-highlights-list">
            <li><strong>Authentic Craftsmanship:</strong> 100% genuine designer optical frame with certified serial identification and manufacturer warranty.</li>
            <li><strong>Ergonomic Balance:</strong> Precision-engineered nose bridge and temples sculpted for pressure-free, day-long optical comfort.</li>
            <li><strong>Premium Finish:</strong> Hand-finished acetate and metal hardware engineered to retain temple tension and luster through years of daily wear.</li>
            <?php if (!empty($product['short_description'])): ?>
              <li><strong>Curator Note:</strong> <?= e($product['short_description']) ?></li>
            <?php endif; ?>
          </ul>
        </div>

        <!-- Custom Prescription Lens Consultation Card -->
        <div class="pdp-rx-banner">
          <div class="pdp-rx-banner-content">
            <h4>Require Custom Prescription Lenses?</h4>
            <p>Our Bilimora optometrists custom-fit this frame with ZEISS, Essilor Crizal, or HOYA anti-reflective, blue-protect, or progressive lenses.</p>
          </div>
          <a href="<?= BASE_URL ?>appointment.php" class="btn btn-outline-luxe btn-sm" style="white-space: nowrap;">Book Eye Exam</a>
        </div>

      </div>

      <!-- ========================================================
           COLUMN 3: PURCHASE BOX (Amazon Sticky Buy-Box)
           ======================================================== -->
      <div class="pdp-buy-col">
        <div class="pdp-buy-box" id="pdpBuyBox">
          
          <!-- Buy Box Price Summary -->
          <div class="pdp-buy-box-price">
            <div class="pdp-buy-box-selling"><?= formatPrice($sellingPrice) ?></div>
            <?php if ($hasDiscount): ?>
              <div style="font-size: 0.85rem; color: #8C8480; text-decoration: line-through;">M.R.P.: <?= formatPrice($price) ?></div>
            <?php endif; ?>
            <div class="pdp-buy-box-delivery-flag">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
              <span><?= $isFreeShipping ? '<strong>FREE Delivery</strong> on this order.' : 'Insured delivery from Bilimora atelier.' ?></span>
            </div>
          </div>

          <!-- Real Stock Availability -->
          <div class="pdp-stock-status">
            <?php if ($stockQuantity > 5): ?>
              <div class="pdp-stock-pill in-stock">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
                <span>In Stock</span>
              </div>
              <div class="pdp-stock-subtext">Available at Bilimora Atelier & ready for immediate dispatch.</div>
            <?php elseif ($stockQuantity > 0): ?>
              <div class="pdp-stock-pill low-stock">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                <span>Only <?= $stockQuantity ?> left in stock - order soon.</span>
              </div>
              <div class="pdp-stock-subtext">Limited pieces in atelier vault.</div>
            <?php else: ?>
              <div class="pdp-stock-pill out-stock">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
                <span>Temporarily Out of Stock</span>
              </div>
              <div class="pdp-stock-subtext">Contact our Bilimora store for restock reservations or custom inquiries.</div>
            <?php endif; ?>
          </div>

          <!-- Quantity Stepper Selector -->
          <?php if ($stockQuantity > 0): ?>
            <div class="pdp-qty-group">
              <label for="productQuantity">Quantity:</label>
              <div class="pdp-qty-stepper">
                <button type="button" class="pdp-qty-btn" id="qtyMinusBtn" aria-label="Decrease quantity" disabled>-</button>
                <input 
                  type="number" 
                  id="productQuantity" 
                  name="quantity" 
                  value="1" 
                  min="1" 
                  max="<?= $stockQuantity ?>" 
                  class="pdp-qty-input" 
                  readonly 
                  aria-label="Quantity">
                <button type="button" class="pdp-qty-btn" id="qtyPlusBtn" aria-label="Increase quantity" <?= $stockQuantity <= 1 ? 'disabled' : '' ?>>+</button>
              </div>
            </div>
          <?php endif; ?>

          <!-- Purchase Action Buttons -->
          <div class="pdp-actions-stack">
            <!-- Add to Cart Button -->
            <button 
              type="button" 
              class="btn btn-primary-luxe pdp-btn-add btn-add-cart" 
              data-product-id="<?= (int)$product['id'] ?>"
              <?= $stockQuantity <= 0 ? 'disabled' : '' ?>>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
              <span><?= $stockQuantity > 0 ? 'Add to Shopping Bag' : 'Out of Stock' ?></span>
            </button>

            <!-- Buy Now Button -->
            <button 
              type="button" 
              class="pdp-btn-buy btn-buy-now" 
              data-product-id="<?= (int)$product['id'] ?>"
              <?= $stockQuantity <= 0 ? 'disabled' : '' ?>>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
              <span>Buy Now</span>
            </button>

            <!-- Save to Wishlist Button -->
            <button 
              type="button" 
              class="pdp-btn-wish btn-wishlist-toggle <?= $inWishlist ? 'active' : '' ?>" 
              data-product-id="<?= (int)$product['id'] ?>" 
              aria-pressed="<?= $inWishlist ? 'true' : 'false' ?>">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="<?= $inWishlist ? 'var(--color-danger)' : 'none' ?>" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
              <span><?= $inWishlist ? 'Saved in Wishlist' : 'Add to Wishlist' ?></span>
            </button>
          </div>

          <!-- Interactive Delivery / Pincode Estimator -->
          <div class="pdp-pincode-checker">
            <span class="pdp-pincode-label">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              Check Delivery & Atelier Service:
            </span>
            <div class="pdp-pincode-form">
              <input 
                type="text" 
                id="pdpPincodeInput" 
                class="pdp-pincode-input" 
                placeholder="Enter 6-digit PIN" 
                maxlength="6" 
                inputmode="numeric">
              <button type="button" id="pdpPincodeBtn" class="pdp-pincode-btn">Check</button>
            </div>
            <div id="pdpPincodeResult" class="pdp-pincode-result" role="status" aria-live="polite"></div>
          </div>

          <!-- Trust & Authenticity Badges -->
          <div class="pdp-assurance-list">
            <div class="pdp-assurance-item">
              <div class="pdp-assurance-icon">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </div>
              <span>Secure transaction via 256-bit encryption</span>
            </div>
            <div class="pdp-assurance-item">
              <div class="pdp-assurance-icon">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              </div>
              <span>100% Genuine Designer Eyewear Guarantee</span>
            </div>
            <div class="pdp-assurance-item">
              <div class="pdp-assurance-icon">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"></polyline><polyline points="23 20 23 14 17 14"></polyline><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"></path></svg>
              </div>
              <span>7-Day Return / Exchange Policy</span>
            </div>
            <div class="pdp-assurance-item">
              <div class="pdp-assurance-icon">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
              </div>
              <span>Free lifetime fitting adjustment at Bilimora store</span>
            </div>
          </div>

        </div>
      </div>

    </div>
  </div>
</section>

<!-- ========================================================
     BELOW-THE-FOLD DETAILED CONTENT SECTIONS
     ======================================================== -->
<section class="pdp-details-section">
  <div class="container">

    <!-- 1. Full Description / About This Product -->
    <div class="pdp-section-card">
      <div class="pdp-section-header">
        <h2>About This Eyewear</h2>
        <span class="pdp-section-tag">Designer Heritage</span>
      </div>
      <div class="pdp-full-description">
        <?php if (!empty($product['description'])): ?>
          <?php foreach (explode("\n", trim($product['description'])) as $para): ?>
            <?php if (trim($para)): ?>
              <p><?= nl2br(e(trim($para))) ?></p>
            <?php endif; ?>
          <?php endforeach; ?>
        <?php elseif (!empty($product['short_description'])): ?>
          <p><?= e($product['short_description']) ?></p>
        <?php else: ?>
          <p>Exclusively presented by Rangparia Vision, this design combines timeless optical aesthetics with meticulous precision craftsmanship, engineered for sublime comfort and distinguished style.</p>
        <?php endif; ?>
      </div>
    </div>

    <!-- 2. Product Technical Specifications Table -->
    <div class="pdp-section-card">
      <div class="pdp-section-header">
        <h2>Product Technical Specifications</h2>
        <span class="pdp-section-tag">Optical Geometry</span>
      </div>
      <table class="pdp-specs-table" aria-label="Technical Specifications">
        <tbody>
          <tr>
            <th>Brand & Designer</th>
            <td><?= e($product['brand_name'] ?? 'Rangparia Vision Atelier') ?></td>
          </tr>
          <?php if (!empty($product['model_number'])): ?>
            <tr>
              <th>Model Number</th>
              <td><?= e($product['model_number']) ?></td>
            </tr>
          <?php endif; ?>
          <tr>
            <th>Stock Keeping Unit (SKU)</th>
            <td><?= e($product['sku']) ?></td>
          </tr>
          <tr>
            <th>Eyewear Category</th>
            <td><?= e($product['product_type']) ?></td>
          </tr>
          <tr>
            <th>Target Gender</th>
            <td><?= e($product['gender']) ?></td>
          </tr>
          <tr>
            <th>Frame Silhouette / Shape</th>
            <td><?= e($product['frame_shape'] ?: 'Classic Silhouette') ?></td>
          </tr>
          <tr>
            <th>Frame Material Composition</th>
            <td><?= e($product['frame_material'] ?: 'High-Grade Acetate / Monel Alloy') ?></td>
          </tr>
          <tr>
            <th>Frame Color / Finish</th>
            <td><?= e($product['frame_color'] ?: 'Atelier Finish') ?></td>
          </tr>
          <tr>
            <th>Lens Specification</th>
            <td><?= e($product['lens_type'] ?: 'Clear Demo Lenses (Prescription Ready)') ?></td>
          </tr>
          <tr>
            <th>Calibrated Size & Bridge Fit</th>
            <td><?= e($product['size'] ?: 'Standard Ergonomic Fit') ?></td>
          </tr>
          <?php if (!empty($product['product_weight']) && (float)$product['product_weight'] > 0): ?>
            <tr>
              <th>Total Net Weight</th>
              <td><?= (float)$product['product_weight'] ?> grams</td>
            </tr>
          <?php endif; ?>
          <tr>
            <th>Origin & Atelier Inspection</th>
            <td>Rangparia Opticals, Station Road, Bilimora, Gujarat — Certified Genuine</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 3. Customer Reviews Section (Honest Real Empty State) -->
    <div class="pdp-section-card" id="customer-reviews">
      <div class="pdp-section-header">
        <h2>Customer Reviews & Feedback</h2>
        <span class="pdp-section-tag">Verified Authenticity</span>
      </div>

      <div class="pdp-reviews-empty">
        <div class="pdp-reviews-empty-icon">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
        </div>
        <h3>No Customer Reviews Yet</h3>
        <p>There are no customer ratings or reviews for this frame model yet. Have you tried on or acquired this eyewear? We invite your genuine impressions.</p>
        <a href="<?= BASE_URL ?>contact.php?subject=Feedback+for+<?= urlencode($product['name']) ?>" class="btn btn-outline-luxe btn-sm">Share Atelier Feedback</a>
      </div>
    </div>

  </div>
</section>

<!-- ========================================================
     RELATED PRODUCTS (From MySQL Database)
     ======================================================== -->
<?php if (!empty($relatedProducts)): ?>
  <section class="pdp-recommendations-section">
    <div class="container">
      <div class="section-header" style="text-align: center; margin-bottom: 3rem;">
        <span class="section-tag dark">HARMONIOUS SELECTIONS</span>
        <h2 style="font-family: var(--font-serif); font-size: 2.2rem; color: var(--color-burgundy); margin-top: 0.5rem;">Similar Frames You May Admire</h2>
      </div>
      <div class="product-grid">
        <?php foreach ($relatedProducts as $relProduct): ?>
          <?= renderProductCard($relProduct) ?>
        <?php endforeach; ?>
      </div>
    </div>
  </section>
<?php endif; ?>

<!-- ========================================================
     RECENTLY VIEWED PRODUCTS (Session + MySQL)
     ======================================================== -->
<?php if (!empty($recentlyViewedProducts)): ?>
  <section class="pdp-recommendations-section" style="border-top: 1px solid var(--color-border); background: var(--color-ivory-light);">
    <div class="container">
      <div class="section-header" style="text-align: center; margin-bottom: 3rem;">
        <span class="section-tag dark">YOUR ATELIER JOURNEY</span>
        <h2 style="font-family: var(--font-serif); font-size: 2.2rem; color: var(--color-burgundy); margin-top: 0.5rem;">Recently Viewed Eyewear</h2>
      </div>
      <div class="product-grid">
        <?php foreach ($recentlyViewedProducts as $recentProduct): ?>
          <?= renderProductCard($recentProduct) ?>
        <?php endforeach; ?>
      </div>
    </div>
  </section>
<?php endif; ?>

<!-- ========================================================
     CLICK-TO-ENLARGE LIGHTBOX MODAL
     ======================================================== -->
<div class="pdp-lightbox" id="pdpLightbox" role="dialog" aria-modal="true" aria-label="Fullscreen Eyewear Gallery">
  <div class="pdp-lightbox-inner">
    <button type="button" class="pdp-lightbox-close" id="pdpLightboxClose" aria-label="Close Lightbox">&times;</button>
    <button type="button" class="pdp-lightbox-nav pdp-lightbox-prev" id="pdpLightboxPrev" aria-label="Previous Image">&#10094;</button>
    <img id="pdpLightboxImg" src="" alt="Fullscreen View" class="pdp-lightbox-img">
    <button type="button" class="pdp-lightbox-nav pdp-lightbox-next" id="pdpLightboxNext" aria-label="Next Image">&#10095;</button>
    <div class="pdp-lightbox-caption" id="pdpLightboxCaption"></div>
  </div>
</div>

<!-- ========================================================
     MOBILE COMPACT STICKY BOTTOM BAR (Auto-reveals on scroll)
     ======================================================== -->
<div class="pdp-mobile-bar" id="pdpMobileBar" aria-hidden="true">
  <div class="pdp-mobile-bar-thumb">
    <img src="<?= e($allImages[0]['url']) ?>" alt="<?= e($product['name']) ?>" loading="lazy">
  </div>
  <div class="pdp-mobile-bar-info">
    <div class="pdp-mobile-bar-title"><?= e($product['name']) ?></div>
    <div class="pdp-mobile-bar-price"><?= formatPrice($sellingPrice) ?></div>
  </div>
  <button 
    type="button" 
    class="btn btn-primary-luxe pdp-mobile-bar-btn btn-add-cart" 
    data-product-id="<?= (int)$product['id'] ?>"
    <?= $stockQuantity <= 0 ? 'disabled' : '' ?>>
    <?= $stockQuantity > 0 ? 'Add to Bag' : 'Out of Stock' ?>
  </button>
</div>

<!-- Dedicated Product Detail JavaScript -->
<script src="<?= BASE_URL ?>assets/js/product-detail.js?v=2.0"></script>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
