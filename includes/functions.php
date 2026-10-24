<?php
/**
 * Rangparia Vision - Core Functions & Helpers
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/csrf.php';

/**
 * Clean & sanitize text for safe HTML output
 */
function e(?string $string): string {
    return htmlspecialchars($string ?? '', ENT_QUOTES, 'UTF-8');
}

/**
 * Format currency with Indian Rupee formatting
 */
function formatPrice(float|int|string|null $amount): string {
    $val = floatval($amount ?? 0);
    return CURRENCY_SYMBOL . ' ' . number_format($val, 2, '.', ',');
}

/**
 * Flash message management
 */
function setFlash(string $type, string $message): void {
    if (!isset($_SESSION['flash'])) {
        $_SESSION['flash'] = [];
    }
    $_SESSION['flash'][] = ['type' => $type, 'message' => $message];
}

function getFlashes(): array {
    $flashes = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $flashes;
}

/**
 * URL Slug generator
 */
function slugify(string $text): string {
    $text = preg_replace('~[^\pL\d]+~u', '-', $text);
    $text = iconv('utf-8', 'us-ascii//TRANSLIT', $text);
    $text = preg_replace('~[^-\w]+~', '', $text);
    $text = trim($text, '-');
    $text = preg_replace('~-+~', '-', $text);
    return strtolower($text ?: 'n-a');
}

/**
 * Get Site Setting from DB with default fallback
 */
function getSiteSetting(string $key, string $default = ''): string {
    static $settingsCache = null;
    $db = getDB();
    if (!$db) return $default;

    if ($settingsCache === null) {
        $settingsCache = [];
        try {
            $stmt = $db->query("SELECT setting_key, setting_value FROM site_settings");
            while ($row = $stmt->fetch()) {
                $settingsCache[$row['setting_key']] = $row['setting_value'];
            }
        } catch (PDOException $e) {
            // Table might not exist yet
            return $default;
        }
    }
    return $settingsCache[$key] ?? $default;
}

/**
 * Shopping Cart item count
 */
function getCartCount(): int {
    $db = getDB();
    if (!$db) return 0;
    
    $sessionId = session_id();
    $userId = $_SESSION['user_id'] ?? null;

    try {
        if ($userId) {
            $stmt = $db->prepare("SELECT SUM(quantity) as total FROM cart_items WHERE user_id = ?");
            $stmt->execute([$userId]);
        } else {
            $stmt = $db->prepare("SELECT SUM(quantity) as total FROM cart_items WHERE session_id = ?");
            $stmt->execute([$sessionId]);
        }
        $row = $stmt->fetch();
        return (int)($row['total'] ?? 0);
    } catch (PDOException $e) {
        return 0;
    }
}

/**
 * Wishlist item count
 */
function getWishlistCount(): int {
    $db = getDB();
    if (!$db) return 0;

    $sessionId = session_id();
    $userId = $_SESSION['user_id'] ?? null;

    try {
        if ($userId) {
            $stmt = $db->prepare("SELECT COUNT(*) as total FROM wishlist_items WHERE user_id = ?");
            $stmt->execute([$userId]);
        } else {
            $stmt = $db->prepare("SELECT COUNT(*) as total FROM wishlist_items WHERE session_id = ?");
            $stmt->execute([$sessionId]);
        }
        $row = $stmt->fetch();
        return (int)($row['total'] ?? 0);
    } catch (PDOException $e) {
        return 0;
    }
}

/**
 * Secure file upload validator and storage
 */
