<?php
/**
 * Rangparia Vision - Admin Customer Patron Directory
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

$customers = $db->query("
    SELECT u.*, COUNT(o.id) as order_count, SUM(o.total_amount) as total_spent
    FROM users u
    LEFT JOIN orders o ON u.id = o.user_id AND o.order_status != 'cancelled'
    GROUP BY u.id
    ORDER BY u.id DESC
")->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Customers — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Registered Patrons & Customers</h1>
        <p>Customer accounts, order activity, and Bilimora clientele records</p>
      </div>
    </header>

    <div class="admin-content-body">
      
      <div class="card-box">
        <div class="card-box-header">
          <h2 class="card-box-title">Clientele Directory (<?= count($customers) ?>)</h2>
        </div>

        <table class="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>City / State</th>
              <th>Orders</th>
              <th>Total Spend</th>
              <th>Joined Date</th>
            </tr>
          </thead>
          <tbody>
            <?php if (!empty($customers)): ?>
              <?php foreach ($customers as $c): ?>
                <tr>
                  <td>#<?= (int)$c['id'] ?></td>
                  <td><strong><?= e($c['first_name'] . ' ' . $c['last_name']) ?></strong></td>
                  <td><?= e($c['email']) ?></td>
                  <td><?= e($c['phone'] ?: 'N/A') ?></td>
                  <td><?= e(($c['city'] ?: 'Bilimora') . ', ' . ($c['state'] ?: 'Gujarat')) ?></td>
                  <td><strong><?= (int)$c['order_count'] ?></strong></td>
                  <td><strong><?= formatPrice($c['total_spent'] ?? 0) ?></strong></td>
                  <td style="font-size: 0.75rem; color: var(--admin-text-muted);">
                    <?= date('d M Y', strtotime($c['created_at'])) ?>
                  </td>
                </tr>
              <?php endforeach; ?>
            <?php else: ?>
              <tr>
                <td colspan="8" style="text-align: center; padding: 3rem; color: var(--admin-text-muted);">No customers registered yet.</td>
              </tr>
            <?php endif; ?>
          </tbody>
        </table>
      </div>

    </div>
  </div>

</body>
</html>
