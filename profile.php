<?php
/**
 * Rangparia Vision - Customer Profile
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/csrf.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

requireLogin(BASE_URL . 'profile.php');

$currentUser = getCurrentUser();
$userId = (int)$currentUser['id'];
$db = getDB();

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        $error = 'Security session expired. Please retry.';
    } else {
        $firstName    = trim($_POST['first_name'] ?? '');
        $lastName     = trim($_POST['last_name'] ?? '');
        $phone        = trim($_POST['phone'] ?? '');
        $addressLine1 = trim($_POST['address_line1'] ?? '');
        $addressLine2 = trim($_POST['address_line2'] ?? '');
        $city         = trim($_POST['city'] ?? '');
        $state        = trim($_POST['state'] ?? 'Gujarat');
        $postalCode   = trim($_POST['postal_code'] ?? '');

        if (empty($firstName) || empty($lastName)) {
            $error = 'First name and last name are required.';
        } else {
            try {
                $stmt = $db->prepare("
                    UPDATE users 
                    SET first_name = ?, last_name = ?, phone = ?, address_line1 = ?, address_line2 = ?, city = ?, state = ?, postal_code = ?
                    WHERE id = ?
                ");
                $stmt->execute([
                    $firstName, $lastName, $phone, $addressLine1, $addressLine2, $city, $state, $postalCode, $userId
                ]);
                $message = 'Your profile details have been updated.';
                $currentUser = getCurrentUser(); // Refresh
            } catch (PDOException $e) {
                $error = 'Update failed: ' . $e->getMessage();
            }
        }
    }
}

$pageTitle = 'My Profile — Rangparia Vision';
require_once __DIR__ . '/includes/header.php';
?>

<section class="commerce-page-hero account-page-hero">
  <div class="container">
    <span class="section-tag dark">CONCIERGE PROFILE</span>
    <h1 style="font-size: 2.4rem; margin: 0.3rem 0;">My Account</h1>
  </div>
</section>

<main class="container account-page-shell">
  <div class="account-page-layout" style="display: grid; grid-template-columns: 240px 1fr; gap: 3rem; align-items: start;">
    
    <!-- Account Nav -->
    <aside class="account-nav-card" style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.5rem;">
      <div style="padding-bottom: 1rem; border-bottom: 1px solid var(--color-border); margin-bottom: 1rem;">
        <strong style="font-size: 1.05rem; color: var(--color-burgundy);"><?= e($currentUser['first_name'] . ' ' . $currentUser['last_name']) ?></strong>
        <div style="font-size: 0.78rem; color: #7D7570; word-break: break-all;"><?= e($currentUser['email']) ?></div>
      </div>
      <ul style="display: flex; flex-direction: column; gap: 0.65rem; font-size: 0.88rem;">
        <li><a href="<?= BASE_URL ?>profile.php" style="font-weight: 600; color: var(--color-burgundy);">My Profile Details</a></li>
        <li><a href="<?= BASE_URL ?>orders.php" style="color: var(--color-charcoal);">Order History</a></li>
        <li><a href="<?= BASE_URL ?>appointment.php" style="color: var(--color-charcoal);">Eye Check-up Bookings</a></li>
        <li><a href="<?= BASE_URL ?>wishlist.php" style="color: var(--color-charcoal);">Saved Frames</a></li>
        <li style="border-top: 1px solid var(--color-ivory); padding-top: 0.65rem;"><a href="<?= BASE_URL ?>logout.php" style="color: var(--color-danger);">Sign Out</a></li>
      </ul>
    </aside>

    <!-- Profile Form -->
    <div class="account-form-card" style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 2.5rem;">
      <h3 style="font-size: 1.4rem; border-bottom: 1px solid var(--color-border); padding-bottom: 1rem; margin-bottom: 1.75rem;">Personal & Delivery Details</h3>

      <?php if (!empty($message)): ?>
        <div style="background: #EDF7ED; border: 1px solid var(--color-success); border-radius: var(--radius-sm); padding: 0.85rem 1.2rem; color: #1E4620; font-size: 0.88rem; margin-bottom: 1.5rem;">
          <?= e($message) ?>
        </div>
      <?php endif; ?>

      <?php if (!empty($error)): ?>
        <div style="background: #FDEDED; border: 1px solid var(--color-danger); border-radius: var(--radius-sm); padding: 0.85rem 1.2rem; color: #5F2120; font-size: 0.88rem; margin-bottom: 1.5rem;">
          <?= e($error) ?>
        </div>
      <?php endif; ?>

      <form method="POST" action="<?= BASE_URL ?>profile.php">
        <?= csrf_field() ?>

        <div class="profile-form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">First Name *</label>
            <input type="text" name="first_name" required value="<?= e($currentUser['first_name']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Last Name *</label>
            <input type="text" name="last_name" required value="<?= e($currentUser['last_name']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
        </div>

        <div class="profile-form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Email Address (Read Only)</label>
            <input type="email" value="<?= e($currentUser['email']) ?>" readonly style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem; background: var(--color-ivory-light); color: #7D7570;">
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Phone Number</label>
            <input type="tel" name="phone" value="<?= e($currentUser['phone']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
        </div>

        <div style="margin-bottom: 1.25rem;">
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Default Shipping Address (Line 1)</label>
          <input type="text" name="address_line1" value="<?= e($currentUser['address_line1']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
        </div>

        <div style="margin-bottom: 1.25rem;">
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Address (Line 2 / Landmark)</label>
          <input type="text" name="address_line2" value="<?= e($currentUser['address_line2']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
        </div>

        <div class="profile-form-row profile-form-row--three" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.25rem; margin-bottom: 2rem;">
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">City</label>
            <input type="text" name="city" value="<?= e($currentUser['city']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">State</label>
            <input type="text" name="state" value="<?= e($currentUser['state'] ?: 'Gujarat') ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Postal PIN Code</label>
            <input type="text" name="postal_code" value="<?= e($currentUser['postal_code']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
        </div>

        <button type="submit" class="btn btn-primary-luxe" style="padding: 0.85rem 2rem;">Save Changes</button>
      </form>
    </div>

  </div>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
