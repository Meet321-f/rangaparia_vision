<?php
/**
 * Rangparia Vision - Customer Login
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/csrf.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

if (isLoggedIn()) {
    header('Location: ' . BASE_URL . 'profile.php');
    exit;
}

$error = '';
$redirectTarget = $_SESSION['auth_redirect'] ?? BASE_URL;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        $error = 'Security session expired. Please retry.';
    } else {
        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';

        if (empty($email) || empty($password)) {
            $error = 'Please enter both your email address and password.';
        } elseif (attemptUserLogin($email, $password)) {
            unset($_SESSION['auth_redirect']);
            setFlash('success', 'Welcome back to Rangparia Vision.');
            header('Location: ' . $redirectTarget);
            exit;
        } else {
            $error = 'Invalid email credentials or inactive account.';
        }
    }
}

$pageTitle = 'Sign In — Rangparia Vision';
require_once __DIR__ . '/includes/auth_header.php';
?>

<div class="container auth-container">
  <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 3rem 2.5rem; box-shadow: var(--shadow-sm);">
    
    <div style="text-align: center; margin-bottom: 2rem;">
      <span class="section-tag dark">ATELIER PRIVILEGE</span>
      <h1 style="font-size: 2.2rem; margin: 0.2rem 0;">Sign In</h1>
      <p style="font-size: 0.85rem; color: #7D7570;">Access your saved frames, bespoke prescriptions, and order history.</p>
    </div>

    <?php if (!empty($error)): ?>
      <div style="background: #FDEDED; border: 1px solid var(--color-danger); border-radius: var(--radius-sm); padding: 0.85rem 1.2rem; color: #5F2120; font-size: 0.85rem; margin-bottom: 1.5rem;">
        <?= e($error) ?>
      </div>
    <?php endif; ?>

    <form method="POST" action="<?= BASE_URL ?>login.php">
      <?= csrf_field() ?>

      <div style="margin-bottom: 1.25rem;">
        <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Email Address</label>
        <input type="email" name="email" required autocomplete="email" value="<?= e($_POST['email'] ?? '') ?>" placeholder="name@domain.com" style="width: 100%; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
      </div>

      <div style="margin-bottom: 1.5rem;">
        <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Password</label>
        <input type="password" name="password" required autocomplete="current-password" placeholder="••••••••" style="width: 100%; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
      </div>

      <button type="submit" class="btn btn-primary-luxe" style="width: 100%; padding: 1rem; font-size: 0.95rem;">
        Sign In to Your Account
      </button>
    </form>

    <div style="margin-top: 2rem; text-align: center; border-top: 1px solid var(--color-border); padding-top: 1.5rem; font-size: 0.85rem; color: #7D7570;">
      New to Rangparia Vision? <a href="<?= BASE_URL ?>register.php" style="color: var(--color-burgundy); font-weight: 600;">Create an account</a>
    </div>
    <p class="auth-return"><a href="<?= BASE_URL ?>">&larr; Return to shopping</a></p>

  </div>
</div>

<?php require_once __DIR__ . '/includes/auth_footer.php'; ?>
