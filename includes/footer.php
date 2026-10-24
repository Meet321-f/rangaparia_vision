<?php
/**
 * Rangparia Vision - Site Footer
 * Bilimora, Gujarat
 */

$storeAddress = getSiteSetting('store_address', STORE_ADDRESS);
$storePhone = getSiteSetting('store_phone', STORE_PHONE);
$storeEmail = getSiteSetting('store_email', STORE_EMAIL);
$storeHours = getSiteSetting('store_hours', 'Mon - Sat: 10:00 AM - 08:30 PM | Sun: Closed');
$welcomeExcludedPages = ['login.php', 'register.php', 'checkout.php'];
$showWelcomeCard = !isLoggedIn() && !in_array(basename($_SERVER['PHP_SELF']), $welcomeExcludedPages, true);
?>

  </main> <!-- /#mainContent -->

  <!-- Quick View Modal Container -->
  <div class="modal-backdrop" id="quickViewModal" role="dialog" aria-modal="true" aria-labelledby="quickViewTitle">
    <div class="modal-card">
      <button class="modal-close-btn" id="quickViewClose" aria-label="Close modal">&times;</button>
      <div id="quickViewContent">
        <!-- Injected via AJAX -->
      </div>
    </div>
  </div>

  <?php if ($showWelcomeCard): ?>
    <aside class="welcome-card" id="welcomeCard" aria-labelledby="welcomeCardTitle" hidden>
      <button type="button" class="welcome-card-close" id="welcomeCardClose" aria-label="Dismiss welcome message">&times;</button>
      <span class="welcome-card-brand">RANGPARIA VISION</span>
      <h2 id="welcomeCardTitle">Welcome to Rangparia!</h2>
      <p>Discover eyewear that matches your style.</p>
      <div class="welcome-card-actions">
        <a class="btn btn-primary-luxe btn-sm" href="<?= BASE_URL ?>login.php">Sign In</a>
        <button type="button" class="welcome-card-dismiss" id="welcomeCardDismiss">No, Thanks</button>
      </div>
    </aside>
  <?php endif; ?>

  <!-- Section 4.L: Luxury Footer -->
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top-grid">

        <!-- Column 1: Brand Atelier & About -->
        <div class="footer-col brand-col">
          <div style="display:flex; align-items:center; gap:0.75rem; margin-bottom:1.2rem;">
            <img src="<?= BASE_URL ?>assets/images/logo/logo.svg" alt="Rangparia Vision Mark" style="width:36px; height:42px;">
            <div>
              <div style="font-family:var(--font-serif); font-size:1.4rem; font-weight:700; color:var(--color-ivory); letter-spacing:0.08em; line-height:1;">RANGPARIA</div>
              <div style="font-size:0.65rem; color:var(--color-champagne); letter-spacing:0.25em;">VISION ATELIER</div>
            </div>
          </div>
          <p>
            Established in Bilimora, Gujarat, Rangparia Opticals blends centuries of master optical craftsmanship with contemporary luxury eyewear, high-definition digital lenses, and certified clinical optometry.
          </p>
          <div style="margin-top:1.25rem;">
            <a href="<?= BASE_URL ?>about.php" class="btn btn-outline-luxe btn-sm" style="color:var(--color-ivory); border-color:var(--color-champagne);">Discover Atelier</a>
          </div>
        </div>

        <!-- Column 2: Quick Navigation -->
        <div class="footer-col">
          <h4>Navigation</h4>
          <ul class="footer-links-list">
            <li><a href="<?= BASE_URL ?>">Home</a></li>
            <li><a href="<?= BASE_URL ?>shop.php">Browse Catalog</a></li>
            <li><a href="<?= BASE_URL ?>brands.php">Brand Portfolio</a></li>
            <li><a href="<?= BASE_URL ?>appointment.php">Book Eye Exam</a></li>
            <li><a href="<?= BASE_URL ?>about.php">Our Heritage</a></li>
            <li><a href="<?= BASE_URL ?>contact.php">Atelier Location</a></li>
          </ul>
        </div>

        <!-- Column 3: Eyewear Collections -->
        <div class="footer-col">
          <h4>Collections</h4>
          <ul class="footer-links-list">
            <li><a href="<?= BASE_URL ?>shop.php?type=Eyeglasses">Prescription Frames</a></li>
            <li><a href="<?= BASE_URL ?>shop.php?type=Sunglasses">Polarized Sunglasses</a></li>
            <li><a href="<?= BASE_URL ?>shop.php?gender=Men">Men's Atelier</a></li>
            <li><a href="<?= BASE_URL ?>shop.php?gender=Women">Women's Couture</a></li>
            <li><a href="<?= BASE_URL ?>shop.php?gender=Kids">Junior Eyewear</a></li>
            <li><a href="<?= BASE_URL ?>shop.php?type=Contact+Lenses">Contact Lenses</a></li>
          </ul>
        </div>

        <!-- Column 4: Customer Care & Policies -->
        <div class="footer-col">
          <h4>Concierge & Policies</h4>
          <ul class="footer-links-list">
            <li><a href="<?= BASE_URL ?>orders.php">Track Order</a></li>
            <li><a href="<?= BASE_URL ?>wishlist.php">Saved Frames</a></li>
            <li><a href="<?= BASE_URL ?>contact.php#policies">Privacy Policy</a></li>
            <li><a href="<?= BASE_URL ?>contact.php#terms">Terms & Conditions</a></li>
            <li><a href="<?= BASE_URL ?>contact.php#shipping">Shipping & Return Policy</a></li>
            <li><a href="<?= BASE_URL ?>admin/login.php" style="color:var(--color-champagne-light); font-size:0.75rem;">Staff Atelier Portal</a></li>
          </ul>
        </div>

        <!-- Column 5: Store Address & Hours -->
        <div class="footer-col">
          <h4>Bilimora Atelier</h4>
          <div class="footer-contact-info">
            <div class="contact-line">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              <span><?= e($storeAddress) ?></span>
            </div>
            <div class="contact-line">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
              <span><a href="tel:<?= preg_replace('/[^0-9+]/', '', $storePhone) ?>"><?= e($storePhone) ?></a></span>
            </div>
            <div class="contact-line">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              <span><a href="mailto:<?= e($storeEmail) ?>"><?= e($storeEmail) ?></a></span>
            </div>
            <div class="contact-line">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              <span><?= e($storeHours) ?></span>
            </div>
          </div>
        </div>

      </div>

      <!-- Bottom Bar -->
      <div class="footer-bottom">
        <div>
          &copy; <?= date('Y') ?> Rangparia Vision (Rangparia Opticals). All Rights Reserved. Bilimora, Gujarat.
        </div>
        <div style="letter-spacing:0.05em;">
          Excellence in Precision Eyewear & Clinical Optometry
        </div>
      </div>
    </div>
  </footer>

  <!-- Pass Application Environment to JS -->
  <script>
    window.RANGPARIA = {
      baseUrl: "<?= BASE_URL ?>",
      csrfToken: "<?= csrf_token() ?>"
    };
  </script>

  <!-- Core JavaScript Modules -->
  <script src="<?= BASE_URL ?>assets/js/main.js?v=1.4"></script>
  <script src="<?= BASE_URL ?>assets/js/hero-slider.js?v=1.1"></script>
  <script src="<?= BASE_URL ?>assets/js/hero-video.js?v=1.0"></script>
  <script src="<?= BASE_URL ?>assets/js/brand-marquee.js"></script>
  <script src="<?= BASE_URL ?>assets/js/search.js"></script>
  <script src="<?= BASE_URL ?>assets/js/cart.js"></script>

</body>
</html>
