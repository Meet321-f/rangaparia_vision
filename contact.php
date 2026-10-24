<?php
/**
 * Rangparia Vision - Contact Us & Bilimora Store Atelier
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/csrf.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$sent = false;
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        setFlash('success', 'Thank you for contacting Rangparia Vision. Our Bilimora concierge team will respond promptly.');
        $sent = true;
    }
}

$pageTitle = 'Contact Bilimora Atelier & Store Concierge';
$metaDescription = 'Visit Rangparia Opticals in Bilimora, Gujarat. In-store personalized fitting, digital eye checkups, and brand portfolio inquiries.';

require_once __DIR__ . '/includes/header.php';
?>

<div style="background-color: var(--color-white); border-bottom: 1px solid var(--color-border); padding: 3rem 0; text-align: center;">
  <div class="container">
    <span class="section-tag dark">CONCIERGE & STORE ATELIER</span>
    <h1 style="font-size: 2.8rem; margin: 0.5rem 0;">Contact Rangparia Vision</h1>
    <p style="font-size: 1rem; color: #7D7570; max-width: 650px; margin: 0 auto;">
      We invite you to experience our Bilimora optical sanctuary or connect with our master opticians online.
    </p>
  </div>
</div>

<div class="container" style="padding: 4.5rem 1.5rem;">
  <div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 3.5rem; align-items: start; margin-bottom: 5rem;">
    
    <!-- Store Contact Details -->
    <div>
      <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 2.5rem; margin-bottom: 2rem;">
        <span class="section-tag dark">ATELIER DESTINATION</span>
        <h2 style="font-size: 1.8rem; margin: 0.3rem 0 1.5rem 0;">Bilimora Store</h2>

        <div style="display: flex; flex-direction: column; gap: 1.5rem; font-size: 0.92rem;">
          <div style="display: flex; gap: 1rem; align-items: flex-start;">
            <div style="width: 40px; height: 40px; background: var(--color-ivory-light); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; color: var(--color-burgundy); flex-shrink: 0;">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            </div>
            <div>
              <strong style="color: var(--color-burgundy); display: block;">Address</strong>
              <p style="color: var(--color-charcoal-light); margin-top: 0.2rem;"><?= e(getSiteSetting('store_address', STORE_ADDRESS)) ?></p>
            </div>
          </div>

          <div style="display: flex; gap: 1rem; align-items: flex-start;">
            <div style="width: 40px; height: 40px; background: var(--color-ivory-light); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; color: var(--color-burgundy); flex-shrink: 0;">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            </div>
            <div>
              <strong style="color: var(--color-burgundy); display: block;">Telephone Concierge</strong>
              <p style="color: var(--color-charcoal-light); margin-top: 0.2rem;">
                <a href="tel:<?= preg_replace('/[^0-9+]/', '', STORE_PHONE) ?>" style="font-weight: 600; color: var(--color-burgundy);"><?= e(getSiteSetting('store_phone', STORE_PHONE)) ?></a>
              </p>
            </div>
          </div>

          <div style="display: flex; gap: 1rem; align-items: flex-start;">
            <div style="width: 40px; height: 40px; background: var(--color-ivory-light); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; color: var(--color-burgundy); flex-shrink: 0;">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            </div>
            <div>
              <strong style="color: var(--color-burgundy); display: block;">Electronic Mail</strong>
              <p style="color: var(--color-charcoal-light); margin-top: 0.2rem;">
                <a href="mailto:<?= e(STORE_EMAIL) ?>" style="color: var(--color-burgundy);"><?= e(getSiteSetting('store_email', STORE_EMAIL)) ?></a>
              </p>
            </div>
          </div>

          <div style="display: flex; gap: 1rem; align-items: flex-start;">
            <div style="width: 40px; height: 40px; background: var(--color-ivory-light); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; color: var(--color-burgundy); flex-shrink: 0;">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
            <div>
              <strong style="color: var(--color-burgundy); display: block;">Atelier Hours</strong>
              <p style="color: var(--color-charcoal-light); margin-top: 0.2rem;"><?= e(getSiteSetting('store_hours', 'Mon - Sat: 10:00 AM - 08:30 PM | Sunday: Closed')) ?></p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Contact Inquiry Form -->
    <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 2.5rem; box-shadow: var(--shadow-sm);">
      <span class="section-tag dark">INQUIRY FORM</span>
      <h2 style="font-size: 1.8rem; margin: 0.3rem 0 1.5rem 0;">Send Us a Message</h2>

      <form method="POST" action="<?= BASE_URL ?>contact.php">
        <?= csrf_field() ?>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Your Name *</label>
            <input type="text" name="name" required style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Phone *</label>
            <input type="tel" name="phone" required style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
        </div>

        <div style="margin-bottom: 1.25rem;">
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Email Address *</label>
          <input type="email" name="email" required style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
        </div>

        <div style="margin-bottom: 1.75rem;">
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">How May We Assist You? *</label>
          <textarea name="message" rows="4" required placeholder="Tell us about specific brand models, lens requirements, or feedback..." style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;"></textarea>
        </div>

        <button type="submit" class="btn btn-primary-luxe" style="padding: 0.9rem 2.2rem;">
          Submit Message &rarr;
        </button>
      </form>
    </div>

  </div>

  <!-- Store Policies Section -->
  <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 3rem; margin-top: 3rem;">
    <div style="border-bottom: 2px solid var(--color-champagne); padding-bottom: 0.75rem; margin-bottom: 2rem;">
      <h2 style="font-size: 1.8rem;">Store Policies & Standards</h2>
    </div>

    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5rem;">
      <!-- Policy 1 -->
      <div id="policies">
        <h3 style="font-size: 1.2rem; color: var(--color-burgundy); margin-bottom: 0.75rem;">Privacy Policy</h3>
        <p style="font-size: 0.85rem; color: var(--color-charcoal-light); line-height: 1.7;">
          Your personal data, medical optical prescriptions, and contact details are handled with strict confidentiality. Rangparia Vision will never sell or disclose your records to third parties without your explicit consent.
        </p>
      </div>

      <!-- Policy 2 -->
      <div id="terms">
        <h3 style="font-size: 1.2rem; color: var(--color-burgundy); margin-bottom: 0.75rem;">Terms & Conditions</h3>
        <p style="font-size: 0.85rem; color: var(--color-charcoal-light); line-height: 1.7;">
          All frames sold by Rangparia Opticals are genuine, authorized designer products. Custom prescription lenses are crafted precisely to optometrist specifications and undergoes stringent dual-inspector quality checks.
        </p>
      </div>

      <!-- Policy 3 -->
      <div id="shipping">
        <h3 style="font-size: 1.2rem; color: var(--color-burgundy); margin-bottom: 0.75rem;">Shipping & Returns</h3>
        <p style="font-size: 0.85rem; color: var(--color-charcoal-light); line-height: 1.7;">
          We offer insured delivery across Gujarat and India. Eyewear frames in original condition may be returned or exchanged within 7 days. In-store fitting adjustments are always complimentary.
        </p>
      </div>
    </div>
  </div>

</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
