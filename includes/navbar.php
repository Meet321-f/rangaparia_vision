<?php
/**
 * Rangparia Vision - Secondary Navigation Bar
 * Primary storefront navigation.
 */

$currentPage = basename($_SERVER['PHP_SELF']);
$currentType = $_GET['type'] ?? '';

$brandMenuItems = [
    ['name' => 'Ray-Ban', 'slug' => 'ray-ban'],
    ['name' => 'Vogue', 'slug' => 'vogue'],
    ['name' => 'Royal Enfield', 'slug' => 'royal-enfield'],
    ['name' => 'Stepper', 'slug' => 'stepper'],
    ['name' => 'Puma', 'slug' => 'puma'],
    ['name' => 'Esprit', 'slug' => 'esprit'],
    ['name' => 'Armani Exchange', 'slug' => 'armani-exchange'],
    ['name' => 'Emporio Armani', 'slug' => 'emporio-armani'],
    ['name' => 'Carrera', 'slug' => 'carrera'],
    // Existing database slugs are retained for these requested display names.
    ['name' => 'Optium', 'slug' => 'opium'],
    ['name' => 'Calvin Klein', 'slug' => 'calvin-klein'],
    ['name' => 'Fastrack', 'slug' => 'fastrack'],
    ['name' => 'Titan', 'slug' => 'titan'],
    ['name' => 'David Jones', 'slug' => 'david-jones'],
    ['name' => 'Henry Jullien', 'slug' => 'henry-jullien'],
    ['name' => 'Laurent Dale', 'slug' => 'laurel-dale'],
    ['name' => 'K&D', 'slug' => 'k-and-d'],
    ['name' => 'Page 4', 'slug' => 'page-4'],
    ['name' => 'Kyans', 'slug' => 'kynams'],
];

$lensMenuItems = [
    ['name' => 'ZEISS', 'slug' => 'zeiss'],
    ['name' => 'HOYA', 'slug' => 'hoya'],
    ['name' => 'Essilor', 'slug' => 'essilor'],
    ['name' => 'The Lens Theory', 'slug' => 'the-lens-theory'],
    ['name' => 'Nova', 'slug' => 'nova'],
    ['name' => 'Rodenstock', 'slug' => 'rodenstock'],
];
?>

<nav class="secondary-nav" id="secondaryNav" aria-label="Catalog Navigation">
  <div class="nav-inner">
    <!-- Close button for mobile drawer -->
    <div class="mobile-nav-close" id="mobileNavClose" aria-label="Close menu">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </div>

    <ul class="nav-links-list">
      <li>
        <a href="<?= BASE_URL ?>" class="nav-link-item <?= ($currentPage === 'index.php' && empty($currentType)) ? 'active' : '' ?>">
          Home
        </a>
      </li>

      <li class="nav-menu-item <?= ($currentPage === 'brands.php') ? 'active' : '' ?>">
        <button type="button" class="nav-link-item nav-menu-trigger" aria-expanded="false" aria-controls="brandsMegaMenu">
          Brands <span class="nav-chevron" aria-hidden="true">⌄</span>
        </button>
        <div class="mega-menu brands-dropdown-menu" id="brandsMegaMenu" role="region" aria-label="Brands menu">
          <div class="brands-dropdown-inner">
            <div class="brands-dropdown-intro">
              <span class="brands-dropdown-tag">FRAME COLLECTIONS</span>
              <h2 class="brands-dropdown-title">Explore our brands</h2>
              <a class="brands-dropdown-viewall" href="<?= BASE_URL ?>brands.php">
                View All Brands <span class="viewall-arrow" aria-hidden="true">&rarr;</span>
              </a>
            </div>
            <div class="brands-dropdown-grid">
              <?php foreach ($brandMenuItems as $brand): ?>
                <a href="<?= BASE_URL ?>shop.php?brand=<?= urlencode($brand['slug']) ?>" class="brand-item-link"><?= e($brand['name']) ?></a>
              <?php endforeach; ?>
            </div>
          </div>
        </div>
      </li>

      <li class="nav-menu-item has-menu">
        <button type="button" class="nav-link-item nav-menu-trigger" aria-expanded="false" aria-controls="lensMegaMenu">
          Lens <span class="nav-chevron" aria-hidden="true">⌄</span>
        </button>
        <div class="mega-menu" id="lensMegaMenu" role="region" aria-label="Lens menu">
          <div class="mega-menu-inner">
            <div class="mega-menu-heading">
              <span class="section-tag dark">OPTICAL PRECISION</span>
              <h2>Lens partners</h2>
            </div>
            <div class="mega-menu-links lens-menu-links">
              <?php foreach ($lensMenuItems as $lens): ?>
                <a href="<?= BASE_URL ?>brands.php#lens-partners"><?= e($lens['name']) ?></a>
              <?php endforeach; ?>
            </div>
            <a class="mega-menu-view-all" href="<?= BASE_URL ?>brands.php#lens-partners">View All Lenses <span aria-hidden="true">&rarr;</span></a>
          </div>
        </div>
      </li>

      <li>
        <a href="<?= BASE_URL ?>appointment.php" class="nav-link-item <?= ($currentPage === 'appointment.php') ? 'active' : '' ?>">
          Eye Check-up
        </a>
      </li>

      <li>
        <a href="<?= BASE_URL ?>appointment.php#services" class="nav-link-item">
          Services
        </a>
      </li>

      <li>
        <a href="<?= BASE_URL ?>about.php" class="nav-link-item <?= ($currentPage === 'about.php') ? 'active' : '' ?>">
          About
        </a>
      </li>
    </ul>
  </div>
</nav>
