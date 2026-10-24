<?php
/**
 * Rangparia Vision - Wishlist / Saved Frames
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pageTitle = 'Saved Frames & Wishlist';
$metaDescription = 'Review and manage your curated favorite frames at Rangparia Vision.';

$db = getDB();
$wishlistItems = [];

$sessionId = session_id();
$userId = $_SESSION['user_id'] ?? null;

if ($db) {
    try {
        if ($userId) {
            $stmt = $db->prepare("
                SELECT w.id as wishlist_id, p.*, b.name as brand_name
                FROM wishlist_items w
                JOIN products p ON w.product_id = p.id
                LEFT JOIN brands b ON p.brand_id = b.id
                WHERE w.user_id = ? AND p.is_active = 1
                ORDER BY w.id DESC
            ");
            $stmt->execute([$userId]);
        } else {
            $stmt = $db->prepare("
                SELECT w.id as wishlist_id, p.*, b.name as brand_name
                FROM wishlist_items w
                JOIN products p ON w.product_id = p.id
                LEFT JOIN brands b ON p.brand_id = b.id
                WHERE w.session_id = ? AND p.is_active = 1
                ORDER BY w.id DESC
            ");
            $stmt->execute([$sessionId]);
        }
        $wishlistItems = $stmt->fetchAll();
    } catch (PDOException $e) {
        $wishlistItems = [];
    }
}

require_once __DIR__ . '/includes/header.php';
?>

<div style="background-color: var(--color-white); border-bottom: 1px solid var(--color-border); padding: 2.5rem 0;">
  <div class="container">
    <span class="section-tag dark">PERSONAL ATELIER VAULT</span>
    <h1 style="font-size: 2.4rem; margin: 0.3rem 0;">Saved Frames</h1>
  </div>
</div>

<div class="container" style="padding: 4rem 1.5rem;">
  <?php if (!empty($wishlistItems)): ?>
    <div class="product-grid">
      <?php foreach ($wishlistItems as $product): ?>
        <?= renderProductCard($product) ?>
      <?php endforeach; ?>
    </div>
  <?php else: ?>
    <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 5rem 2rem; text-align: center; max-width: 600px; margin: 0 auto;">
      <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="var(--color-champagne)" stroke-width="1.5" style="margin: 0 auto 1.5rem auto;"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
      <h2 style="font-size: 1.8rem; margin-bottom: 0.5rem;">Your Wishlist is Empty</h2>
      <p style="color: #7D7570; font-size: 0.92rem; margin-bottom: 2rem;">
        Click the heart icon on any frame in our catalog to save your favorite silhouettes for later.
      </p>
      <a href="<?= BASE_URL ?>shop.php" class="btn btn-primary-luxe">Explore Optical Catalog</a>
    </div>
  <?php endif; ?>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
