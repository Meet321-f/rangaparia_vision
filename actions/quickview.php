<?php
/**
 * Rangparia Vision - Quick View Product Modal Partial
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';

$productId = (int)($_GET['id'] ?? 0);
$db = getDB();
if (!$db || $productId <= 0) {
    echo '<p>Product not found.</p>';
    exit;
}

$stmt = $db->prepare("
    SELECT p.*, b.name as brand_name 
    FROM products p 
    LEFT JOIN brands b ON p.brand_id = b.id 
    WHERE p.id = ? AND p.is_active = 1
");
$stmt->execute([$productId]);
$p = $stmt->fetch();

if (!$p) {
    echo '<p>Product unavailable.</p>';
    exit;
}

$price = (float)$p['price'];
$discPrice = !empty($p['discount_price']) ? (float)$p['discount_price'] : null;
$img = !empty($p['primary_image']) ? productImageUrl($p['primary_image']) : BASE_URL . 'assets/images/placeholders/frame_placeholder.svg';
?>
<div style="display:grid; grid-template-columns: 1fr 1.2fr; gap: 2rem; align-items: center;">
  <div style="background:var(--color-ivory-light); padding:1rem; border-radius:var(--radius-sm); text-align:center;">
    <img src="<?= e($img) ?>" alt="<?= e($p['name']) ?>" style="max-height: 280px; margin: 0 auto; object-fit: contain;">
  </div>
  <div>
    <span class="section-tag"><?= e($p['brand_name'] ?? 'Rangparia Atelier') ?></span>
    <h2 style="font-size: 1.8rem; margin: 0.3rem 0;"><?= e($p['name']) ?></h2>
    <div style="font-size: 0.8rem; color:#7D7570; margin-bottom: 1rem;">
      SKU: <?= e($p['sku']) ?> • <?= e($p['gender']) ?> • <?= e($p['product_type']) ?>
    </div>
    <div style="display:flex; align-items:baseline; gap:0.8rem; margin-bottom:1rem;">
      <?php if ($discPrice && $discPrice < $price): ?>
        <span style="font-size:1.4rem; font-weight:700; color:var(--color-burgundy);"><?= formatPrice($discPrice) ?></span>
        <span style="font-size:1rem; color:#9A928D; text-decoration:line-through;"><?= formatPrice($price) ?></span>
      <?php else: ?>
        <span style="font-size:1.4rem; font-weight:700; color:var(--color-burgundy);"><?= formatPrice($price) ?></span>
      <?php endif; ?>
    </div>
    <p style="font-size:0.88rem; color:var(--color-charcoal-light); margin-bottom:1.5rem; line-height:1.6;">
      <?= e($p['short_description'] ?? 'Artisan optical frame crafted with high-density Italian acetate and calibrated weight distribution.') ?>
    </p>

    <div style="display:flex; gap:1rem; align-items:center;">
      <button type="button" class="btn btn-primary-luxe btn-add-cart" data-product-id="<?= (int)$p['id'] ?>">
        Add to Shopping Bag
      </button>
      <a href="<?= BASE_URL ?>product.php?id=<?= (int)$p['id'] ?>&slug=<?= urlencode($p['slug']) ?>" class="btn btn-outline-luxe">
        Full Details &rarr;
      </a>
    </div>
  </div>
</div>
