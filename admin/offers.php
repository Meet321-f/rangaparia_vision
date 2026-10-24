<?php
/**
 * Rangparia Vision - Admin Offers & Promotional Coupons
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

if (isset($_GET['delete']) && is_numeric($_GET['delete'])) {
    $delId = (int)$_GET['delete'];
    $stmt = $db->prepare("DELETE FROM offers WHERE id = ?");
    $stmt->execute([$delId]);
    setFlash('success', 'Offer code deleted.');
    header('Location: ' . ADMIN_URL . 'offers.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $code      = strtoupper(trim($_POST['code'] ?? ''));
        $title     = trim($_POST['title'] ?? '');
        $desc      = trim($_POST['description'] ?? '');
        $type      = $_POST['discount_type'] ?? 'percentage';
        $val       = (float)($_POST['discount_value'] ?? 0);
        $minAmt    = (float)($_POST['min_order_amount'] ?? 0);
        $startDate = !empty($_POST['start_date']) ? $_POST['start_date'] : null;
        $endDate   = !empty($_POST['end_date']) ? $_POST['end_date'] : null;
        $isActive  = isset($_POST['is_active']) ? 1 : 0;

        if (!empty($code) && !empty($title) && $val > 0) {
            $stmt = $db->prepare("INSERT INTO offers (code, title, description, discount_type, discount_value, min_order_amount, start_date, end_date, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([$code, $title, $desc, $type, $val, $minAmt, $startDate, $endDate, $isActive]);
            setFlash('success', 'Promotional offer code "' . $code . '" published.');
        } else {
            setFlash('danger', 'Please provide valid code, title, and discount value.');
        }
    }
    header('Location: ' . ADMIN_URL . 'offers.php');
    exit;
}

$offers = $db->query("SELECT * FROM offers ORDER BY id DESC")->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Offers & Coupons — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Promotional Offers & Privileges</h1>
        <p>Configure discount codes, inaugural vouchers, and lens coating promotions</p>
      </div>
    </header>

    <div class="admin-content-body">
      
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; align-items: start;">
        
        <div class="card-box">
          <div class="card-box-header">
            <h2 class="card-box-title">Active Offers & Privileges</h2>
          </div>

          <table class="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Title & Terms</th>
                <th>Benefit</th>
                <th>Min Spend</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($offers as $o): ?>
                <tr>
                  <td><strong style="color: var(--gold-bright); font-family: monospace; font-size: 1.05rem; letter-spacing: 0.05em;"><?= e($o['code']) ?></strong></td>
                  <td>
                    <strong><?= e($o['title']) ?></strong>
                    <div style="font-size: 0.75rem; color: var(--text-muted);"><?= e($o['description']) ?></div>
                  </td>
                  <td>
                    <?= $o['discount_type'] === 'percentage' ? (float)$o['discount_value'] . '%' : formatPrice($o['discount_value']) ?>
                  </td>
                  <td><?= formatPrice($o['min_order_amount']) ?></td>
                  <td>
                    <span class="status-pill status-<?= $o['is_active'] ? 'delivered' : 'cancelled' ?>">
                      <?= $o['is_active'] ? 'ACTIVE' : 'INACTIVE' ?>
                    </span>
                  </td>
                  <td>
                    <a href="<?= ADMIN_URL ?>offers.php?delete=<?= (int)$o['id'] ?>" onclick="return confirm('Delete offer?');" class="btn-admin btn-admin-danger" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Delete</a>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>

        <div class="card-box">
          <h3 class="card-box-title" style="margin-bottom: 1.25rem;">Create Offer Code</h3>
          <form method="POST" action="<?= ADMIN_URL ?>offers.php">
            <?= csrf_field() ?>

            <div class="form-group">
              <label class="form-label">Promotional Code *</label>
              <input type="text" name="code" required class="form-control" placeholder="e.g. FESTIVE20" style="text-transform: uppercase;">
            </div>

            <div class="form-group">
              <label class="form-label">Title *</label>
              <input type="text" name="title" required class="form-control" placeholder="e.g. Festival Season Privilege">
            </div>

            <div class="form-group">
              <label class="form-label">Benefit Type & Value *</label>
              <div style="display: flex; gap: 0.5rem;">
                <select name="discount_type" class="form-control" style="width: 50%;">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (₹)</option>
                </select>
                <input type="number" step="0.01" name="discount_value" required class="form-control" placeholder="Value">
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Minimum Order Amount (₹)</label>
              <input type="number" step="0.01" name="min_order_amount" value="0.00" class="form-control">
            </div>

            <div class="form-group">
              <label class="form-label">Description / Offer Terms</label>
              <textarea name="description" rows="2" class="form-control"></textarea>
            </div>

            <label style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1.5rem; font-size: 0.88rem; cursor: pointer;">
              <input type="checkbox" name="is_active" value="1" checked>
              <span>Enable Promo Offer</span>
            </label>

            <button type="submit" class="btn-admin btn-admin-primary" style="width: 100%; justify-content: center;">
              Publish Offer &rarr;
            </button>
          </form>
        </div>

      </div>

    </div>
  </div>

</body>
</html>
