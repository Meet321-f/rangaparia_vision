<?php
/**
 * Rangparia Vision - Admin Site & Store Settings
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $settingsToSave = [
            'store_address'           => trim($_POST['store_address'] ?? ''),
            'store_phone'             => trim($_POST['store_phone'] ?? ''),
            'store_email'             => trim($_POST['store_email'] ?? ''),
            'store_hours'             => trim($_POST['store_hours'] ?? ''),
            'hero_slide_interval'     => trim($_POST['hero_slide_interval'] ?? '3500'),
            'free_shipping_threshold' => trim($_POST['free_shipping_threshold'] ?? '1999')
        ];

        $stmt = $db->prepare("INSERT INTO site_settings (setting_key, setting_value, setting_group) VALUES (?, ?, 'general') ON DUPLICATE KEY UPDATE setting_value = ?");
        foreach ($settingsToSave as $k => $v) {
            $stmt->execute([$k, $v, $v]);
        }

        setFlash('success', 'Atelier settings saved successfully.');
    }
    header('Location: ' . ADMIN_URL . 'settings.php');
    exit;
}

$address   = getSiteSetting('store_address', STORE_ADDRESS);
$phone     = getSiteSetting('store_phone', STORE_PHONE);
$email     = getSiteSetting('store_email', STORE_EMAIL);
$hours     = getSiteSetting('store_hours', 'Mon - Sat: 10:00 AM - 08:30 PM | Sunday: Closed');
$interval  = getSiteSetting('hero_slide_interval', '3500');
$threshold = getSiteSetting('free_shipping_threshold', '1999');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Settings — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Atelier & System Settings</h1>
        <p>Bilimora store contact coordinates, dispatch rules, and display parameters</p>
      </div>
    </header>

    <div class="admin-content-body" style="max-width: 800px;">
      
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <div class="card-box">
        <h3 class="card-box-title" style="margin-bottom: 1.5rem;">Store Profile & Contact Coordinates</h3>

        <form method="POST" action="<?= ADMIN_URL ?>settings.php">
          <?= csrf_field() ?>

          <div class="form-group">
            <label class="form-label">Bilimora Store Physical Address</label>
            <textarea name="store_address" rows="2" class="form-control"><?= e($address) ?></textarea>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem;">
            <div class="form-group">
              <label class="form-label">Store Telephone / Helpline</label>
              <input type="text" name="store_phone" class="form-control" value="<?= e($phone) ?>">
            </div>

            <div class="form-group">
              <label class="form-label">Official Store Email</label>
              <input type="email" name="store_email" class="form-control" value="<?= e($email) ?>">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Clinic & Atelier Business Hours</label>
            <input type="text" name="store_hours" class="form-control" value="<?= e($hours) ?>">
          </div>

          <div style="border-top: 1px solid var(--admin-border); margin: 2rem 0; padding-top: 1.5rem;">
            <h4 style="margin-bottom: 1rem;">E-Commerce & Carousel Tuning</h4>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem;">
              <div class="form-group">
                <label class="form-label">Free Shipping Minimum Threshold (₹)</label>
                <input type="number" step="1" name="free_shipping_threshold" class="form-control" value="<?= (int)$threshold ?>">
              </div>

              <div class="form-group">
                <label class="form-label">Hero Slider Transition Interval (ms)</label>
                <input type="number" step="250" name="hero_slide_interval" class="form-control" value="<?= (int)$interval ?>">
              </div>
            </div>
          </div>

          <button type="submit" class="btn-admin btn-admin-primary" style="padding: 0.85rem 2rem;">
            Save Atelier Settings &rarr;
          </button>
        </form>
      </div>

    </div>
  </div>

</body>
</html>
