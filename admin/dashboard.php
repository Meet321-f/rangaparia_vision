<?php
/**
 * Rangparia Vision - Admin Executive Dashboard
 * Real statistics calculated directly from MySQL.
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

// 1. Total Revenue
$totalRevenue = 0.00;
$totalOrders = 0;
$pendingOrders = 0;
$totalProducts = 0;
$lowStockCount = 0;
$totalAppointments = 0;
$pendingAppointments = 0;
$totalCustomers = 0;

$recentOrders = [];
$recentAppointments = [];

if ($db) {
    try {
        // Orders metrics
        $ordStmt = $db->query("SELECT 
            COUNT(*) as total_orders,
            SUM(CASE WHEN order_status != 'cancelled' THEN total_amount ELSE 0 END) as total_rev,
            SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END) as pending_cnt
            FROM orders");
        $ordRow = $ordStmt->fetch();
        $totalOrders = (int)($ordRow['total_orders'] ?? 0);
        $totalRevenue = (float)($ordRow['total_rev'] ?? 0);
        $pendingOrders = (int)($ordRow['pending_cnt'] ?? 0);

        // Products metrics
        $prodStmt = $db->query("SELECT 
            COUNT(*) as total_prods,
            SUM(CASE WHEN stock_quantity <= 5 THEN 1 ELSE 0 END) as low_stock
            FROM products WHERE is_active = 1");
        $prodRow = $prodStmt->fetch();
        $totalProducts = (int)($prodRow['total_prods'] ?? 0);
        $lowStockCount = (int)($prodRow['low_stock'] ?? 0);

        // Appointments metrics
        $aptStmt = $db->query("SELECT 
            COUNT(*) as total_apts,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_apts
            FROM appointments");
        $aptRow = $aptStmt->fetch();
        $totalAppointments = (int)($aptRow['total_apts'] ?? 0);
        $pendingAppointments = (int)($aptRow['pending_apts'] ?? 0);

        // Customers count
        $custStmt = $db->query("SELECT COUNT(*) as total_users FROM users WHERE is_active = 1");
        $totalCustomers = (int)($custStmt->fetch()['total_users'] ?? 0);

        // Recent Orders
        $recentOrders = $db->query("SELECT * FROM orders ORDER BY id DESC LIMIT 5")->fetchAll();

        // Recent Appointments
        $recentAppointments = $db->query("SELECT * FROM appointments ORDER BY appointment_date ASC, id DESC LIMIT 5")->fetchAll();

    } catch (PDOException $e) {
        // Handle gracefully
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dashboard — Rangparia Vision Management</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Executive Dashboard</h1>
        <p>Real-time analytics and inventory management for Rangparia Opticals, Bilimora</p>
      </div>

      <div style="display: flex; gap: 0.75rem;">
        <a href="<?= ADMIN_URL ?>product-add.php" class="btn-admin btn-admin-primary">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          <span>Add Product</span>
        </a>
        <a href="<?= ADMIN_URL ?>banners.php" class="btn-admin btn-admin-secondary">Hero Banners</a>
      </div>
    </header>

    <div class="admin-content-body">
      
      <!-- Stats Cards Row (Real database metrics) -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
          <div>
            <div class="stat-label">Total Revenue</div>
            <div class="stat-value"><?= formatPrice($totalRevenue) ?></div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          </div>
          <div>
            <div class="stat-label">Orders (<?= $pendingOrders ?> Pending)</div>
            <div class="stat-value"><?= $totalOrders ?></div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
          </div>
          <div>
            <div class="stat-label">Active Inventory (<?= $lowStockCount ?> Low)</div>
            <div class="stat-value"><?= $totalProducts ?></div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          </div>
          <div>
            <div class="stat-label">Appointments (<?= $pendingAppointments ?> Pending)</div>
            <div class="stat-value"><?= $totalAppointments ?></div>
          </div>
        </div>
      </div>

      <!-- Two-Column Grid: Recent Orders & Upcoming Appointments -->
      <div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 2rem;">
        
        <!-- Recent Orders Box -->
        <div class="card-box">
          <div class="card-box-header">
            <h2 class="card-box-title">Recent Patron Orders</h2>
            <a href="<?= ADMIN_URL ?>orders.php" class="btn-admin btn-admin-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">View All Orders</a>
          </div>

          <?php if (!empty($recentOrders)): ?>
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($recentOrders as $order): ?>
                  <tr>
                    <td><strong><?= e($order['order_number']) ?></strong></td>
                    <td><?= e($order['customer_name']) ?></td>
                    <td><strong><?= formatPrice($order['total_amount']) ?></strong></td>
                    <td>
                      <span class="status-pill status-<?= e($order['order_status']) ?>">
                        <?= strtoupper(e($order['order_status'])) ?>
                      </span>
                    </td>
                    <td>
                      <a href="<?= ADMIN_URL ?>orders.php?view=<?= (int)$order['id'] ?>" class="btn-admin btn-admin-secondary" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Review</a>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          <?php else: ?>
            <p style="color: var(--admin-text-muted); font-size: 0.88rem; text-align: center; padding: 2rem 0;">No orders recorded yet.</p>
          <?php endif; ?>
        </div>

        <!-- Clinic Appointments Box -->
        <div class="card-box">
          <div class="card-box-header">
            <h2 class="card-box-title">Clinic Consultations</h2>
            <a href="<?= ADMIN_URL ?>appointments.php" class="btn-admin btn-admin-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">Manage</a>
          </div>

          <?php if (!empty($recentAppointments)): ?>
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($recentAppointments as $apt): ?>
                  <tr>
                    <td>
                      <strong><?= e($apt['full_name']) ?></strong>
                      <div style="font-size: 0.72rem; color: var(--admin-text-muted);"><?= e($apt['phone']) ?></div>
                    </td>
                    <td>
                      <div><?= date('d M Y', strtotime($apt['appointment_date'])) ?></div>
                      <div style="font-size: 0.72rem; color: var(--admin-text-muted);"><?= e($apt['preferred_time']) ?></div>
                    </td>
                    <td>
                      <span class="status-pill status-<?= e($apt['status']) ?>">
                        <?= strtoupper(e($apt['status'])) ?>
                      </span>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          <?php else: ?>
            <p style="color: var(--admin-text-muted); font-size: 0.88rem; text-align: center; padding: 2rem 0;">No clinic appointments booked.</p>
          <?php endif; ?>
        </div>

      </div>

    </div>
  </div>

</body>
</html>