function handleImageUpload(array $file, string $targetSubDir = 'products/'): ?string {
    if (empty($file['name']) || $file['error'] !== UPLOAD_ERR_OK) {
        return null;
    }

    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    $allowedExts  = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
    $maxBytes     = 5 * 1024 * 1024; // 5 MB

    if ($file['size'] > $maxBytes) {
        setFlash('danger', 'Uploaded image exceeds the 5MB size limit.');
        return null;
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

    if (!in_array($mime, $allowedMimes, true) || !in_array($ext, $allowedExts, true)) {
        setFlash('danger', 'Invalid image format. Only JPG, PNG, WEBP, and GIF are permitted.');
        return null;
    }

    $targetDir = ROOT_PATH . 'uploads' . DIRECTORY_SEPARATOR . trim($targetSubDir, '/\\') . DIRECTORY_SEPARATOR;
    if (!is_dir($targetDir)) {
        @mkdir($targetDir, 0755, true);
    }

    $filename = uniqid('rp_', true) . '.' . $ext;
    $destination = $targetDir . $filename;

    if (move_uploaded_file($file['tmp_name'], $destination)) {
        return 'uploads/' . trim($targetSubDir, '/\\') . '/' . $filename;
    }

    setFlash('danger', 'Failed to save uploaded image. Check folder permissions.');
    return null;
}

/**
 * Update or insert a site setting
 */
function setSiteSetting(string $key, string $value, string $group = 'general'): bool {
    $db = getDB();
    if (!$db) return false;
    try {
        $stmt = $db->prepare("INSERT INTO site_settings (setting_key, setting_value, setting_group) 
                               VALUES (?, ?, ?) 
                               ON DUPLICATE KEY UPDATE setting_value = ?, setting_group = ?");
        return $stmt->execute([$key, $value, $group, $value, $group]);
    } catch (PDOException $e) {
        return false;
    }
}

/**
 * Secure video file upload validator and storage
 */
function handleVideoUpload(array $file, string $targetSubDir = 'videos/'): ?string {
    if (empty($file['name']) || $file['error'] !== UPLOAD_ERR_OK) {
        if (!empty($file['error'])) {
            if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
                setFlash('danger', 'Video exceeds server upload limit (' . ini_get('upload_max_filesize') . '). Consider pasting a video URL instead.');
            } else if ($file['error'] !== UPLOAD_ERR_NO_FILE) {
                setFlash('danger', 'Video upload encountered error code: ' . $file['error']);
            }
        }
        return null;
    }

    $allowedExts = ['mp4', 'webm', 'ogg', 'mov'];
    $allowedMimes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-matroska', 'application/octet-stream'];
    $maxBytes = 50 * 1024 * 1024; // 50MB

    if ($file['size'] > $maxBytes) {
        setFlash('danger', 'Uploaded video exceeds the 50MB size limit.');
        return null;
    }

    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, $allowedExts, true)) {
        setFlash('danger', 'Invalid video format. Permitted formats: MP4, WebM, OGG, MOV.');
        return null;
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    if (!in_array($mime, $allowedMimes, true)) {
        setFlash('danger', 'Invalid video MIME type (' . htmlspecialchars($mime) . ').');
        return null;
    }

    $targetDir = ROOT_PATH . 'uploads' . DIRECTORY_SEPARATOR . trim($targetSubDir, '/\\') . DIRECTORY_SEPARATOR;
    if (!is_dir($targetDir)) {
        @mkdir($targetDir, 0755, true);
    }

    $filename = uniqid('rp_vid_', true) . '.' . $ext;
    $destination = $targetDir . $filename;

    if (move_uploaded_file($file['tmp_name'], $destination)) {
        return 'uploads/' . trim($targetSubDir, '/\\') . '/' . $filename;
    }

    setFlash('danger', 'Failed to save uploaded video file.');
    return null;
}

/**
 * Parse video source (file path, direct URL, YouTube, Vimeo) for responsive hero playback
 */
function parseHeroVideo(?string $source): array {
    $source = trim((string)$source);
    if (empty($source)) {
        return ['type' => 'none', 'url' => '', 'embed_url' => '', 'full_url' => ''];
    }

    // YouTube pattern
    if (preg_match('~(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})~i', $source, $matches)) {
        $videoId = $matches[1];
        return [
            'type' => 'youtube',
            'video_id' => $videoId,
            'url' => $source,
            'embed_url' => "https://www.youtube.com/embed/{$videoId}?autoplay=1&mute=1&loop=1&playlist={$videoId}&controls=0&showinfo=0&rel=0&playsinline=1&modestbranding=1&enablejsapi=1"
        ];
    }

    // Vimeo pattern
    if (preg_match('~vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|video\/|)(\d+)~i', $source, $matches)) {
        $videoId = end($matches);
        return [
            'type' => 'vimeo',
            'video_id' => $videoId,
            'url' => $source,
            'embed_url' => "https://player.vimeo.com/video/{$videoId}?autoplay=1&muted=1&loop=1&background=1&playsinline=1"
        ];
    }

    // Direct MP4 / WebM / Local file
    $fullUrl = (preg_match('~^https?://~i', $source)) ? $source : BASE_URL . ltrim($source, '/');
    return [
        'type' => 'html5',
        'url' => $source,
        'full_url' => $fullUrl
    ];
}

/**
 * Resolve product image URL with graceful SVG fallback
 */
function productImageUrl(?string $path): string {
    $path = trim((string)$path);
    if (empty($path)) {
        return BASE_URL . 'assets/images/placeholders/frame_placeholder.svg';
    }
    if (preg_match('~^https?://~i', $path)) {
        return $path;
    }
    if (file_exists(ROOT_PATH . $path)) {
        return BASE_URL . $path;
    }
    return BASE_URL . 'assets/images/placeholders/frame_placeholder.svg';
}

/**
 * Resolve brand logo URL with fallback to local SVG vector asset
 */
