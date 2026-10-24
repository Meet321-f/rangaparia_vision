<?php
/**
 * Rangparia Vision - Database-Backed Search Results
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$query = trim($_GET['q'] ?? '');
$pageTitle = 'Search Results for "' . e($query) . '"';
$metaDescription = 'Search results for eyewear and optical products at Rangparia Vision.';

$db = getDB();
$results = [];

if ($db && !empty($query)) {
    try {
        $term = '%' . $query . '%';
        $stmt = $db->prepare("
            SELECT p.*, b.name as brand_name, c.name as category_name
            FROM products p
            LEFT JOIN brands b ON p.brand_id = b.id
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = 1
              AND (p.name LIKE ? OR p.sku LIKE ? OR b.name LIKE ? OR c.name LIKE ? OR p.description LIKE ?)
            ORDER BY p.is_featured DESC, p.id DESC
        ");
        $stmt->execute([$term, $term, $term, $term, $term]);
        $results = $stmt->fetchAll();
    } catch (PDOException $e) {
        $results = [];
    }
}

require_once __DIR__ . '/includes/header.php';
?>

<div style="background-color: var(--color-white); border-bottom: 1px solid var(--color-border); padding: 2.5rem 0;">
  <div class="container">
    <span class="section-tag dark">DATABASE SEARCH</span>
    <h1 style="font-size: 2.2rem; margin: 0.3rem 0;">Search Results</h1>
    <p style="font-size: 0.9rem; color: #7D7570;">
      Found <strong><?= count($results) ?></strong> frames matching "<strong><?= e($query) ?></strong>"
    </p>
  </div>
</div>

<div class="container" style="padding: 4rem 1.5rem;">
  <?php if (!empty($results)): ?>
    <div class="product-grid">
      <?php foreach ($results as $product): ?>
        <?= renderProductCard($product) ?>
      <?php endforeach; ?>
    </div>
  <?php else: ?>
    <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 5rem 2rem; text-align: center; max-width: 600px; margin: 0 auto;">
      <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="var(--color-champagne)" stroke-width="1.5" style="margin: 0 auto 1.5rem auto;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
      <h3 style="font-size: 1.6rem; margin-bottom: 0.5rem;">No Frames Discovered</h3>
      <p style="color: #7D7570; font-size: 0.9rem; margin-bottom: 1.5rem;">
        We could not locate any models matching "<?= e($query) ?>". Try searching for brand names such as <em>Ray-Ban, Carrera, Stepper</em> or product categories like <em>Sunglasses, Eyeglasses</em>.
      </p>
      <a href="<?= BASE_URL ?>shop.php" class="btn btn-primary-luxe">Browse Entire Catalog</a>
    </div>
  <?php endif; ?>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
