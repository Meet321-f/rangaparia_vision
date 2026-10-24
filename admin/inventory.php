<?php
/**
 * Rangparia Vision - Admin Inventory Management
 * Stock overview, low stock alerts, and rapid quantity adjustments.
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

// Handle Rapid Stock Update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'quick_stock_update') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $prodId   = (int)($_POST['product_id'] ?? 0);
        $newStock = max(0, (int)($_POST['stock_quantity'] ?? 0));

        $stmt = $db->prepare("UPDATE products SET stock_quantity = ? WHERE id = ?");
        $stmt->execute([$newStock, $prodId]);
        setFlash('success', 'Stock quantity updated.');
    }
    header('Location: ' . ADMIN_URL . 'inventory.php');
    exit;
}

// Fetch all products with stock
$products = $db->query("
    SELECT p.id, p.sku, p.name, p.price, p.stock_quantity, p.primary_image, b.name as brand_name
    FROM products p
    LEFT JOIN brands b ON p.brand_id = b.id
    ORDER BY p.stock_quantity ASC, p.id DESC
")->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Inventory Management — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Inventory & Stock Vault</h1>
        <p>Monitor warehouse stock, low stock thresholds, and rapid inventory replenishment</p>
      </div>
      <div>
        <a href="<?= ADMIN_URL ?>products.php" class="btn-admin btn-admin-secondary">Full Catalog View</a>
      </div>
    </header>

    <div class="admin-content-body">
      
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <div class="card-box">
        <div class="card-box-header">
          <h2 class="card-box-title">Stock Status & Vault Quantities</h2>
          <span style="font-size: 0.8rem; color: var(--text-muted);">Frames sorted by lowest stock first</span>
        </div>

        <table class="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>SKU</th>
              <th>Product Name</th>
              <th>Brand</th>
              <th>Price</th>
              <th>Vault Stock</th>
              <th>Quick Adjustment</th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($products as $p): 
              $img = !empty($p['primary_image']) ? productImageUrl($p['primary_image']) : BASE_URL . 'assets/images/placeholders/frame_placeholder.svg';
              $isLow = $p['stock_quantity'] <= 5;
            ?>
              <tr style="<?= $isLow ? 'background-color: rgba(211, 47, 47, 0.08);' : '' ?>">
                <td style="width: 60px;">
                  <img src="<?= e($img) ?>" alt="" class="admin-inventory-thumb">
                </td>
                <td><strong><?= e($p['sku']) ?></strong></td>
                <td><?= e($p['name']) ?></td>
                <td><?= e($p['brand_name'] ?? 'Rangparia') ?></td>
                <td><?= formatPrice($p['price']) ?></td>
                <td>
                  <?php if ($p['stock_quantity'] == 0): ?>
                    <span class="status-pill status-cancelled">OUT OF STOCK</span>
                  <?php elseif ($isLow): ?>
                    <span class="status-pill status-pending">LOW: <?= (int)$p['stock_quantity'] ?> UNITS</span>
                  <?php else: ?>
                    <span class="status-pill status-delivered"><?= (int)$p['stock_quantity'] ?> IN STOCK</span>
                  <?php endif; ?>
                </td>
                <td>
                  <form method="POST" action="<?= ADMIN_URL ?>inventory.php" style="display: flex; gap: 0.4rem; align-items: center;">
                    <?= csrf_field() ?>
                    <input type="hidden" name="action" value="quick_stock_update">
                    <input type="hidden" name="product_id" value="<?= (int)$p['id'] ?>">
                    <input type="number" name="stock_quantity" value="<?= (int)$p['stock_quantity'] ?>" min="0" style="width: 70px; padding: 0.35rem 0.5rem; font-weight: 600;">
                    <button type="submit" class="btn-admin btn-admin-secondary" style="padding: 0.35rem 0.75rem; font-size: 0.75rem;">Update</button>
                  </form>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>

    </div>
  </div>

</body>
</html>