function brandLogoUrl($brand): string {
    $slug = is_array($brand) ? ($brand['slug'] ?? '') : (string)$brand;
    $customLogo = is_array($brand) ? ($brand['logo'] ?? '') : '';

    if (!empty($customLogo)) {
        if (preg_match('~^https?://~i', $customLogo)) {
            return $customLogo;
        }
        if (file_exists(ROOT_PATH . $customLogo)) {
            return BASE_URL . $customLogo;
        }
        if (file_exists(ROOT_PATH . 'uploads/brands/' . $customLogo)) {
            return BASE_URL . 'uploads/brands/' . $customLogo;
        }
    }

    $cleanSlug = strtolower(trim(preg_replace('/[^a-zA-Z0-9]+/', '-', (string)$slug), '-'));
    $svgPath = 'assets/images/brands/' . $cleanSlug . '.svg';
    if (file_exists(ROOT_PATH . $svgPath)) {
        return BASE_URL . $svgPath;
    }

    return BASE_URL . 'assets/images/logo/logo.svg';
}

/**
 * Map frame color name to representative luxury hex code for swatch display
 */
function frameColorToHex(?string $colorName): string {
    $color = strtolower(trim((string)$colorName));
    if (empty($color)) return '#C7A98A';

    if (strpos($color, 'gold') !== false || strpos($color, 'champagne') !== false) {
        return '#C7A98A';
    }
    if (strpos($color, 'rose') !== false) {
        return '#B76E79';
    }
    if (strpos($color, 'burgundy') !== false || strpos($color, 'tortoise') !== false) {
        return '#4A1827';
    }
    if (strpos($color, 'black') !== false || strpos($color, 'ebony') !== false) {
        return '#232323';
    }
    if (strpos($color, 'gunmetal') !== false || strpos($color, 'silver') !== false || strpos($color, 'grey') !== false || strpos($color, 'gray') !== false) {
        return '#7A7D84';
    }
    if (strpos($color, 'indigo') !== false || strpos($color, 'marine') !== false || strpos($color, 'blue') !== false) {
        return '#2C4258';
    }
    if (strpos($color, 'crystal') !== false || strpos($color, 'clear') !== false) {
        return '#E5E0D8';
    }
    return '#C7A98A';
}

/**
 * Fetch up to 4 gallery images for product card thumbnails
 */
function getProductGalleryImages(int $productId): array {
    static $cache = [];
    if (isset($cache[$productId])) {
        return $cache[$productId];
    }
    $db = getDB();
    if (!$db) return [];
    try {
        $stmt = $db->prepare("SELECT image_path FROM product_images WHERE product_id = ? ORDER BY display_order ASC, id ASC LIMIT 4");
        $stmt->execute([$productId]);
        $imgs = $stmt->fetchAll(PDO::FETCH_COLUMN);
        $cache[$productId] = $imgs;
        return $imgs;
    } catch (PDOException $e) {
        return [];
    }
}

/**
 * Render reusable luxury Product Card HTML matching reference design
 */
