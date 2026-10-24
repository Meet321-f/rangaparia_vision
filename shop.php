<?php
/**
 * Rangparia Vision - Shop / Catalog
 * Multi-faceted filtering by Gender, Type, Brand, Price Range, Sorting & Pagination
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pageTitle = 'Luxury Optical Catalog & Designer Frames';
$metaDescription = 'Explore handcrafted luxury spectacles, sunglasses, and precision lenses at Rangparia Vision, Bilimora.';

$db = getDB();

// Input Filters
$typeFilter   = trim($_GET['type'] ?? '');
$genderFilter = trim($_GET['gender'] ?? '');
$brandSlug    = trim($_GET['brand'] ?? '');
$shapeFilter  = trim($_GET['shape'] ?? '');
$catSlug      = trim($_GET['category'] ?? '');
$minPrice     = isset($_GET['min_price']) && is_numeric($_GET['min_price']) ? (float)$_GET['min_price'] : 0;
$maxPrice     = isset($_GET['max_price']) && is_numeric($_GET['max_price']) ? (float)$_GET['max_price'] : 0;
$sortBy       = trim($_GET['sort'] ?? 'newest');
$page         = max(1, (int)($_GET['p'] ?? 1));
$perPage      = 12;
$offset       = ($page - 1) * $perPage;

// Base query construction
$whereClauses = ['p.is_active = 1'];
$params = [];

if (!empty($typeFilter)) {
    $whereClauses[] = 'p.product_type = ?';
    $params[] = $typeFilter;
}

if (!empty($genderFilter)) {
    $whereClauses[] = '(p.gender = ? OR p.gender = "Unisex")';
    $params[] = $genderFilter;
}

if (!empty($brandSlug)) {
    $whereClauses[] = 'b.slug = ?';
    $params[] = $brandSlug;
}

if (!empty($catSlug)) {
    $whereClauses[] = 'c.slug = ?';
    $params[] = $catSlug;
}

if (!empty($shapeFilter)) {
    // Match common aliases: e.g. "Rectangular" matches "Rectangle", "Cat-Eye" matches "Cat Eye"
    $cleanShape = str_replace(['-', '/'], ' ', $shapeFilter);
    $rootWord = strtok($cleanShape, ' ');
    $whereClauses[] = '(p.frame_shape LIKE ? OR p.frame_shape LIKE ? OR p.name LIKE ?)';
    $params[] = '%' . $shapeFilter . '%';
    $params[] = '%' . $rootWord . '%';
    $params[] = '%' . $rootWord . '%';
}

if ($minPrice > 0) {
    $whereClauses[] = 'p.price >= ?';
    $params[] = $minPrice;
}

if ($maxPrice > 0) {
    $whereClauses[] = 'p.price <= ?';
    $params[] = $maxPrice;
}

$whereSql = implode(' AND ', $whereClauses);

// Sorting logic
$orderSql = 'p.id DESC';
switch ($sortBy) {
    case 'price_asc':
        $orderSql = 'COALESCE(p.discount_price, p.price) ASC';
        break;
    case 'price_desc':
        $orderSql = 'COALESCE(p.discount_price, p.price) DESC';
        break;
    case 'name_asc':
        $orderSql = 'p.name ASC';
        break;
    case 'featured':
        $orderSql = 'p.is_featured DESC, p.id DESC';
        break;
    default:
        $orderSql = 'p.id DESC';
        break;
}

$products = [];
$totalProducts = 0;
$allBrands = [];

if ($db) {
    try {
        // Count total matching
        $countStmt = $db->prepare("
            SELECT COUNT(*) as total 
            FROM products p
            LEFT JOIN brands b ON p.brand_id = b.id
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE $whereSql
        ");
        $countStmt->execute($params);
        $totalProducts = (int)$countStmt->fetch()['total'];

        // Fetch paginated products
        $productQuery = "
            SELECT p.*, b.name as brand_name, b.slug as brand_slug, c.name as category_name
            FROM products p
            LEFT JOIN brands b ON p.brand_id = b.id
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE $whereSql
            ORDER BY $orderSql
            LIMIT $perPage OFFSET $offset
        ";
        $stmt = $db->prepare($productQuery);
        $stmt->execute($params);
        $products = $stmt->fetchAll();

        // Fetch brands for sidebar filter
        $allBrands = $db->query("SELECT id, name, slug FROM brands WHERE is_active = 1 ORDER BY name ASC")->fetchAll();
    } catch (PDOException $e) {
        $products = [];
    }
}

$totalPages = ceil($totalProducts / $perPage);

require_once __DIR__ . '/includes/header.php';
?>

<div style="background-color: var(--color-white); border-bottom: 1px solid var(--color-border); padding: 2rem 0;">
  <div class="container" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
    <div>
      <span class="section-tag dark">ATELIER CATALOG</span>
      <h1 style="font-size: 2.2rem; margin: 0;">
        <?= !empty($shapeFilter) ? e($shapeFilter) . " Eyewear" : (!empty($typeFilter) ? e($typeFilter) : (!empty($genderFilter) ? e($genderFilter) . " Eyewear" : 'All Eyewear & Optics')) ?>
      </h1>
      <p style="font-size: 0.85rem; color:#7D7570; margin-top:0.25rem;">
        Showing <?= count($products) ?> of <?= $totalProducts ?> curated designs
      </p>
    </div>

    <!-- Sorting Dropdown -->
    <form method="GET" action="<?= BASE_URL ?>shop.php" style="display:flex; align-items:center; gap:0.6rem;">
      <?php if (!empty($typeFilter)): ?><input type="hidden" name="type" value="<?= e($typeFilter) ?>"><?php endif; ?>
      <?php if (!empty($genderFilter)): ?><input type="hidden" name="gender" value="<?= e($genderFilter) ?>"><?php endif; ?>
      <?php if (!empty($brandSlug)): ?><input type="hidden" name="brand" value="<?= e($brandSlug) ?>"><?php endif; ?>
      <?php if (!empty($shapeFilter)): ?><input type="hidden" name="shape" value="<?= e($shapeFilter) ?>"><?php endif; ?>
      <label for="sortSelect" style="font-size:0.8rem; font-weight:600; text-transform:uppercase; color:var(--color-charcoal-light);">Sort By:</label>
      <select name="sort" id="sortSelect" onchange="this.form.submit()" style="padding:0.45rem 1rem; border:1px solid var(--color-border); border-radius:var(--radius-sm); font-size:0.85rem; background:var(--color-ivory-light); cursor:pointer;">
        <option value="newest" <?= $sortBy === 'newest' ? 'selected' : '' ?>>Newest Arrivals</option>
        <option value="featured" <?= $sortBy === 'featured' ? 'selected' : '' ?>>Featured Ateliers</option>
        <option value="price_asc" <?= $sortBy === 'price_asc' ? 'selected' : '' ?>>Price: Low to High</option>
        <option value="price_desc" <?= $sortBy === 'price_desc' ? 'selected' : '' ?>>Price: High to Low</option>
        <option value="name_asc" <?= $sortBy === 'name_asc' ? 'selected' : '' ?>>Name: A to Z</option>
      </select>
    </form>
  </div>
</div>

<div class="container" style="padding: 3rem 1.5rem;">
  <div class="shop-layout-grid" style="display: grid; grid-template-columns: 260px 1fr; gap: 2.5rem; align-items: start;">
    
    <!-- Filter Sidebar -->
    <aside class="shop-filter-sidebar" style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.5rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.25rem; border-bottom:1px solid var(--color-border); padding-bottom:0.75rem;">
        <h3 style="font-size: 1.15rem; margin:0;">Filters</h3>
        <a href="<?= BASE_URL ?>shop.php" style="font-size:0.75rem; color:var(--color-burgundy); font-weight:600; text-transform:uppercase;">Clear All</a>
      </div>

      <?php if (!empty($shapeFilter)): ?>
        <div style="margin-bottom:1.25rem; padding:0.5rem 0.75rem; background:var(--color-ivory); border-left:3px solid var(--color-burgundy); border-radius:4px; display:flex; align-items:center; justify-content:space-between;">
          <span style="font-size:0.8rem; font-weight:600; color:var(--color-burgundy);">Shape: <?= e($shapeFilter) ?></span>
          <a href="<?= BASE_URL ?>shop.php" style="font-size:1.1rem; color:var(--color-charcoal); text-decoration:none; line-height:1;" title="Remove shape filter">&times;</a>
        </div>
      <?php endif; ?>

      <form method="GET" action="<?= BASE_URL ?>shop.php">
        <?php if (!empty($sortBy)): ?><input type="hidden" name="sort" value="<?= e($sortBy) ?>"><?php endif; ?>
        <?php if (!empty($shapeFilter)): ?><input type="hidden" name="shape" value="<?= e($shapeFilter) ?>"><?php endif; ?>

        <!-- Product Type -->
        <div style="margin-bottom: 1.75rem;">
          <h4 style="font-size:0.85rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--color-burgundy); margin-bottom:0.75rem;">Eyewear Type</h4>
          <?php foreach (['Eyeglasses', 'Sunglasses', 'Contact Lenses', 'Optical Lenses'] as $typeOption): ?>
            <label style="display:flex; align-items:center; gap:0.5rem; font-size:0.85rem; margin-bottom:0.5rem; cursor:pointer;">
              <input type="radio" name="type" value="<?= e($typeOption) ?>" <?= $typeFilter === $typeOption ? 'checked' : '' ?> onchange="this.form.submit()">
              <span><?= e($typeOption) ?></span>
            </label>
          <?php endforeach; ?>
        </div>

        <!-- Gender -->
        <div style="margin-bottom: 1.75rem;">
          <h4 style="font-size:0.85rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--color-burgundy); margin-bottom:0.75rem;">Gender</h4>
          <?php foreach (['Men', 'Women', 'Kids', 'Unisex'] as $gOption): ?>
            <label style="display:flex; align-items:center; gap:0.5rem; font-size:0.85rem; margin-bottom:0.5rem; cursor:pointer;">
              <input type="radio" name="gender" value="<?= e($gOption) ?>" <?= $genderFilter === $gOption ? 'checked' : '' ?> onchange="this.form.submit()">
              <span><?= e($gOption) ?></span>
            </label>
          <?php endforeach; ?>
        </div>

        <!-- Brands Dropdown/List -->
        <div style="margin-bottom: 1.75rem;">
          <h4 style="font-size:0.85rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--color-burgundy); margin-bottom:0.75rem;">Brand</h4>
          <select name="brand" onchange="this.form.submit()" style="width:100%; padding:0.5rem; border:1px solid var(--color-border); border-radius:var(--radius-sm); font-size:0.82rem; background:var(--color-ivory-light);">
            <option value="">All Brands</option>
            <?php foreach ($allBrands as $b): ?>
              <option value="<?= e($b['slug']) ?>" <?= $brandSlug === $b['slug'] ? 'selected' : '' ?>>
                <?= e($b['name']) ?>
              </option>
            <?php endforeach; ?>
          </select>
        </div>

        <!-- Price Range -->
        <div style="margin-bottom: 1.5rem;">
          <h4 style="font-size:0.85rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--color-burgundy); margin-bottom:0.75rem;">Price (₹)</h4>
          <div style="display:flex; gap:0.5rem; align-items:center;">
            <input type="number" name="min_price" placeholder="Min" value="<?= $minPrice > 0 ? $minPrice : '' ?>" style="width:100%; padding:0.4rem; border:1px solid var(--color-border); border-radius:var(--radius-sm); font-size:0.82rem;">
            <span>-</span>
            <input type="number" name="max_price" placeholder="Max" value="<?= $maxPrice > 0 ? $maxPrice : '' ?>" style="width:100%; padding:0.4rem; border:1px solid var(--color-border); border-radius:var(--radius-sm); font-size:0.82rem;">
          </div>
          <button type="submit" class="btn btn-outline-luxe btn-sm" style="width:100%; margin-top:0.75rem;">Apply Price</button>
        </div>
      </form>
    </aside>

    <!-- Products Grid & Pagination -->
    <div>
      <?php if (!empty($products)): ?>
        <div class="product-grid">
          <?php foreach ($products as $product): ?>
            <?= renderProductCard($product) ?>
          <?php endforeach; ?>
        </div>

        <!-- Pagination -->
        <?php if ($totalPages > 1): ?>
          <div style="display:flex; justify-content:center; gap:0.5rem; margin-top:3.5rem;">
            <?php for ($i = 1; $i <= $totalPages; $i++): 
              $queryParams = $_GET;
              $queryParams['p'] = $i;
              $pageUrl = BASE_URL . 'shop.php?' . http_build_query($queryParams);
            ?>
              <a href="<?= $pageUrl ?>" class="btn <?= $i === $page ? 'btn-primary-luxe' : 'btn-outline-luxe' ?> btn-sm" style="min-width:38px;">
                <?= $i ?>
              </a>
            <?php endfor; ?>
          </div>
        <?php endif; ?>

      <?php else: ?>
        <div style="background:var(--color-white); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:4rem 2rem; text-align:center;">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="var(--color-champagne)" stroke-width="1.5" style="margin:0 auto 1.5rem auto;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <h3 style="font-size:1.6rem; margin-bottom:0.5rem;">No Frames Match Your Selection</h3>
          <p style="color:#7D7570; font-size:0.9rem; max-width:480px; margin:0 auto 1.5rem auto;">
            We could not find any frames matching your active filter criteria. Try clearing some filters to explore our full inventory.
          </p>
          <a href="<?= BASE_URL ?>shop.php" class="btn btn-primary-luxe">View All Atelier Frames</a>
        </div>
      <?php endif; ?>
    </div>

  </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
