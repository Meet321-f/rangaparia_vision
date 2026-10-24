<?php
/**
 * Rangparia Vision - Order History & Tracking
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

requireLogin(BASE_URL . 'orders.php');

$currentUser = getCurrentUser();
$userId = (int)$currentUser['id'];
$db = getDB();

$orders = [];
if ($db) {
    try {
        $stmt = $db->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC");
        $stmt->execute([$userId]);
        $orders = $stmt->fetchAll();
    } catch (PDOException $e) {
        $orders = [];
    }
}

$pageTitle = 'Order History — Rangparia Vision';
require_once __DIR__ . '/includes/header.php';
?>

<section class="commerce-page-hero orders-page-hero">
  <div class="container">
    <span class="section-tag dark">CONCIERGE TRACKING</span>
    <h1 style="font-size: 2.4rem; margin: 0.3rem 0;">Order History</h1>
  </div>
</section>

<main class="container orders-page-shell">
  <?php if (!empty($orders)): ?>
    <div class="orders-list" style="display: flex; flex-direction: column; gap: 2rem;">
      <?php foreach ($orders as $ord): 
        // Fetch order items
        $itemStmt = $db->prepare("SELECT * FROM order_items WHERE order_id = ?");
        $itemStmt->execute([$ord['id']]);
        $items = $itemStmt->fetchAll();

        $statusColor = match($ord['order_status']) {
            'delivered'  => 'var(--color-success)',
            'shipped'    => 'var(--color-info)',
            'processing' => 'var(--color-champagne)',
            'cancelled'  => 'var(--color-danger)',
            default      => 'var(--color-warning)'
        };
      ?>
        <article class="order-history-card" style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden;">
          <div class="order-history-head" style="background: var(--color-ivory-light); border-bottom: 1px solid var(--color-border); padding: 1.25rem 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span style="font-size: 0.75rem; text-transform: uppercase; color: #7D7570;">Order Reference</span>
              <div style="font-size: 1.1rem; font-weight: 700; color: var(--color-burgundy);"><?= e($ord['order_number']) ?></div>
            </div>
            <div>
              <span style="font-size: 0.75rem; text-transform: uppercase; color: #7D7570;">Date Placed</span>
              <div style="font-size: 0.9rem; font-weight: 500;"><?= date('d M Y, h:i A', strtotime($ord['created_at'])) ?></div>
            </div>
            <div>
              <span style="font-size: 0.75rem; text-transform: uppercase; color: #7D7570;">Total Amount</span>
              <div style="font-size: 1.1rem; font-weight: 700; color: var(--color-burgundy);"><?= formatPrice($ord['total_amount']) ?></div>
            </div>
            <div>
              <span style="font-size: 0.75rem; text-transform: uppercase; color: #7D7570;">Status</span>
              <div>
                <span class="badge" style="background-color: <?= $statusColor ?>; color: #FFFFFF;">
                  <?= strtoupper(e($ord['order_status'])) ?>
                </span>
              </div>
            </div>
          </div>

          <div class="order-history-body" style="padding: 1.75rem 2rem;">
            <h4 style="font-size: 1rem; margin-bottom: 1rem;">Ordered Frames:</h4>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              <?php foreach ($items as $it): ?>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.9rem; border-bottom: 1px solid var(--color-ivory); padding-bottom: 0.5rem;">
                  <div>
                    <strong><?= e($it['product_name']) ?></strong>
                    <span style="color: #7D7570; font-size: 0.78rem; margin-left: 0.5rem;">(SKU: <?= e($it['product_sku']) ?>)</span>
                    <span style="color: #7D7570; font-size: 0.8rem; margin-left: 0.5rem;">× <?= (int)$it['quantity'] ?></span>
                  </div>
                  <span style="font-weight: 600;"><?= formatPrice($it['total_price']) ?></span>
                </div>
              <?php endforeach; ?>
            </div>

            <div style="margin-top: 1.25rem; font-size: 0.82rem; color: #7D7570; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
              <div>
                <strong>Destination:</strong> <?= e($ord['shipping_address']) ?>, <?= e($ord['shipping_city']) ?>, <?= e($ord['shipping_state']) ?> - <?= e($ord['shipping_postal_code']) ?>
              </div>
              <div>
                <strong>Payment:</strong> <?= strtoupper(e($ord['payment_method'])) ?> (Status: <?= ucfirst(e($ord['payment_status'])) ?>)
              </div>
            </div>
          </div>
        </article>
      <?php endforeach; ?>
    </div>
  <?php else: ?>
    <div class="commerce-empty-state" style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 5rem 2rem; text-align: center; max-width: 600px; margin: 0 auto;">
      <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="var(--color-champagne)" stroke-width="1.5" style="margin: 0 auto 1.5rem auto;"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
      <h2 style="font-size: 1.8rem; margin-bottom: 0.5rem;">No Orders Yet</h2>
      <p style="color: #7D7570; font-size: 0.92rem; margin-bottom: 2rem;">
        You have not placed any orders yet. Once confirmed, your tailored eyewear tracking will appear here.
      </p>
      <a href="<?= BASE_URL ?>shop.php" class="btn btn-primary-luxe">Explore Optical Catalog</a>
    </div>
  <?php endif; ?>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
