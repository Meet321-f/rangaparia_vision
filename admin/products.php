<?php
/**
 * Rangparia Vision - Admin Product List & Management
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

// Delete Action
if (isset($_GET['delete']) && is_numeric($_GET['delete'])) {
    $delId = (int)$_GET['delete'];
    try {
        $stmt = $db->prepare("DELETE FROM products WHERE id = ?");
        $stmt->execute([$delId]);
        setFlash('success', 'Frame deleted from inventory.');
    } catch (PDOException $e) {
        setFlash('danger', 'Cannot delete product: ' . $e->getMessage());
    }
    header('Location: ' . ADMIN_URL . 'products.php');
    exit;
}

// Fetch Products with Brand & Category
$search = trim($_GET['search'] ?? '');
$where = '1=1';
$params = [];

if (!empty($search)) {
    $where .= ' AND (p.name LIKE ? OR p.sku LIKE ? OR b.name LIKE ?)';
    $params = ["%$search%", "%$search%", "%$search%"];
}

$stmt = $db->prepare("
    SELECT p.*, b.name as brand_name, c.name as category_name 
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE $where
    ORDER BY p.id DESC
");
$stmt->execute($params);
$products = $stmt->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Product Management — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Product Management</h1>
        <p>Curate luxury eyewear collections, specifications, and imagery</p>
      </div>
      <div style="display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap;">
        <a href="<?= ADMIN_URL ?>product-import.php" class="btn-admin btn-admin-secondary" style="display: inline-flex; align-items: center; gap: 6px;">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          Import Products (CSV)
        </a>
        <a href="<?= ADMIN_URL ?>product-add.php" class="btn-admin btn-admin-primary">
          + Add Product
        </a>
      </div>
    </header>

    <div class="admin-content-body">
      
      <!-- Flash Alert -->
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <div class="card-box">
        <div class="card-box-header">
          <form method="GET" action="<?= ADMIN_URL ?>products.php" style="display: flex; gap: 0.5rem; width: 100%; max-width: 420px;">
            <input type="text" name="search" class="form-control" placeholder="Search by name, SKU, or brand..." value="<?= e($search) ?>">
            <button type="submit" class="btn-admin btn-admin-secondary">Search</button>
            <?php if (!empty($search)): ?>
              <a href="<?= ADMIN_URL ?>products.php" class="btn-admin btn-admin-secondary">Reset</a>
            <?php endif; ?>
          </form>

          <span style="font-size: 0.85rem; color: var(--text-muted);">
            Total: <strong><?= count($products) ?></strong> Frames
          </span>
        </div>

        <table class="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Product Details</th>
              <th>Brand & Type</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <?php if (!empty($products)): ?>
              <?php foreach ($products as $p): 
                $img = !empty($p['primary_image']) ? productImageUrl($p['primary_image']) : BASE_URL . 'assets/images/placeholders/frame_placeholder.svg';
              ?>
                <tr>
                  <td style="width: 70px;">
                    <img src="<?= e($img) ?>" alt="" class="admin-product-thumb">
                  </td>
                  <td>
                    <strong><?= e($p['name']) ?></strong>
                    <div style="font-size: 0.75rem; color: var(--admin-text-muted);">SKU: <?= e($p['sku']) ?></div>
                  </td>
                  <td>
                    <div><?= e($p['brand_name'] ?? 'Rangparia') ?></div>
                    <div style="font-size: 0.75rem; color: var(--admin-text-muted);"><?= e($p['gender']) ?> • <?= e($p['product_type']) ?></div>
                  </td>
                  <td>
                    <strong><?= formatPrice($p['price']) ?></strong>
                    <?php if (!empty($p['discount_price'])): ?>
                      <div style="font-size: 0.75rem; color: var(--gold-light); font-weight: 600;"><?= formatPrice($p['discount_price']) ?></div>
                    <?php endif; ?>
                  </td>
                  <td>
                    <span style="font-weight: 600; color: <?= $p['stock_quantity'] <= 5 ? 'var(--admin-danger)' : 'inherit' ?>;">
                      <?= (int)$p['stock_quantity'] ?>
                    </span>
                  </td>
                  <td>
                    <span class="status-pill status-<?= $p['is_active'] ? 'delivered' : 'pending' ?>">
                      <?= $p['is_active'] ? 'ACTIVE' : 'DRAFT' ?>
                    </span>
                  </td>
                  <td>
                    <div style="display: flex; gap: 0.4rem;">
                      <a href="<?= ADMIN_URL ?>product-edit.php?id=<?= (int)$p['id'] ?>" class="btn-admin btn-admin-secondary" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">Edit</a>
                      <a href="<?= ADMIN_URL ?>products.php?delete=<?= (int)$p['id'] ?>" onclick="return confirm('Permanently remove this frame?');" class="btn-admin btn-admin-danger" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">Delete</a>
                    </div>
                  </td>
                </tr>
              <?php endforeach; ?>
            <?php else: ?>
              <tr>
                <td colspan="7" style="text-align: center; padding: 3rem; color: var(--admin-text-muted);">No products found matching criteria.</td>
              </tr>
            <?php endif; ?>
          </tbody>
        </table>
      </div>

    </div>
  </div>

</body>
</html>
