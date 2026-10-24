<?php
/**
 * Rangparia Vision - About the Atelier
 * Bilimora, Gujarat
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pageTitle = 'Our Heritage & Optical Atelier | Rangparia Vision';
$metaDescription = 'Discover the legacy of Rangparia Opticals in Bilimora, Gujarat — dedicated to bespoke craftsmanship, master ophthalmic optometry, and genuine luxury eyewear.';

require_once __DIR__ . '/includes/header.php';
?>

<div style="background-color: var(--color-white); border-bottom: 1px solid var(--color-border); padding: 4rem 0; text-align: center;">
  <div class="container" style="max-width: 800px;">
    <span class="section-tag dark">BILIMORA OPTICAL HERITAGE</span>
    <h1 style="font-size: 3.2rem; margin: 0.5rem 0 1rem 0;">The Art of Clear Vision</h1>
    <p style="font-size: 1.1rem; color: #7D7570; line-height: 1.8;">
      Founded in Bilimora, Gujarat, Rangparia Opticals was built upon a singular philosophy: that eyewear should never be a compromise between clinical vision precision and personal distinction.
    </p>
  </div>
</div>

<div class="container" style="padding: 5rem 1.5rem; max-width: 900px; margin: 0 auto;">
  <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 3.5rem; box-shadow: var(--shadow-sm); line-height: 1.8; font-size: 1rem; color: var(--color-charcoal-light);">
    
    <div style="text-align: center; margin-bottom: 2.5rem;">
      <img src="<?= BASE_URL ?>assets/images/logo/logo.svg" alt="Rangparia Vision Mark" style="width: 56px; height: 68px; margin: 0 auto 1rem auto;">
      <h2 style="font-size: 2rem;">A Heritage of Trust in South Gujarat</h2>
    </div>

    <p style="margin-bottom: 1.5rem;">
      For generations, the name <strong>Rangparia</strong> has stood as a hallmark of optical integrity in Bilimora. From meticulous manual lens edge grinding in our early beginnings to today’s computer-controlled wavefront computerized edging, our atelier preserves the time-honored intimacy of neighborhood optician care while delivering world-class luxury collections.
    </p>

    <div style="background: var(--color-ivory-light); border-left: 3px solid var(--color-burgundy); padding: 1.5rem; margin: 2rem 0; font-style: italic; color: var(--color-burgundy); font-family: var(--font-serif); font-size: 1.25rem;">
      "We believe that a pair of spectacles is not merely an accessory; it is the lens through which you experience the world and the signature with which the world greets you."
    </div>

    <h3 style="font-size: 1.4rem; color: var(--color-burgundy); margin: 2.5rem 0 1rem 0;">Our Clinical Standards</h3>
    <p style="margin-bottom: 1.5rem;">
      Unlike high-volume eyewear chains that rush through eye check-ups, Rangparia Vision conducts comprehensive, multi-step refractive exams. We assess binocular coordination, corneal topography, digital screen strain, and pupillary alignment to ensure that every lens prescription is tailored for the wearer's daily lifestyle.
    </p>

    <h3 style="font-size: 1.4rem; color: var(--color-burgundy); margin: 2.5rem 0 1rem 0;">Authorized Luxury Curation</h3>
    <p style="margin-bottom: 2rem;">
      We proudly house authentic collections from world-renowned fashion houses and precision laboratories, including Ray-Ban, Vogue, Carrera, Stepper Titanium, Emporio Armani, ZEISS, and Essilor. Every single frame in our atelier is accompanied by authentic origin verification.
    </p>

    <div style="text-align: center; border-top: 1px solid var(--color-border); padding-top: 2rem; margin-top: 2rem;">
      <a href="<?= BASE_URL ?>appointment.php" class="btn btn-primary-luxe" style="margin-right: 1rem;">Schedule an Eye Exam</a>
      <a href="<?= BASE_URL ?>shop.php" class="btn btn-outline-luxe">Explore Our Collections</a>
    </div>

  </div>
</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
