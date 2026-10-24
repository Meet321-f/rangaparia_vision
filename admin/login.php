<?php
/**
 * Rangparia Vision - Admin Secure Login
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

if (isAdminLoggedIn()) {
    header('Location: ' . ADMIN_URL . 'dashboard.php');
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        $error = 'Security session expired. Please retry.';
    } else {
        $usernameOrEmail = trim($_POST['username'] ?? '');
        $password        = $_POST['password'] ?? '';

        if (empty($usernameOrEmail) || empty($password)) {
            $error = 'Please provide both administrator username/email and password.';
        } elseif (attemptAdminLogin($usernameOrEmail, $password)) {
            header('Location: ' . ADMIN_URL . 'dashboard.php');
            exit;
        } else {
            $dbErr = Database::getError();
            if ($dbErr) {
                $error = 'Database Connection Notice: ' . $dbErr . '. Please verify MySQL is running in XAMPP.';
            } else {
                $error = 'Invalid administrative credentials or account suspended.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Staff Atelier Portal | Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-login">

  <div class="admin-login-card">
    
    <div class="admin-login-rule"></div>

    <div class="admin-login-brand">
      <img src="<?= BASE_URL ?>assets/images/logo/logo.svg" alt="Rangparia Vision">
      <h2>RANGPARIA VISION</h2>
      <div>MANAGEMENT PORTAL</div>
    </div>

    <?php if (!empty($error)): ?>
      <div class="admin-login-error">
        <?= e($error) ?>
      </div>
    <?php endif; ?>

    <form method="POST" action="<?= ADMIN_URL ?>login.php">
      <?= csrf_field() ?>

      <div class="form-group">
        <label class="form-label">Username or Administrator Email</label>
        <input type="text" name="username" class="form-control" required autocomplete="username" value="<?= e($_POST['username'] ?? '') ?>" placeholder="admin">
      </div>

      <div class="form-group" style="margin-bottom: 1.85rem;">
        <label class="form-label">Password</label>
        <input type="password" name="password" class="form-control" required autocomplete="current-password" placeholder="••••••••">
      </div>

      <button type="submit" class="btn-admin btn-admin-primary admin-login-submit">
        Sign In to Management Portal &rarr;
      </button>
    </form>

    <div class="admin-login-footer">
      Rangparia Opticals, Bilimora • Authorized Personnel Only
    </div>

  </div>

</body>
</html>
