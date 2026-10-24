<?php
/**
 * Rangparia Vision - Eye Examination Appointment Booking
 * Bilimora Atelier Clinic
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/csrf.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$currentUser = getCurrentUser();
$db = getDB();

$myAppointments = [];
if ($currentUser && $db) {
    try {
        $stmt = $db->prepare("SELECT * FROM appointments WHERE user_id = ? ORDER BY appointment_date DESC, id DESC");
        $stmt->execute([(int)$currentUser['id']]);
        $myAppointments = $stmt->fetchAll();
    } catch (PDOException $e) {
        $myAppointments = [];
    }
}

$pageTitle = 'Eye Examination Appointment | Bilimora Clinic';
$metaDescription = 'Schedule a comprehensive clinical eye examination, contact lens fitting, or pediatric vision checkup at Rangparia Vision in Bilimora, Gujarat.';

require_once __DIR__ . '/includes/header.php';
?>

<section class="appointment-page-hero">
  <div class="container">
    <span class="appointment-eyebrow">YOUR EYE HEALTH MATTERS</span>
    <h1>Your Vision Deserves Expert Care</h1>
    <p>
      Choose a convenient time for your eye check-up at Rangparia Opticals. Our team is here to help you see clearly and comfortably.
    </p>
  </div>
</section>

<main class="container appointment-page-shell">
  <div id="services" class="appointment-layout-grid appointment-booking-layout">
    
    <!-- Booking Form or Login Prompt -->
    <div>
      <?php if ($currentUser): ?>
        <div class="appointment-form-card">
          <span class="appointment-form-kicker">BOOK AN APPOINTMENT</span>
          <h2>Reserve your preferred time</h2>
          <p class="appointment-form-intro">Fill in your details and we will record your preferred appointment time.</p>

          <form method="POST" action="<?= BASE_URL ?>actions/appointment-create.php">
            <?= csrf_field() ?>

            <div class="form-row-2col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Full Name *</label>
                <input type="text" name="full_name" required value="<?= e($currentUser['first_name'] . ' ' . $currentUser['last_name']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
              </div>
              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Contact Phone *</label>
                <input type="tel" name="phone" required value="<?= e($currentUser['phone'] ?? '') ?>" placeholder="+91 98251 00000" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
              </div>
            </div>

            <div style="margin-bottom: 1.25rem;">
              <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Email *</label>
              <input type="email" name="email" required value="<?= e($currentUser['email']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
            </div>

            <div class="form-row-2col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Preferred Date *</label>
                <input type="date" name="appointment_date" required min="<?= date('Y-m-d') ?>" value="<?= date('Y-m-d', strtotime('+1 day')) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem; background: var(--color-ivory-light);">
              </div>
              <div>
                <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Preferred Time Slot *</label>
                <select name="preferred_time" required style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem; background: var(--color-ivory-light);">
                  <option value="Morning: 10:30 AM - 12:00 PM">Morning: 10:30 AM - 12:00 PM</option>
                  <option value="Afternoon: 01:00 PM - 03:00 PM">Afternoon: 01:00 PM - 03:00 PM</option>
                  <option value="Evening: 04:30 PM - 06:30 PM">Evening: 04:30 PM - 06:30 PM</option>
                  <option value="Late Evening: 07:00 PM - 08:15 PM">Late Evening: 07:00 PM - 08:15 PM</option>
                </select>
              </div>
            </div>

            <div style="margin-bottom: 1.25rem;">
              <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">What can we help with? *</label>
              <select name="service_type" required style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem; background: var(--color-ivory-light);">
                <option value="Comprehensive Eye Exam">Eye check-up</option>
                <option value="Contact Lens Fitting">Contact lens assistance</option>
                <option value="Children Vision Check">Children's vision check</option>
                <option value="Computer Vision Strain Consultation">Screen-related eye discomfort</option>
                <option value="Retinal Evaluation">Vision consultation</option>
              </select>
            </div>

            <div style="margin-bottom: 1.75rem;">
              <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; margin-bottom: 0.4rem;">Anything you would like us to know? <span>(Optional)</span></label>
              <textarea name="notes" rows="3" placeholder="Please mention any blurriness, headache, current power, or optical history" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.88rem;"></textarea>
            </div>

            <button type="submit" class="btn btn-primary-luxe" style="width: 100%; padding: 1.1rem; font-size: 0.95rem;">
              BOOK YOUR EYE CHECK-UP &rarr;
            </button>
          </form>
        </div>
      <?php else: ?>
        <!-- Login Requirement Notice -->
        <div class="appointment-login-card">
          <div style="width: 60px; height: 60px; background: var(--color-soft-blush); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem auto; color: var(--color-burgundy);">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </div>
          <span class="appointment-form-kicker">BOOK AN APPOINTMENT</span>
          <h2 style="font-size: 1.8rem; margin: 0.4rem 0 1rem 0;">Sign in to reserve your time</h2>
          <p style="color: #7D7570; font-size: 0.95rem; line-height: 1.6; max-width: 460px; margin: 0 auto 2rem auto;">
            Sign in or create an account to book and keep track of your appointment.
          </p>
          <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
            <a href="<?= BASE_URL ?>login.php" class="btn btn-primary-luxe">Sign In to Book</a>
            <a href="<?= BASE_URL ?>register.php" class="btn btn-outline-luxe">Create New Account</a>
          </div>
        </div>
      <?php endif; ?>

      <!-- Previous Appointments for current user -->
      <?php if (!empty($myAppointments)): ?>
        <div style="margin-top: 3.5rem;">
          <h3 style="font-size: 1.4rem; margin-bottom: 1.25rem;">Your Scheduled Appointments</h3>
          <div style="display: flex; flex-direction: column; gap: 1rem;">
            <?php foreach ($myAppointments as $apt): ?>
              <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.25rem 1.75rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                <div>
                  <span style="font-size: 0.75rem; color: #7D7570; text-transform: uppercase;">Reference: <?= e($apt['appointment_number']) ?></span>
                  <h4 style="font-size: 1.05rem; margin: 0.2rem 0;"><?= e($apt['service_type']) ?></h4>
                  <div style="font-size: 0.85rem; color: var(--color-burgundy); font-weight: 600;">
                    <?= date('d M Y', strtotime($apt['appointment_date'])) ?> • <?= e($apt['preferred_time']) ?>
                  </div>
                </div>
                <div>
                  <span class="badge" style="background-color: <?= $apt['status'] === 'confirmed' ? 'var(--color-success)' : 'var(--color-warning)' ?>; color:#FFF;">
                    <?= strtoupper(e($apt['status'])) ?>
                  </span>
                </div>
              </div>
            <?php endforeach; ?>
          </div>
        </div>
      <?php endif; ?>
    </div>

    <!-- Atelier Clinical Information & Clinic Imagery -->
    <aside class="appointment-side-panel">
      <div class="appointment-care-card">
        <span class="appointment-form-kicker">THE RANGPARIA EXPERIENCE</span>
        <h3 style="font-size: 1.4rem; color: var(--color-burgundy); margin-bottom: 1.25rem;">Care designed around you</h3>
        
        <div style="display: flex; flex-direction: column; gap: 1.5rem; font-size: 0.9rem;">
          <div>
            <strong style="color: var(--color-charcoal); display: block; margin-bottom: 0.25rem;">Professional eye check-up</strong>
            <p style="color: #7D7570; line-height: 1.6;">Share your vision needs with our optical team during your visit.</p>
          </div>

          <div>
            <strong style="color: var(--color-charcoal); display: block; margin-bottom: 0.25rem;">Convenient scheduling</strong>
            <p style="color: #7D7570; line-height: 1.6;">Select the date and time that works best for you.</p>
          </div>

          <div>
            <strong style="color: var(--color-charcoal); display: block; margin-bottom: 0.25rem;">Personalised optical assistance</strong>
            <p style="color: #7D7570; line-height: 1.6;">Get guidance for frames, lenses, and your optical preferences.</p>
          </div>
        </div>
      </div>

      <!-- Bilimora Store Hours & Location Card -->
      <div class="appointment-visit-card">
        <span class="appointment-form-kicker">VISIT RANGPARIA</span>
        <h3 style="font-size: 1.4rem; color: var(--color-champagne); margin: 0.4rem 0 1rem 0;">Store contact & hours</h3>
        <p style="color: var(--color-soft-blush); font-size: 0.88rem; line-height: 1.7; margin-bottom: 1.5rem;">
          Rangparia Opticals<br>
          <?= e(getSiteSetting('store_address', STORE_ADDRESS)) ?>
        </p>

        <div style="border-top: 1px solid rgba(199, 169, 138, 0.3); padding-top: 1rem; font-size: 0.85rem; color: var(--color-soft-blush); line-height: 1.8;">
          <div><strong>Consultation Days:</strong> Mon - Sat</div>
          <div><strong>Clinic Timings:</strong> 10:30 AM - 08:00 PM</div>
          <div><strong>Appointment Helpline:</strong> <?= e(getSiteSetting('store_phone', STORE_PHONE)) ?></div>
        </div>
      </div>
    </aside>

  </div>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
