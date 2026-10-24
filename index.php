<?php
/**
 * Rangparia Vision - Rangparia Opticals, Bilimora, Gujarat
 * Homepage — Exact 12 Section Order
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pageTitle = 'Luxury Eyewear, Sunglasses & Optometry Atelier | Bilimora';
$metaDescription = 'Explore Rangparia Vision in Bilimora, Gujarat. Authorized atelier for Ray-Ban, Vogue, Stepper, Carrera, ZEISS & Essilor lenses. Book a certified eye examination.';

$db = getDB();

// Fetch Hero Banners (Max 5, Active, Ordered)
$banners = [];
$slideInterval = 4000;
if ($db) {
    try {
        $bannerStmt = $db->query("SELECT * FROM banners WHERE is_active = 1 ORDER BY display_order ASC LIMIT 5");
        $banners = $bannerStmt->fetchAll();
        // Keep the homepage rotation at a comfortable four seconds or slower.
        $slideInterval = max(4000, min(8000, (int)getSiteSetting('hero_slide_interval', '4000')));
    } catch (PDOException $e) {
        $banners = [];
    }
}

// Hero Media Preferences (Video vs Carousel)
$heroDisplayMode   = getSiteSetting('hero_display_mode', 'banner');
$heroVideoUrl      = getSiteSetting('hero_video_url', '');
$heroVideoPoster   = getSiteSetting('hero_video_poster', '');
$heroVideoTitle    = getSiteSetting('hero_video_title', 'Rangparia Vision Atelier');
$heroVideoSubtitle = getSiteSetting('hero_video_subtitle', 'Curating iconic luxury eyewear, bespoke craftsmanship, and certified optometry in Bilimora.');
$heroVideoBtnText  = getSiteSetting('hero_video_btn_text', 'Explore Collections');
$heroVideoBtnUrl   = getSiteSetting('hero_video_btn_url', 'shop.php');
$heroVideoOverlay  = getSiteSetting('hero_video_overlay', '1');
$heroVideoLoop     = getSiteSetting('hero_video_loop', '1');
$heroVideoMuted    = getSiteSetting('hero_video_muted', '1');
$heroVideoAutoplay = getSiteSetting('hero_video_autoplay', '1');

$heroVideoData = parseHeroVideo($heroVideoUrl);

// Fallback banner if none uploaded yet
if (empty($banners)) {
    $banners = [
        [
            'id' => 1,
            'title' => 'Rangparia Vision Atelier',
            'image_path' => 'assets/images/banners/hero_slide_1.svg',
            'target_url' => 'shop.php'
        ]
    ];
}

// Fetch All Active Brands for Animated Multi-Tier Showcase
$row1Brands = [];
$row2Brands = [];
$row3Brands = [];
$marqueeBrands = [];

if ($db) {
    try {
        $brandStmt = $db->query("SELECT id, name, slug, logo, is_lens_brand, description FROM brands WHERE is_active = 1 ORDER BY display_order ASC, name ASC");
        $allBrandsList = $brandStmt->fetchAll(PDO::FETCH_ASSOC);

        $marqueeBrands = array_slice($allBrandsList, 0, 12);

        $brandsBySlug = [];
        foreach ($allBrandsList as $b) {
            $brandsBySlug[$b['slug']] = $b;
        }

        // Row 1: Popular Eyewear Brands (Ray-Ban, Armani Exchange, Emporio Armani, Stepper, Henry Jullien, Puma, Opium, David Jones)
        $row1Slugs = ['ray-ban', 'armani-exchange', 'emporio-armani', 'stepper', 'henry-jullien', 'puma', 'opium', 'david-jones'];
        foreach ($row1Slugs as $slug) {
            if (isset($brandsBySlug[$slug])) {
                $row1Brands[] = $brandsBySlug[$slug];
            }
        }

        // Row 2: Quality Lens Brands (ZEISS, HOYA, Essilor, The Lens Theory, NOVA, Rodenstock)
        $row2Slugs = ['zeiss', 'hoya', 'essilor', 'the-lens-theory', 'nova', 'rodenstock'];
        foreach ($row2Slugs as $slug) {
            if (isset($brandsBySlug[$slug])) {
                $row2Brands[] = $brandsBySlug[$slug];
            }
        }

        // Row 3: Additional Eyewear Brands (Vogue, Carrera, Calvin Klein, Royal Enfield, Fastrack, Titan, Esprit, K&D, Laurel Dale, Page 4, Kynams)
        $row3Slugs = ['vogue', 'carrera', 'calvin-klein', 'royal-enfield', 'fastrack', 'titan', 'esprit', 'k-and-d', 'laurel-dale', 'page-4', 'kynams'];
        foreach ($row3Slugs as $slug) {
            if (isset($brandsBySlug[$slug])) {
                $row3Brands[] = $brandsBySlug[$slug];
            }
        }

        // Safeguards in case of partial DB data
        if (empty($row1Brands)) {
            $row1Brands = array_values(array_filter($allBrandsList, fn($b) => empty($b['is_lens_brand'])));
        }
        if (empty($row2Brands)) {
            $row2Brands = array_values(array_filter($allBrandsList, fn($b) => !empty($b['is_lens_brand'])));
        }
        if (empty($row3Brands)) {
            $row3Brands = array_values(array_filter($allBrandsList, fn($b) => empty($b['is_lens_brand'])));
        }
    } catch (PDOException $e) {
        $row1Brands = [];
        $row2Brands = [];
        $row3Brands = [];
        $marqueeBrands = [];
    }
}

// Fetch Featured Frames (Section One — Featured Products)
$featuredFrames = [];
if ($db) {
    try {
        $stmt = $db->query("
            SELECT p.*, b.name AS brand_name, b.slug AS brand_slug, c.name AS category_name, c.slug AS category_slug
            FROM products p
            LEFT JOIN brands b ON p.brand_id = b.id
            LEFT JOIN categories c ON p.category_id = c.id
            WHERE p.is_active = 1 AND p.is_featured = 1
            ORDER BY p.id DESC
            LIMIT 8
        ");
        $featuredFrames = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Fallback: if no active products are flagged as is_featured, load latest active products
        if (empty($featuredFrames)) {
            $stmt = $db->query("
                SELECT p.*, b.name AS brand_name, b.slug AS brand_slug, c.name AS category_name, c.slug AS category_slug
                FROM products p
                LEFT JOIN brands b ON p.brand_id = b.id
                LEFT JOIN categories c ON p.category_id = c.id
                WHERE p.is_active = 1
                ORDER BY p.id DESC
                LIMIT 8
            ");
            $featuredFrames = $stmt->fetchAll(PDO::FETCH_ASSOC);
        }
    } catch (PDOException $e) {
        $featuredFrames = [];
    }
}

// Frame Shapes Configuration (Section Two — Find Your Shape)
$frameShapes = [
    [
        'id'     => 'rectangular',
        'name'   => 'Rectangular',
        'filter' => 'Rectangle',
        'image'  => 'assets/images/shep/Rectangular.jpg'
    ],
    [
        'id'     => 'square',
        'name'   => 'Square',
        'filter' => 'Square',
        'image'  => 'assets/images/shep/Square.jpg'
    ],
    [
        'id'     => 'round',
        'name'   => 'Round',
        'filter' => 'Round',
        'image'  => 'assets/images/shep/Round.jpg'
    ],
    [
        'id'     => 'oval',
        'name'   => 'Oval',
        'filter' => 'Oval',
        'image'  => 'assets/images/shep/Oval.jpg'
    ],
    [
        'id'     => 'cat-eye',
        'name'   => 'Cat-Eye',
        'filter' => 'Cat Eye',
        'image'  => 'assets/images/shep/cat-eye.jpg'
    ],
    [
        'id'     => 'aviator',
        'name'   => 'Aviator',
        'filter' => 'Aviator',
        'image'  => 'assets/images/shep/Aviator.jpg'
    ],
    [
        'id'     => 'browline',
        'name'   => 'Browline / Clubmaster',
        'filter' => 'Browline',
        'image'  => 'assets/images/shep/browline-clubmaster.jpg'
    ],
    [
        'id'     => 'geometric',
        'name'   => 'Geometric / Hexagonal',
        'filter' => 'Geometric',
        'image'  => 'assets/images/shep/geometric-hexagonal.jpg'
    ]
];

// Fetch Lens Brands (Section H)
$lensBrands = [];
if ($db) {
    try {
        $lensStmt = $db->query("SELECT * FROM brands WHERE is_lens_brand = 1 AND is_active = 1 ORDER BY display_order ASC");
        $lensBrands = $lensStmt->fetchAll();
    } catch (PDOException $e) {
        $lensBrands = [];
    }
}

// Fetch Active Offers & Promotions (Section J)
$activeOffers = [];
if ($db) {
    try {
        $offerStmt = $db->query("
            SELECT * FROM offers 
            WHERE is_active = 1 
              AND (end_date IS NULL OR end_date >= CURDATE())
            ORDER BY id DESC LIMIT 4
        ");
        $activeOffers = $offerStmt->fetchAll();
    } catch (PDOException $e) {
        $activeOffers = [];
    }
}

// Lenskart-style transparent header is only applied when the video hero is live
$showHeroVideo = ($heroDisplayMode === 'video' && $heroVideoData['type'] !== 'none');
$bodyClass = $showHeroVideo ? 'has-video-hero' : '';

// Include Header (Section 4.A & 4.B)
require_once __DIR__ . '/includes/header.php';
?>

<?php if ($showHeroVideo): 
  $posterPath = (!empty($heroVideoPoster) && file_exists(ROOT_PATH . $heroVideoPoster)) 
    ? BASE_URL . $heroVideoPoster 
    : (!empty($heroVideoPoster) ? $heroVideoPoster : '');
?>
<!-- ============================================================
     SECTION 4.C: CINEMATIC HERO VIDEO — ADMIN MANAGED
     Full-bleed video only; the transparent header floats above it
     ============================================================ -->
<section class="hero-video-section" id="heroVideoSection" aria-label="Rangparia Vision welcome film">
  <h1 class="sr-only"><?= e($heroVideoTitle ?: 'Rangparia Vision — Luxury Eyewear Atelier, Bilimora') ?></h1>
  <div class="hero-video-wrapper">
    <?php if ($heroVideoData['type'] === 'youtube'): ?>
      <iframe class="hero-video-iframe" 
              src="<?= e($heroVideoData['embed_url']) ?>" 
              title="Rangparia Vision welcome film" 
              allow="autoplay; encrypted-media; picture-in-picture" 
              tabindex="-1">
      </iframe>
    <?php elseif ($heroVideoData['type'] === 'vimeo'): ?>
      <iframe class="hero-video-iframe" 
              src="<?= e($heroVideoData['embed_url']) ?>" 
              title="Rangparia Vision welcome film" 
              allow="autoplay; fullscreen; picture-in-picture" 
              tabindex="-1">
      </iframe>
    <?php else: ?>
      <video class="hero-video-element" id="heroVideoElement"
             autoplay loop muted playsinline preload="auto"
             disablepictureinpicture
             aria-hidden="true"
             <?= $posterPath ? 'poster="' . e($posterPath) . '"' : '' ?>>
        <source src="<?= e($heroVideoData['full_url']) ?>" type="video/mp4">
      </video>
    <?php endif; ?>

  </div>
</section>

<?php else: ?>
<!-- ============================================================
     SECTION 4.C: HERO IMAGE SLIDER — ADMIN MANAGED
     Large, premium, image-only carousel directly below navigation
     ============================================================ -->
<section class="hero-slider-section" id="heroSliderSection" aria-label="Featured Collections Carousel">
  <div class="hero-slider-track" id="heroSliderTrack" data-interval="<?= $slideInterval ?>">
    <?php foreach ($banners as $index => $banner): 
      $imgUrl = (!empty($banner['image_path']) && file_exists(ROOT_PATH . $banner['image_path']))
        ? BASE_URL . $banner['image_path']
        : ((strpos($banner['image_path'], '.svg') !== false || strpos($banner['image_path'], '.jpg') !== false)
            ? BASE_URL . $banner['image_path']
            : BASE_URL . 'assets/images/banners/hero_slide_1.svg');
      $targetUrl = !empty($banner['target_url']) ? BASE_URL . ltrim($banner['target_url'], '/') : BASE_URL . 'shop.php';
    ?>
      <div class="hero-slide" data-slide-index="<?= $index ?>">
        <a href="<?= $targetUrl ?>" class="hero-slide-link" aria-label="<?= e($banner['title']) ?>">
          <img 
            src="<?= $imgUrl ?>" 
            alt="<?= e($banner['title']) ?>" 
            class="hero-slide-img" 
            loading="<?= $index === 0 ? 'eager' : 'lazy' ?>"
            onerror="this.onerror=null; this.src='<?= BASE_URL ?>assets/images/banners/hero_slide_1.svg';">
        </a>
      </div>
    <?php endforeach; ?>
  </div>

  <!-- Manual Accessible Navigation Arrows -->
  <button type="button" class="slider-arrow prev" id="heroPrevBtn" aria-label="Previous Slide">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
  </button>
  <button type="button" class="slider-arrow next" id="heroNextBtn" aria-label="Next Slide">
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
  </button>

  <!-- Small Pagination Indicators -->
  <div class="slider-pagination" role="tablist" aria-label="Slide Selection">
    <?php foreach ($banners as $index => $banner): ?>
      <button 
        type="button" 
        class="pagination-dot <?= $index === 0 ? 'active' : '' ?>" 
        data-slide-index="<?= $index ?>" 
        role="tab" 
        aria-selected="<?= $index === 0 ? 'true' : 'false' ?>" 
        aria-label="Slide <?= $index + 1 ?>">
      </button>
    <?php endforeach; ?>
  </div>
</section>
<?php endif; ?>

<!-- ============================================================
     SECTION 4.D: CONTINUOUS BRAND LOGO MARQUEE
     Database-driven infinite smooth ticker immediately below slider
     ============================================================ -->
<section class="brand-marquee-section" aria-label="Featured Atelier Brands">
  <div class="marquee-container">
    <div class="marquee-track" id="brandMarqueeTrack">
      <?php if (!empty($marqueeBrands)): ?>
        <?php foreach ($marqueeBrands as $brand): ?>
          <div class="marquee-item">
            <a href="<?= BASE_URL ?>shop.php?brand=<?= urlencode($brand['slug']) ?>" title="<?= e($brand['name']) ?>">
              <?php if (!empty($brand['logo']) && file_exists(ROOT_PATH . $brand['logo'])): ?>
                <img src="<?= BASE_URL . e($brand['logo']) ?>" alt="<?= e($brand['name']) ?>" class="marquee-brand-img">
              <?php else: ?>
                <span class="marquee-brand-text"><?= e($brand['name']) ?></span>
              <?php endif; ?>
            </a>
          </div>
        <?php endforeach; ?>
      <?php else: ?>
        <!-- Safe Seed Fallback -->
        <?php $defaultList = ['Ray-Ban', 'Vogue', 'Royal Enfield', 'Stepper', 'Puma', 'Armani Exchange', 'Emporio Armani', 'Carrera', 'Calvin Klein', 'Titan', 'ZEISS', 'HOYA', 'Essilor']; ?>
        <?php foreach ($defaultList as $bName): ?>
          <div class="marquee-item">
            <span class="marquee-brand-text"><?= e($bName) ?></span>
          </div>
        <?php endforeach; ?>
      <?php endif; ?>
    </div>
  </div>
</section>

<!-- ============================================================
     SECTION ONE — FEATURED FRAMES (FEATURED PRODUCTS)
     Desktop 4-column layout & mobile swipeable carousel with controls
     ============================================================ -->
<section class="featured-frames-section" id="featuredFramesSection" aria-label="Featured Frames">
  <div class="container">
    <div class="featured-header">
      <div class="featured-header-content">
        <span class="featured-eyebrow">CURATED COLLECTION</span>
        <h2 class="featured-title">Featured Frames</h2>
        <p class="featured-subtitle">Discover eyewear designed for your style.</p>
      </div>
      <div class="featured-header-actions">
        <a href="<?= BASE_URL ?>shop.php" class="featured-view-all-link" aria-label="View All Products in Catalog">
          <span>View All Products</span>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </a>
      </div>
    </div>

    <?php if (!empty($featuredFrames)): ?>
      <div class="product-grid featured-product-grid">
        <?php foreach ($featuredFrames as $product): ?>
          <?= renderProductCard($product) ?>
        <?php endforeach; ?>
      </div>
      
      <div class="featured-mobile-footer">
        <a href="<?= BASE_URL ?>shop.php" class="btn btn-burgundy-outline btn-full-mobile">
          <span>View All Products &rarr;</span>
        </a>
      </div>
    <?php else: ?>
      <div class="featured-empty-state">
        <div class="empty-icon-wrap">
          <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M14 15a2 2 0 0 0-4 0"/><path d="M2.5 13L5 7c.7-1.3 2-2 3.5-2h7c1.5 0 2.8.7 3.5 2l2.5 6"/></svg>
        </div>
        <h3>No Featured Frames Currently Available</h3>
        <p>Our artisans are curating new silhouettes. Explore our complete catalog to discover iconic eyewear.</p>
        <a href="<?= BASE_URL ?>shop.php" class="btn btn-burgundy-outline">View All Products</a>
      </div>
    <?php endif; ?>
  </div>
</section>

<!-- ============================================================
     SECTION TWO — FIND YOUR FRAME SHAPE (3D LUXURY SHOWCASE)
     Replaces Shop by Gender with signature curved Burgundy Luxe layout
     ============================================================ -->
<section class="frame-shape-section" id="frameShapeSection" aria-label="Find Your Frame Shape">
  <!-- Top-Right Organic Curved Burgundy Ribbon with Champagne Gold Accent -->
  <div class="shape-bg-top-curve-wrap" aria-hidden="true">
    <svg class="shape-bg-top-curve" viewBox="0 0 520 380" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
      <defs>
        <linearGradient id="shapeTopGrad1" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#4A1827"/>
          <stop offset="55%" stop-color="#38101C"/>
          <stop offset="100%" stop-color="#240710"/>
        </linearGradient>
        <linearGradient id="shapeTopGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#310D17"/>
          <stop offset="100%" stop-color="#4A1827"/>
        </linearGradient>
      </defs>
      <!-- Background folded wave layer -->
      <path d="M120 0 C240 60 380 130 520 220 L520 0 Z" fill="url(#shapeTopGrad2)" opacity="0.6"/>
      <!-- Foreground sweep -->
      <path d="M180 0 C270 80 390 180 520 320 L520 0 Z" fill="url(#shapeTopGrad1)"/>
      <!-- Champagne gold contour lines -->
      <path d="M180 0 C270 80 390 180 520 320" stroke="#C7A98A" stroke-width="2.5" stroke-linecap="round" opacity="0.85"/>
      <path d="M120 0 C240 60 380 130 520 220" stroke="#C7A98A" stroke-width="1.2" stroke-linecap="round" opacity="0.45"/>
    </svg>
  </div>

  <div class="container shape-section-container">
    <!-- Section Header (Centered) -->
    <div class="shape-section-header">
      <div class="shape-eyebrow-container">
        <span class="shape-eyebrow-line"></span>
        <span class="shape-eyebrow">DISCOVER YOUR PERFECT LOOK</span>
        <span class="shape-eyebrow-line"></span>
      </div>
      <h2 class="shape-main-title">Find Your Frame Shape</h2>
      <p class="shape-main-subtitle">
        Different faces, different styles. Explore frame shapes that match your personality and bring out your best look.
      </p>
    </div>

    <!-- 8 3D Shape Cards Grid (4 columns x 2 rows) -->
    <div class="shape-cards-grid">
      <?php foreach ($frameShapes as $shape): ?>
        <a href="<?= BASE_URL ?>shop.php?shape=<?= urlencode($shape['filter']) ?>" class="shape-card-3d" aria-label="Explore <?= e($shape['name']) ?> frames">
          <div class="shape-card-surface">
            <div class="shape-card-media-wrap">
              <img src="<?= BASE_URL . e($shape['image']) ?>" alt="<?= e($shape['name']) ?> Eyewear Shape" class="shape-card-img" loading="lazy">
            </div>
            <div class="shape-card-bottom-bar">
              <span class="shape-card-name"><?= e($shape['name']) ?></span>
              <span class="shape-card-arrow-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </span>
            </div>
          </div>
        </a>
      <?php endforeach; ?>
    </div>

    <!-- Centered CTA Button -->
    <div class="shape-cta-wrapper">
      <a href="<?= BASE_URL ?>shop.php" class="shape-cta-btn" aria-label="View all frame shapes in shop">
        <span>VIEW ALL SHAPES</span>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12"></line>
          <polyline points="12 5 19 12 12 19"></polyline>
        </svg>
      </a>
    </div>
  </div>

  <!-- Bottom Flowing Burgundy Wave with Champagne Gold Crest -->
  <div class="shape-bg-bottom-wave-wrap" aria-hidden="true">
    <svg class="shape-bg-bottom-wave" viewBox="0 0 1440 240" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
      <defs>
        <linearGradient id="shapeBottomGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#4A1827"/>
          <stop offset="35%" stop-color="#551C2D"/>
          <stop offset="75%" stop-color="#3A101C"/>
          <stop offset="100%" stop-color="#240710"/>
        </linearGradient>
        <linearGradient id="shapeBottomGrad2" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#2A0A13"/>
          <stop offset="60%" stop-color="#3D121F"/>
          <stop offset="100%" stop-color="#4A1827"/>
        </linearGradient>
      </defs>
      <!-- Deep folded shadow curve -->
      <path d="M0 140 C280 65 600 190 980 110 C1180 65 1340 90 1440 120 L1440 240 L0 240 Z" fill="url(#shapeBottomGrad2)" opacity="0.65"/>
      <!-- Main flowing ribbon curve -->
      <path d="M0 160 C240 75 540 180 920 100 C1140 52 1320 75 1440 92 L1440 240 L0 240 Z" fill="url(#shapeBottomGrad1)"/>
      <!-- Champagne gold contour lines -->
      <path d="M0 160 C240 75 540 180 920 100 C1140 52 1320 75 1440 92" stroke="#C7A98A" stroke-width="2.2" opacity="0.85"/>
      <path d="M0 180 C280 115 560 195 940 125 C1160 85 1340 100 1440 112" stroke="#C7A98A" stroke-width="1" stroke-dasharray="8 6" opacity="0.35"/>
    </svg>
  </div>
</section>

<!-- Eye check-up appointment: follows the frame-shape discovery section. -->
<section class="appointment-promo-section" aria-labelledby="eye-checkup-title">
  <div class="appointment-curve" aria-hidden="true"></div>
  <div class="container appointment-container">
    <div class="appointment-content">
      <span class="appointment-eyebrow">YOUR EYE HEALTH MATTERS</span>
      <h2 id="eye-checkup-title">Your Vision Deserves Expert Care</h2>
      <p>Take the first step towards healthier vision. Schedule your eye check-up with Rangparia Opticals and let our team help you see clearly and comfortably.</p>
      <ul class="appointment-features-list" aria-label="Appointment benefits">
        <li class="appointment-feature-item"><span class="feature-check-icon" aria-hidden="true">&check;</span><span>Professional eye check-up</span></li>
        <li class="appointment-feature-item"><span class="feature-check-icon" aria-hidden="true">&check;</span><span>Convenient appointment scheduling</span></li>
        <li class="appointment-feature-item"><span class="feature-check-icon" aria-hidden="true">&check;</span><span>Personalised optical assistance</span></li>
      </ul>
      <a href="<?= BASE_URL ?>appointment.php" class="appointment-cta" aria-label="Book your eye check-up appointment">
        <span>BOOK YOUR EYE CHECK-UP</span>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"></path></svg>
      </a>
    </div>
    <div class="appointment-image-wrap">
      <div class="appointment-image-accent" aria-hidden="true"></div>
      <img src="<?= BASE_URL ?>assets/images/shep/at-Eye.jpg" alt="Curated optical frames in a warm boutique setting" loading="lazy">
      <div class="appointment-image-caption"><span>RANGPARIA VISION</span><span>&bull;</span><span>PERSONAL CARE</span></div>
    </div>
  </div>
</section>

<!-- ============================================================
     SECTION 4.H: ANIMATED MULTI-TIER BRAND SHOWCASE (3-ROW DIAGONAL TILT)
     Immediately following the Eye Check-up Appointment Section
     ============================================================ -->
<section class="animated-brands-section" id="animatedBrandsSection" aria-label="Curated Eyewear & Lens Brands">
  
  <div class="container">
    <div class="animated-brands-header">
      <span class="section-tag dark">WORLD-CLASS OPTICAL PARTNERS</span>
      <h2 class="animated-brands-title">Our Certified Brand Portfolio</h2>
      <p class="animated-brands-subtitle">
        From French and Italian luxury eyewear ateliers to German precision ophthalmic lens laboratories, explore our curated global brand portfolio.
      </p>
    </div>
  </div>

  <div class="brands-multi-tier-container">
    
    <!-- TIER 1: Premium Eyewear Brands (Tilted -1.5deg, Moves Left to Right) -->
    <div class="brands-tier-block brands-tier-1">
      <div class="brands-tier-label-wrap">
        <span class="brands-tier-pill">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
          Premium Eyewear Brands
        </span>
      </div>
      <div class="brands-tilt-strip brands-tilt-neg">
        <div class="brands-marquee-viewport" tabindex="0" aria-label="Premium Eyewear Brands Carousel">
          <div class="brands-marquee-track brands-move-right">
            <?php
            // Ensure minimum cards for seamless loop on any screen width
            $row1Loop = $row1Brands;
            while (count($row1Loop) < 10 && !empty($row1Brands)) {
                $row1Loop = array_merge($row1Loop, $row1Brands);
            }
            ?>
            <!-- Sequence Set 1 -->
            <div class="brands-marquee-group">
              <?php foreach ($row1Loop as $brand): 
                $bUrl = BASE_URL . 'shop.php?brand=' . urlencode($brand['slug']);
              ?>
                <a href="<?= $bUrl ?>" class="brand-logo-card" aria-label="Explore <?= e($brand['name']) ?> at Rangparia Vision" title="<?= e($brand['name']) ?>">
                  <div class="brand-card-inner">
                    <img src="<?= e(brandLogoUrl($brand)) ?>" alt="<?= e($brand['name']) ?> Logo" loading="lazy" class="brand-card-logo">
                  </div>
                  <span class="brand-card-hover-hint">Explore &rarr;</span>
                </a>
              <?php endforeach; ?>
            </div>
            <!-- Sequence Set 2 (Exact Duplicate for Seamless Loop) -->
            <div class="brands-marquee-group" aria-hidden="true">
              <?php foreach ($row1Loop as $brand): 
                $bUrl = BASE_URL . 'shop.php?brand=' . urlencode($brand['slug']);
              ?>
                <a href="<?= $bUrl ?>" class="brand-logo-card" tabindex="-1">
                  <div class="brand-card-inner">
                    <img src="<?= e(brandLogoUrl($brand)) ?>" alt="<?= e($brand['name']) ?> Logo" loading="lazy" class="brand-card-logo">
                  </div>
                  <span class="brand-card-hover-hint">Explore &rarr;</span>
                </a>
              <?php endforeach; ?>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TIER 2: Quality Lens Brands (Tilted +1.8deg, Moves Right to Left) -->
    <div class="brands-tier-block brands-tier-2" id="lens-partners">
      <div class="brands-tier-label-wrap">
        <span class="brands-tier-pill">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M3 12h3M18 12h3M12 3v3M12 18v3"/></svg>
          Quality Lens Brands
        </span>
      </div>
      <div class="brands-tilt-strip brands-tilt-pos">
        <div class="brands-marquee-viewport" tabindex="0" aria-label="Quality Lens Brands Carousel">
          <div class="brands-marquee-track brands-move-left">
            <?php
            $row2Loop = $row2Brands;
            while (count($row2Loop) < 10 && !empty($row2Brands)) {
                $row2Loop = array_merge($row2Loop, $row2Brands);
            }
            ?>
            <!-- Sequence Set 1 -->
            <div class="brands-marquee-group">
              <?php foreach ($row2Loop as $brand): 
                $bUrl = BASE_URL . 'appointment.php?service=' . urlencode('Lens Consultation');
              ?>
                <a href="<?= $bUrl ?>" class="brand-logo-card" aria-label="Consult <?= e($brand['name']) ?> Specialist at Rangparia Vision" title="<?= e($brand['name']) ?>">
                  <div class="brand-card-inner">
                    <img src="<?= e(brandLogoUrl($brand)) ?>" alt="<?= e($brand['name']) ?> Logo" loading="lazy" class="brand-card-logo">
                  </div>
                  <span class="brand-card-hover-hint">Consult &rarr;</span>
                </a>
              <?php endforeach; ?>
            </div>
            <!-- Sequence Set 2 (Exact Duplicate for Seamless Loop) -->
            <div class="brands-marquee-group" aria-hidden="true">
              <?php foreach ($row2Loop as $brand): 
                $bUrl = BASE_URL . 'appointment.php?service=' . urlencode('Lens Consultation');
              ?>
                <a href="<?= $bUrl ?>" class="brand-logo-card" tabindex="-1">
                  <div class="brand-card-inner">
                    <img src="<?= e(brandLogoUrl($brand)) ?>" alt="<?= e($brand['name']) ?> Logo" loading="lazy" class="brand-card-logo">
                  </div>
                  <span class="brand-card-hover-hint">Consult &rarr;</span>
                </a>
              <?php endforeach; ?>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TIER 3: Explore More Brands (Tilted -1.2deg, Moves Left to Right) -->
    <div class="brands-tier-block brands-tier-3">
      <div class="brands-tier-label-wrap">
        <span class="brands-tier-pill">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          Explore More Brands
        </span>
      </div>
      <div class="brands-tilt-strip brands-tilt-neg-subtle">
        <div class="brands-marquee-viewport" tabindex="0" aria-label="Explore More Brands Carousel">
          <div class="brands-marquee-track brands-move-right brands-speed-alt">
            <?php
            $row3Loop = $row3Brands;
            while (count($row3Loop) < 10 && !empty($row3Brands)) {
                $row3Loop = array_merge($row3Loop, $row3Brands);
            }
            ?>
            <!-- Sequence Set 1 -->
            <div class="brands-marquee-group">
              <?php foreach ($row3Loop as $brand): 
                $bUrl = BASE_URL . 'shop.php?brand=' . urlencode($brand['slug']);
              ?>
                <a href="<?= $bUrl ?>" class="brand-logo-card" aria-label="Explore <?= e($brand['name']) ?> at Rangparia Vision" title="<?= e($brand['name']) ?>">
                  <div class="brand-card-inner">
                    <img src="<?= e(brandLogoUrl($brand)) ?>" alt="<?= e($brand['name']) ?> Logo" loading="lazy" class="brand-card-logo">
                  </div>
                  <span class="brand-card-hover-hint">Explore &rarr;</span>
                </a>
              <?php endforeach; ?>
            </div>
            <!-- Sequence Set 2 (Exact Duplicate for Seamless Loop) -->
            <div class="brands-marquee-group" aria-hidden="true">
              <?php foreach ($row3Loop as $brand): 
                $bUrl = BASE_URL . 'shop.php?brand=' . urlencode($brand['slug']);
              ?>
                <a href="<?= $bUrl ?>" class="brand-logo-card" tabindex="-1">
                  <div class="brand-card-inner">
                    <img src="<?= e(brandLogoUrl($brand)) ?>" alt="<?= e($brand['name']) ?> Logo" loading="lazy" class="brand-card-logo">
                  </div>
                  <span class="brand-card-hover-hint">Explore &rarr;</span>
                </a>
              <?php endforeach; ?>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>

  <div class="brands-footer-cta container text-center">
    <a href="<?= BASE_URL ?>brands.php" class="btn btn-burgundy-outline">
      <span>View Complete Brand Directory &rarr;</span>
    </a>
  </div>

</section>

<!-- ============================================================
     SECTION 4.I: EYE CHECK-UP APPOINTMENT SECTION
     Imagery, Service Information, Book Appointment CTA, Store Info
     ============================================================ -->
<!-- Legacy appointment markup replaced by the section above.
  <div class="container">
    <div class="appointment-container">
      <div class="appointment-content">
        <span class="section-tag">BILIMORA CLINICAL ATELIER</span>
        <h2>Precision Vision Examination</h2>
        <p>
          Our in-store Bilimora clinic combines state-of-the-art computer-assisted autorefractometry, retinal digital screening, and personalized binocular balance evaluation conducted by qualified optometrists.
        </p>

        <div class="appointment-features-list">
          <div class="appointment-feature-item">
            <svg class="feature-check-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <span>Computerized 3D Eye Refraction</span>
          </div>
          <div class="appointment-feature-item">
            <svg class="feature-check-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <span>Digital Eye Strain Analysis</span>
          </div>
          <div class="appointment-feature-item">
            <svg class="feature-check-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <span>Bespoke Contact Lens Fitting</span>
          </div>
          <div class="appointment-feature-item">
            <svg class="feature-check-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <span>Prescription Precision Guarantee</span>
          </div>
        </div>

        <a href="<?= BASE_URL ?>appointment.php" class="btn btn-champagne">
          Schedule Your Consultation &rarr;
        </a>
      </div>

      <div class="appointment-card-preview">
        <h3>Atelier Consultation Hours</h3>
        <p style="color:var(--color-soft-blush); font-size:0.9rem; margin-bottom:1.5rem;">
          Convenient appointments available Monday through Saturday at our Bilimora store.
        </p>
        <div style="border-top:1px solid rgba(199, 169, 138, 0.3); padding-top:1.25rem; font-size:0.88rem; line-height:1.8;">
          <div><strong>Location:</strong> Station Road, Opp. Municipal Market, Bilimora</div>
          <div><strong>Direct Line:</strong> <?= e(getSiteSetting('store_phone', STORE_PHONE)) ?></div>
          <div><strong>Status:</strong> <span style="color:#70E4EF;">● Accepting Appointments Today</span></div>
        </div>
      </div>
    </div>
  </div>
</section>
-->

<!-- ============================================================
     SECTION 4.J: OFFERS & PROMOTIONAL SECTION
     Active database-driven offers and promotional codes
     ============================================================ -->
<section class="offers-section">
  <div class="container">
    <div class="section-header">
      <span class="section-tag dark">SEASONAL PRIVILEGES</span>
      <h2>Exclusive Privileges & Offers</h2>
      <p>Complimentary lens upgrades and introductory privileges for registered patrons.</p>
    </div>

    <div class="offers-grid">
      <?php if (!empty($activeOffers)): ?>
        <?php foreach ($activeOffers as $offer): ?>
          <div class="offer-card">
            <div class="offer-info">
              <span class="section-tag dark">PROMOTIONAL PRIVILEGE</span>
              <h3><?= e($offer['title']) ?></h3>
              <p><?= e($offer['description']) ?></p>
              <?php if (!empty($offer['min_order_amount'])): ?>
                <div style="font-size:0.75rem; color:#7D7570; margin-top:0.4rem;">
                  Valid on orders above <?= formatPrice($offer['min_order_amount']) ?>
                </div>
              <?php endif; ?>
            </div>
            <div class="offer-code-tag">
              CODE: <?= e($offer['code']) ?>
            </div>
          </div>
        <?php endforeach; ?>
      <?php else: ?>
        <div class="offer-card">
          <div class="offer-info">
            <span class="section-tag dark">WELCOME PRIVILEGE</span>
            <h3>Inaugural Atelier Privilege</h3>
            <p>Enjoy 10% complimentary privilege on your first curated eyewear order.</p>
          </div>
          <div class="offer-code-tag">CODE: WELCOME10</div>
        </div>
        <div class="offer-card">
          <div class="offer-info">
            <span class="section-tag dark">LENS FESTIVAL</span>
            <h3>Complimentary Lens Coating</h3>
            <p>Complimentary anti-reflective blue-coat upgrade on premium frame orders.</p>
          </div>
          <div class="offer-code-tag">CODE: LENSFEST</div>
        </div>
      <?php endif; ?>
    </div>
  </div>
</section>

<!-- ============================================================
     SECTION 4.K: WHY CHOOSE US
     Trust and Optical Heritage Section
     ============================================================ -->
<section class="trust-section">
  <div class="container">
    <div class="trust-grid">
      <div class="trust-item">
        <div class="trust-icon-box">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
        </div>
        <h4>Authentic Eyewear</h4>
        <p>Direct authorized retail partner for leading global luxury fashion and optical ateliers.</p>
      </div>

      <div class="trust-item">
        <div class="trust-icon-box">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>
        </div>
        <h4>Ergonomic Custom Fit</h4>
        <p>In-store frame alignment, custom bridge adjustments, and facial measurements.</p>
      </div>

      <div class="trust-item">
        <div class="trust-icon-box">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
        </div>
        <h4>Digital Lens Glazing</h4>
        <p>Computerized lens edging ensuring microscopic precision in optical focal centers.</p>
      </div>

      <div class="trust-item">
        <div class="trust-icon-box">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
        </div>
        <h4>Dedicated Optician Care</h4>
        <p>Lifelong free ultrasonic cleaning, nose-pad replacements, and frame adjustments.</p>
      </div>
    </div>
  </div>
</section>

<?php 
// Section 4.L: Luxury Footer
require_once __DIR__ . '/includes/footer.php'; 
?>
