<?php
/**
 * Rangparia Vision - Brand Portfolio
 * Complete directory of Eyewear & Lens Brands from customer portfolio.
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pageTitle = 'Luxury Eyewear & Optical Lens Ateliers';
$metaDescription = 'Explore our portfolio of certified global optical brands including Ray-Ban, Vogue, Stepper, ZEISS, Essilor, and Carrera at Rangparia Vision, Bilimora.';

$db = getDB();

$eyewearBrands = [];
$lensBrands = [];

if ($db) {
    try {
        $brandStmt = $db->query("
            SELECT b.*, COUNT(p.id) as product_count 
            FROM brands b 
            LEFT JOIN products p ON b.id = p.brand_id AND p.is_active = 1
            WHERE b.is_active = 1
            GROUP BY b.id
            ORDER BY b.display_order ASC, b.name ASC
        ");
        $allBrands = $brandStmt->fetchAll();

        foreach ($allBrands as $b) {
            if ($b['is_lens_brand']) {
                $lensBrands[] = $b;
            } else {
                $eyewearBrands[] = $b;
            }
        }
    } catch (PDOException $e) {
        $eyewearBrands = [];
        $lensBrands = [];
    }
}

require_once __DIR__ . '/includes/header.php';
?>

<div style="background-color: var(--color-white); border-bottom: 1px solid var(--color-border); padding: 3rem 0; text-align: center;">
  <div class="container">
    <span class="section-tag dark">AUTHORIZED RETAIL PARTNER</span>
    <h1 style="font-size: 2.8rem; margin: 0.5rem 0;">Our Brand Portfolio</h1>
    <p style="font-size: 1rem; color: #7D7570; max-width: 650px; margin: 0 auto;">
      Rangparia Opticals curates the pinnacle of international eyewear craft, from French rolled-gold ateliers to German optical engineering.
    </p>
  </div>
</div>

<div class="container" style="padding: 5rem 1.5rem;">
  
  <!-- Section 1: Eyewear & Fashion Ateliers -->
  <div style="margin-bottom: 5rem;">
    <div style="border-bottom: 2px solid var(--color-champagne); padding-bottom: 0.75rem; margin-bottom: 2.5rem;">
      <h2 style="font-size: 1.8rem;">Designer Eyewear & Fashion Houses</h2>
    </div>

    <div class="brands-page-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.8rem;">
      <?php foreach ($eyewearBrands as $brand): ?>
        <a href="<?= BASE_URL ?>shop.php?brand=<?= urlencode($brand['slug']) ?>" 
           style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 2rem 1.5rem; text-align: center; transition: var(--transition-smooth); display: flex; flex-direction: column; justify-content: space-between; min-height: 180px;"
           onmouseover="this.style.borderColor='var(--color-burgundy)'; this.style.transform='translateY(-4px)'; this.style.boxShadow='var(--shadow-md)';"
           onmouseout="this.style.borderColor='var(--color-border)'; this.style.transform='none'; this.style.boxShadow='none';">
          <div>
            <h3 style="font-size: 1.35rem; color: var(--color-burgundy); margin-bottom: 0.5rem;"><?= e($brand['name']) ?></h3>
            <p style="font-size: 0.78rem; color: var(--color-charcoal-light); line-height: 1.5;"><?= e($brand['description'] ?: 'Luxury optical eyewear') ?></p>
          </div>
          <div style="margin-top: 1rem; font-size: 0.72rem; color: var(--color-champagne); font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;">
            <?= (int)$brand['product_count'] ?> Designs Available &rarr;
          </div>
        </a>
      <?php endforeach; ?>
    </div>
  </div>

  <!-- Section 2: Optical Lens Brands -->
  <div id="lens-partners">
    <div style="border-bottom: 2px solid var(--color-champagne); padding-bottom: 0.75rem; margin-bottom: 2.5rem;">
      <h2 style="font-size: 1.8rem;">Optical Precision Lens Partners</h2>
    </div>

    <div class="lens-partners-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem;">
      <?php foreach ($lensBrands as $lens): ?>
        <div style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 2.5rem; text-align: center;">
          <h3 style="font-size: 1.6rem; color: var(--color-burgundy); margin-bottom: 0.6rem;"><?= e($lens['name']) ?></h3>
          <p style="font-size: 0.85rem; color: var(--color-charcoal-light); margin-bottom: 1.5rem; line-height: 1.6;"><?= e($lens['description']) ?></p>
          <a href="<?= BASE_URL ?>appointment.php" class="btn btn-outline-luxe btn-sm">Consult Lens Specialist</a>
        </div>
      <?php endforeach; ?>
    </div>
  </div>

</div>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
