<?php
/**
 * Rangparia Vision - Customer Registration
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
        $result = registerUser($_POST);
        if ($result['success']) {
            unset($_SESSION['auth_redirect']);
            setFlash('success', 'Your account has been created successfully. Welcome to Rangparia Vision!');
            header('Location: ' . $redirectTarget);
            exit;
        } else {
            $error = $result['error'] ?? 'Registration failed. Please verify your details.';
        }
    }
}

$pageTitle = 'Create Account — Rangparia Vision';
require_once __DIR__ . '/includes/auth_header.php';
?>

<div class="container auth-container auth-container-register">
  <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 3rem 2.5rem; box-shadow: var(--shadow-sm);">
    
    <div style="text-align: center; margin-bottom: 2rem;">
      <span class="section-tag dark">BECOME A PATRON</span>
      <h1 style="font-size: 2.2rem; margin: 0.2rem 0;">Create Account</h1>
      <p style="font-size: 0.85rem; color: #7D7570;">Join Rangparia Vision for personalized optical consultations and seamless orders.</p>
    </div>

    <?php if (!empty($error)): ?>
      <div style="background: #FDEDED; border: 1px solid var(--color-danger); border-radius: var(--radius-sm); padding: 0.85rem 1.2rem; color: #5F2120; font-size: 0.85rem; margin-bottom: 1.5rem;">
        <?= e($error) ?>
      </div>
    <?php endif; ?>

    <form method="POST" action="<?= BASE_URL ?>register.php">
      <?= csrf_field() ?>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.25rem;">
        <div>
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">First Name *</label>
          <input type="text" name="first_name" required value="<?= e($_POST['first_name'] ?? '') ?>" style="width: 100%; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
        </div>
        <div>
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Last Name *</label>
          <input type="text" name="last_name" required value="<?= e($_POST['last_name'] ?? '') ?>" style="width: 100%; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
        </div>
      </div>

      <div style="margin-bottom: 1.25rem;">
        <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Email Address *</label>
        <input type="email" name="email" required value="<?= e($_POST['email'] ?? '') ?>" placeholder="name@domain.com" style="width: 100%; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
      </div>

      <div style="margin-bottom: 1.25rem;">
        <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Phone Number</label>
        <input type="tel" name="phone" value="<?= e($_POST['phone'] ?? '') ?>" placeholder="+91 98251 00000" style="width: 100%; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
      </div>

      <div style="margin-bottom: 1.75rem;">
        <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Password (Min. 6 Characters) *</label>
        <input type="password" name="password" required minlength="6" placeholder="••••••••" style="width: 100%; padding: 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
      </div>

      <button type="submit" class="btn btn-primary-luxe" style="width: 100%; padding: 1rem; font-size: 0.95rem;">
        Create Your Account &rarr;
      </button>
    </form>

    <div style="margin-top: 2rem; text-align: center; border-top: 1px solid var(--color-border); padding-top: 1.5rem; font-size: 0.85rem; color: #7D7570;">
      Already hold an account? <a href="<?= BASE_URL ?>login.php" style="color: var(--color-burgundy); font-weight: 600;">Sign in here</a>
    </div>
    <p class="auth-return"><a href="<?= BASE_URL ?>">&larr; Return to shopping</a></p>

  </div>
</div>

<?php require_once __DIR__ . '/includes/auth_footer.php'; ?>
