<?php
/**
 * Rangparia Vision - Admin Order Management
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

// Handle Status Updates
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_order_status') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $orderId       = (int)($_POST['order_id'] ?? 0);
        $orderStatus   = $_POST['order_status'] ?? 'pending';
        $paymentStatus = $_POST['payment_status'] ?? 'pending';

        $stmt = $db->prepare("UPDATE orders SET order_status = ?, payment_status = ? WHERE id = ?");
        $stmt->execute([$orderStatus, $paymentStatus, $orderId]);
        setFlash('success', 'Order status updated.');
    }
    header('Location: ' . ADMIN_URL . 'orders.php');
    exit;
}

// Fetch all orders
$orders = $db->query("SELECT * FROM orders ORDER BY id DESC")->fetchAll();

$viewOrder = null;
$viewItems = [];
if (isset($_GET['view']) && is_numeric($_GET['view'])) {
    $vId = (int)$_GET['view'];
    $stmt = $db->prepare("SELECT * FROM orders WHERE id = ?");
    $stmt->execute([$vId]);
    $viewOrder = $stmt->fetch();

    if ($viewOrder) {
        $itemStmt = $db->prepare("SELECT * FROM order_items WHERE order_id = ?");
        $itemStmt->execute([$vId]);
        $viewItems = $itemStmt->fetchAll();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Order Management — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Order Management</h1>
        <p>Review customer orders, dispatch logistics, and payment verification</p>
      </div>
    </header>

    <div class="admin-content-body">
      
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <?php if ($viewOrder): ?>
        <!-- Single Order Detail Modal/View -->
        <div class="card-box">
          <div class="card-box-header">
            <div>
              <h2 class="card-box-title">Order Details: <?= e($viewOrder['order_number']) ?></h2>
              <div style="font-size: 0.8rem; color: var(--text-muted);">
                Placed on <?= date('d M Y, h:i A', strtotime($viewOrder['created_at'])) ?>
              </div>
            </div>
            <a href="<?= ADMIN_URL ?>orders.php" class="btn-admin btn-admin-secondary">&larr; Close Details</a>
          </div>

          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
            <div>
              <h4 style="margin-bottom: 0.75rem;">Order Line Items:</h4>
              <table class="admin-table">
                <thead>
                  <tr>
                    <th>Frame Name</th>
                    <th>SKU</th>
                    <th>Unit Price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($viewItems as $it): ?>
                    <tr>
                      <td><strong><?= e($it['product_name']) ?></strong></td>
                      <td><?= e($it['product_sku']) ?></td>
                      <td><?= formatPrice($it['unit_price']) ?></td>
                      <td><?= (int)$it['quantity'] ?></td>
                      <td><strong><?= formatPrice($it['total_price']) ?></strong></td>
                    </tr>
                  <?php endforeach; ?>
                </tbody>
              </table>

              <div class="order-address">
                <strong style="color: var(--gold-light);">Shipping Address:</strong><br>
                <?= e($viewOrder['customer_name']) ?><br>
                <?= e($viewOrder['shipping_address']) ?>, <?= e($viewOrder['shipping_city']) ?>, <?= e($viewOrder['shipping_state']) ?> - <?= e($viewOrder['shipping_postal_code']) ?><br>
                Phone: <?= e($viewOrder['customer_phone']) ?> | Email: <?= e($viewOrder['customer_email']) ?><br>
                <?php if (!empty($viewOrder['order_notes'])): ?>
                  <div style="margin-top: 0.5rem; color: var(--gold-bright);">
                    <strong>Customer Notes:</strong> <?= e($viewOrder['order_notes']) ?>
                  </div>
                <?php endif; ?>
              </div>
            </div>

            <!-- Update Order Status Form -->
            <div class="order-status-panel">
              <h4 style="margin-bottom: 1rem; color: var(--gold-light);">Update Order Status</h4>
              <form method="POST" action="<?= ADMIN_URL ?>orders.php">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="update_order_status">
                <input type="hidden" name="order_id" value="<?= (int)$viewOrder['id'] ?>">

                <div class="form-group">
                  <label class="form-label">Order Fulfillment Status</label>
                  <select name="order_status" class="form-control">
                    <?php foreach (['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as $st): ?>
                      <option value="<?= $st ?>" <?= $viewOrder['order_status'] === $st ? 'selected' : '' ?>><?= strtoupper($st) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>

                <div class="form-group">
                  <label class="form-label">Payment Status</label>
                  <select name="payment_status" class="form-control">
                    <?php foreach (['pending', 'paid', 'failed', 'refunded'] as $pst): ?>
                      <option value="<?= $pst ?>" <?= $viewOrder['payment_status'] === $pst ? 'selected' : '' ?>><?= strtoupper($pst) ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>

                <div style="margin-bottom: 1.25rem; font-size: 0.95rem;">
                  <div>Subtotal: <strong><?= formatPrice($viewOrder['subtotal']) ?></strong></div>
                  <div>Shipping: <strong><?= formatPrice($viewOrder['shipping_cost']) ?></strong></div>
                  <div style="font-size: 1.25rem; color: var(--gold-bright); margin-top: 0.3rem;">Total: <strong><?= formatPrice($viewOrder['total_amount']) ?></strong></div>
                </div>

                <button type="submit" class="btn-admin btn-admin-primary" style="width: 100%; justify-content: center;">
                  Save Status Changes
                </button>
              </form>
            </div>
          </div>
        </div>
      <?php endif; ?>

      <!-- Orders List Table -->
      <div class="card-box">
        <div class="card-box-header">
          <h2 class="card-box-title">All Customer Orders (<?= count($orders) ?>)</h2>
        </div>

        <table class="admin-table">
          <thead>
            <tr>
              <th>Order Ref</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>Payment Method</th>
              <th>Payment</th>
              <th>Order Status</th>
              <th>Total</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <?php if (!empty($orders)): ?>
              <?php foreach ($orders as $ord): ?>
                <tr>
                  <td><strong><?= e($ord['order_number']) ?></strong></td>
                  <td><?= e($ord['customer_name']) ?></td>
                  <td><?= e($ord['customer_phone']) ?></td>
                  <td><?= strtoupper(e($ord['payment_method'])) ?></td>
                  <td>
                    <span class="status-pill status-<?= $ord['payment_status'] === 'paid' ? 'delivered' : 'pending' ?>">
                      <?= strtoupper(e($ord['payment_status'])) ?>
                    </span>
                  </td>
                  <td>
                    <span class="status-pill status-<?= e($ord['order_status']) ?>">
                      <?= strtoupper(e($ord['order_status'])) ?>
                    </span>
                  </td>
                  <td><strong><?= formatPrice($ord['total_amount']) ?></strong></td>
                  <td style="font-size: 0.75rem; color: var(--admin-text-muted);">
                    <?= date('d M Y', strtotime($ord['created_at'])) ?>
                  </td>
                  <td>
                    <a href="<?= ADMIN_URL ?>orders.php?view=<?= (int)$ord['id'] ?>" class="btn-admin btn-admin-secondary" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">View</a>
                  </td>
                </tr>
              <?php endforeach; ?>
            <?php else: ?>
              <tr>
                <td colspan="9" style="text-align: center; padding: 3rem; color: var(--admin-text-muted);">No orders received yet.</td>
              </tr>
            <?php endif; ?>
          </tbody>
        </table>
      </div>

    </div>
  </div>

</body>
</html>
