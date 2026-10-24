<?php
/**
 * Rangparia Vision - Database Auto-Installer / Setup Helper
 * Bilimora, Gujarat
 */

require_once __DIR__ . '/../config/config.php';

$sqlFile = ROOT_PATH . 'database' . DIRECTORY_SEPARATOR . 'rangparia_opticals.sql';
$success = false;
$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        // Connect to MySQL server without selecting database first
        $pdo = new PDO("mysql:host=" . DB_HOST . ";charset=" . DB_CHARSET, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
        ]);

        if (!file_exists($sqlFile)) {
            throw new Exception("SQL schema file not found at: " . $sqlFile);
        }

        $sqlContent = file_get_contents($sqlFile);
        
        // Execute multi-query SQL
        $pdo->exec($sqlContent);

        // Ensure runtime-accurate bcrypt hash for Admin@123
        $adminHash = password_hash('Admin@123', PASSWORD_BCRYPT);
        $pdo->prepare("UPDATE `rangparia_opticals`.`admin_users` SET `password_hash` = ? WHERE `username` = 'admin'")->execute([$adminHash]);

        $success = true;
        $message = "Database 'rangparia_opticals' and all 14 tables with seed data have been successfully imported!";
    } catch (Exception $e) {
        $success = false;
        $message = "Setup error: " . $e->getMessage();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Database Setup & Migration — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/style.css">
  <style>
    body { background-color: #F6F1E9; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 2rem; font-family: sans-serif; }
    .setup-card { background: #FFFFFF; border: 1px solid #E5DBD2; border-radius: 8px; max-width: 600px; width: 100%; padding: 3rem; box-shadow: 0 10px 30px rgba(74,24,39,0.1); }
  </style>
</head>
<body>

  <div class="setup-card">
    <div style="text-align: center; margin-bottom: 2rem;">
      <img src="<?= BASE_URL ?>assets/images/logo/logo.svg" alt="Rangparia Vision" style="width: 50px; height: 60px; margin: 0 auto 1rem auto;">
      <h1 style="font-family: 'Cormorant Garamond', serif; font-size: 2.2rem; color: #4A1827; margin: 0;">RANGPARIA VISION</h1>
      <p style="color: #7D7570; font-size: 0.9rem; margin-top: 0.3rem;">XAMPP Database Setup & Seeder</p>
    </div>

    <?php if (!empty($message)): ?>
      <div style="background: <?= $success ? '#EDF7ED' : '#FDEDED' ?>; border-left: 4px solid <?= $success ? '#2E7D32' : '#D32F2F' ?>; padding: 1rem 1.25rem; margin-bottom: 1.5rem; border-radius: 4px; font-size: 0.9rem; color: <?= $success ? '#1E4620' : '#5F2120' ?>;">
        <strong><?= $success ? 'Success!' : 'Notice:' ?></strong> <?= e($message) ?>
      </div>

      <?php if ($success): ?>
        <div style="display: flex; gap: 1rem; margin-top: 2rem;">
          <a href="<?= BASE_URL ?>" class="btn btn-primary-luxe" style="flex: 1; text-align: center;">Visit Storefront &rarr;</a>
          <a href="<?= ADMIN_URL ?>login.php" class="btn btn-outline-luxe" style="flex: 1; text-align: center;">Staff Portal &rarr;</a>
        </div>
      <?php endif; ?>
    <?php endif; ?>

    <?php if (!$success): ?>
      <p style="color: #4A4A4A; font-size: 0.92rem; line-height: 1.6; margin-bottom: 1.5rem;">
        Click the button below to automatically initialize the <code>rangparia_opticals</code> database, generate all relational tables, and seed initial brands, categories, hero slides, and products.
      </p>

      <div style="background: #FAF8F5; border: 1px solid #E5DBD2; border-radius: 6px; padding: 1rem; margin-bottom: 1.5rem; font-size: 0.82rem; color: #7D7570;">
        <div><strong>Host:</strong> localhost</div>
        <div><strong>Database:</strong> rangparia_opticals</div>
        <div><strong>User:</strong> root (default XAMPP)</div>
        <div><strong>Schema:</strong> database/rangparia_opticals.sql</div>
      </div>

      <form method="POST">
        <button type="submit" class="btn btn-primary-luxe" style="width: 100%; padding: 1rem; font-size: 1rem; cursor: pointer;">
          Run Database Initialization & Seeding &rarr;
        </button>
      </form>
    <?php endif; ?>

  </div>

</body>
</html>
