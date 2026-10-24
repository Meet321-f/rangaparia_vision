<?php
/**
 * Rangparia Vision - 404 Page Not Found
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

http_response_code(404);
$pageTitle = 'Page Not Found — Rangparia Vision';
require_once __DIR__ . '/includes/header.php';
?>

<div class="container" style="padding: 6rem 1.5rem; text-align: center;">
  <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 4rem 2rem; max-width: 650px; margin: 0 auto; box-shadow: var(--shadow-sm);">
    <span class="section-tag dark">ERROR 404</span>
    <h1 style="font-size: 3rem; margin: 0.5rem 0;">Optical Path Not Found</h1>
    <p style="color: #7D7570; font-size: 1rem; line-height: 1.7; margin-bottom: 2rem;">
      The frame or page you are seeking seems to have moved or is no longer available in our active atelier catalog.
    </p>
    <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
      <a href="<?= BASE_URL ?>" class="btn btn-primary-luxe">Return to Homepage</a>
      <a href="<?= BASE_URL ?>shop.php" class="btn btn-outline-luxe">Browse All Eyewear</a>
    </div>
  </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