function renderProductCard(array $product): string {
    $price = (float)$product['price'];
    $discPrice = !empty($product['discount_price']) ? (float)$product['discount_price'] : null;
    $hasDiscount = ($discPrice && $discPrice < $price);
    $discountPercent = $hasDiscount ? round((($price - $discPrice) / $price) * 100) : 0;

    $primaryImg = productImageUrl($product['primary_image'] ?? null);
    $hoverImgRaw = !empty($product['hover_image']) ? productImageUrl($product['hover_image']) : null;

    $productUrl = BASE_URL . 'product.php?id=' . (int)$product['id'] . '&slug=' . urlencode($product['slug'] ?? 'frame');
    $placeholderUrl = BASE_URL . 'assets/images/placeholders/frame_placeholder.svg';
    $brandName = !empty($product['brand_name']) ? $product['brand_name'] : 'ARMANI EXCHANGE';
    $productType = !empty($product['product_type']) ? $product['product_type'] : 'Eyeglasses';
    $frameColor = !empty($product['frame_color']) ? $product['frame_color'] : 'Matte Black';

    // Build Gallery Thumbnails (up to 4 thumbnails)
    $thumbnails = [];
    $thumbnails[] = $primaryImg;

    if ($hoverImgRaw && $hoverImgRaw !== $primaryImg) {
        $thumbnails[] = $hoverImgRaw;
    }

    $dbGallery = getProductGalleryImages((int)$product['id']);
    foreach ($dbGallery as $gImg) {
        $gUrl = productImageUrl($gImg);
        if (!in_array($gUrl, $thumbnails)) {
            $thumbnails[] = $gUrl;
        }
        if (count($thumbnails) >= 4) break;
    }

    // Rating
    $rating = isset($product['rating']) && (float)$product['rating'] > 0 ? (float)$product['rating'] : 4.6;
    $ratingCount = isset($product['rating_count']) && (int)$product['rating_count'] > 0 ? (int)$product['rating_count'] : 128;

    // Price formatting without decimals to match reference image (₹7,690)
    $priceFormatted = '₹' . number_format($price, 0, '.', ',');
    $discPriceFormatted = $hasDiscount ? '₹' . number_format($discPrice, 0, '.', ',') : null;

    // Technical specs items for Editorial Minimalist capsule
    $mat = !empty($product['frame_material']) ? $product['frame_material'] : 'Titanium';
    $shape = !empty($product['frame_shape']) ? $product['frame_shape'] : 'Geometric';
    $type = !empty($product['product_type']) ? $product['product_type'] : 'Eyewear';
    $feature = (stripos($type, 'sunglass') !== false) ? 'UV400 Polarized' : 'Anti-Reflective';
    $specsText = strtoupper($mat . ' • ' . $shape . ' • ' . $feature);

    ob_start();
    ?>
    <article class="product-card product-card-editorial" data-product-id="<?= (int)$product['id'] ?>">
        <!-- Top Architectural Media Area with Sculpted Pedestal -->
        <div class="product-media-container">
            <?php if ($hasDiscount): ?>
                <span class="card-discount-badge"><?= $discountPercent ?>% OFF</span>
            <?php elseif (!empty($product['is_new_arrival'])): ?>
                <span class="card-discount-badge card-new-badge">NEW</span>
            <?php endif; ?>

            <button type="button" class="btn-wishlist-toggle card-wishlist-btn" data-product-id="<?= (int)$product['id'] ?>" title="Save to Wishlist" aria-label="Save <?= e($product['name']) ?> to Wishlist" aria-pressed="false">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            </button>

            <a href="<?= $productUrl ?>" class="product-main-media-link" aria-label="View <?= e($product['name']) ?>">
                <img src="<?= e($primaryImg) ?>" alt="<?= e($product['name']) ?>" class="product-main-view-img" loading="lazy" onerror="this.onerror=null; this.src='<?= $placeholderUrl ?>';">
            </a>
        </div>

        <!-- Thumbnails Gallery Row -->
        <?php if (count($thumbnails) > 1): ?>
            <div class="product-thumbs-grid" aria-label="Product angles">
                <?php foreach ($thumbnails as $idx => $tImg): ?>
                    <button type="button" class="thumb-btn <?= $idx === 0 ? 'active' : '' ?>" data-img-src="<?= e($tImg) ?>" aria-label="View angle <?= $idx + 1 ?>">
                        <img src="<?= e($tImg) ?>" alt="Angle <?= $idx + 1 ?>" loading="lazy" onerror="this.onerror=null; this.src='<?= $placeholderUrl ?>';">
                    </button>
                <?php endforeach; ?>
            </div>
        <?php else: ?>
            <div class="product-thumbs-spacer"></div>
        <?php endif; ?>

        <!-- Content Area: Editorial Minimalist -->
        <div class="product-details-body editorial-details-body">
            <!-- Atelier Collection Eyebrow -->
            <span class="editorial-collection-tag"><?= strtoupper(e(!empty($brandName) ? $brandName . ' · ATELIER' : 'ATELIER COLLECTION')) ?></span>

            <!-- Product Title (Editorial Serif) -->
            <h3 class="product-title editorial-title">
                <a href="<?= $productUrl ?>"><?= e($product['name']) ?></a>
            </h3>

            <!-- Price Row (Refined Minimalist) -->
            <div class="product-price-section editorial-price-section">
                <?php if ($hasDiscount): ?>
                    <span class="price-discounted"><?= $discPriceFormatted ?></span>
                    <span class="price-original"><?= $priceFormatted ?></span>
                    <span class="price-off-badge"><?= $discountPercent ?>% OFF</span>
                <?php else: ?>
                    <span class="price-discounted"><?= $priceFormatted ?></span>
                <?php endif; ?>
            </div>

            <!-- Architectural Specs Capsule -->
            <div class="editorial-specs-capsule" title="<?= e($specsText) ?>">
                <span><?= e($specsText) ?></span>
            </div>

            <!-- Action Buttons: Sleek Editorial Pill -->
            <div class="product-actions-grid editorial-actions-grid">
                <button type="button" class="btn-card-action btn-add-cart editorial-btn-add" data-product-id="<?= (int)$product['id'] ?>" aria-label="Add <?= e($product['name']) ?> to cart">
                    <span>Add to Cart</span>
                </button>
            </div>
        </div>
    </article>
    <?php
    return ob_get_clean();
}
