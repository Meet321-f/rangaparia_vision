<?php
/**
 * Rangparia Vision - Shared Product Form Logic
 * Used by admin/product-add.php and admin/product-edit.php so both workflows
 * validate, map and persist exactly the same fields.
 *
 * Field -> column map
 *   Product Name        products.name
 *   Brand               products.brand_id          (brands table)
 *   SKU                 products.sku               (UNIQUE)
 *   Model Number        products.model_number      (migration)
 *   Category            products.category_id       (categories table)
 *   Gender              products.gender
 *   Product Type        products.product_type      (drives which spec fields apply)
 *   Description         products.description
 *   MRP                 products.price
 *   Selling Price       products.discount_price    (NULL when equal to MRP)
 *   Discount %          derived (not stored)
 *   Stock Quantity      products.stock_quantity
 *   Stock Status        derived (not stored)
 *   Frame Shape/Material/Colour  products.frame_shape / frame_material / frame_color
 *   Lens Type           products.lens_type (migration)
 *   Frame Size          products.size
 *   Product Weight (g)  products.product_weight    (migration)
 *   Featured/New/Best   products.is_featured / is_new_arrival / is_bestseller
 *   Status Active/Draft products.is_active (1 / 0)
 *   SEO Title / Meta    products.seo_title / meta_description (migration)
 *   Images              product_images (image_path, alt_text = angle label, display_order)
 *                       products.primary_image = chosen primary, hover_image = next image
 */

const PF_MAX_EXTRA_IMAGES = 6;
const PF_MAX_IMAGE_BYTES  = 5242880; // 5 MB

function pfOptions(): array {
    return [
        'genders'        => ['Men', 'Women', 'Unisex', 'Kids'],
        'types'          => ['Eyeglasses', 'Sunglasses', 'Contact Lenses', 'Optical Lenses', 'Accessories'],
        'frame_shapes'   => ['Round', 'Square', 'Aviator', 'Cat-Eye', 'Rectangle', 'Wayfarer', 'Oval', 'Other'],
        'frame_materials'=> ['Metal', 'Plastic', 'Acetate', 'Titanium', 'TR90', 'Other'],
        'lens_types'     => ['Clear', 'Polarized', 'Gradient', 'Photochromic', 'Blue Light Filter', 'Other'],
        'image_labels'   => ['Front', 'Side', 'Close-up', 'Other'],
        'frame_group'    => ['Eyeglasses', 'Sunglasses'],
        'lens_group'     => ['Eyeglasses', 'Sunglasses', 'Contact Lenses', 'Optical Lenses'],
        'mimes'          => ['image/jpeg' => ['jpg', 'jpeg'], 'image/png' => ['png'], 'image/webp' => ['webp'], 'image/gif' => ['gif']],
    ];
}

/** True when the migration columns exist. */
function pfMigrationReady(PDO $db): bool {
    try {
        $need = ['model_number', 'lens_type', 'product_weight', 'seo_title', 'meta_description'];
        $cols = $db->query("SHOW COLUMNS FROM products")->fetchAll(PDO::FETCH_COLUMN);
        return count(array_diff($need, $cols)) === 0;
    } catch (PDOException $e) {
        return false;
    }
}

/** Split a saved value into [select value, custom text] for a dropdown with "Other". */
function pfSplitSelect(?string $saved, array $list): array {
    $saved = trim((string)$saved);
    if ($saved === '') return ['', ''];
    foreach ($list as $opt) {
        if (strcasecmp($opt, $saved) === 0 && $opt !== 'Other') return [$opt, ''];
    }
    return ['Other', $saved === 'Other' ? '' : $saved];
}

function pfDefaults(): array {
    return [
        'name' => '', 'brand_id' => '', 'sku' => '', 'model_number' => '', 'category_id' => '',
        'gender' => 'Unisex', 'product_type' => 'Eyeglasses', 'description' => '',
        'mrp' => '', 'selling_price' => '', 'stock_quantity' => '0',
        'frame_shape' => '', 'frame_shape_other' => '', 'frame_material' => '', 'frame_material_other' => '',
        'frame_color' => '', 'lens_type' => '', 'lens_type_other' => '',
        'size' => '', 'product_weight' => '',
        'is_featured' => '0', 'is_new_arrival' => '0', 'is_bestseller' => '0', 'status' => 'active',
        'seo_title' => '', 'meta_description' => '',
    ];
}

/** Form values from a DB product row (edit mode). */
function pfValuesFromProduct(array $p): array {
    $o = pfOptions();
    $v = pfDefaults();
    $price = (float)$p['price'];
    $sell  = (isset($p['discount_price']) && $p['discount_price'] !== null && (float)$p['discount_price'] > 0 && (float)$p['discount_price'] < $price)
        ? (float)$p['discount_price'] : $price;

    [$v['frame_shape'], $v['frame_shape_other']]       = pfSplitSelect($p['frame_shape'] ?? '', $o['frame_shapes']);
    [$v['frame_material'], $v['frame_material_other']] = pfSplitSelect($p['frame_material'] ?? '', $o['frame_materials']);
    [$v['lens_type'], $v['lens_type_other']]           = pfSplitSelect($p['lens_type'] ?? '', $o['lens_types']);

    return array_merge($v, [
        'name' => (string)$p['name'], 'brand_id' => (string)($p['brand_id'] ?? ''), 'sku' => (string)$p['sku'],
        'model_number' => (string)($p['model_number'] ?? ''), 'category_id' => (string)($p['category_id'] ?? ''),
        'gender' => (string)$p['gender'], 'product_type' => (string)$p['product_type'],
        'description' => (string)($p['description'] ?? ''),
        'mrp' => number_format($price, 2, '.', ''), 'selling_price' => number_format($sell, 2, '.', ''),
        'stock_quantity' => (string)(int)$p['stock_quantity'],
        'frame_color' => (string)($p['frame_color'] ?? ''),
        'size' => (string)($p['size'] ?? ''),
        'product_weight' => ($p['product_weight'] ?? null) !== null ? rtrim(rtrim(number_format((float)$p['product_weight'], 2, '.', ''), '0'), '.') : '',
        'is_featured' => (string)(int)$p['is_featured'], 'is_new_arrival' => (string)(int)$p['is_new_arrival'],
        'is_bestseller' => (string)(int)$p['is_bestseller'],
        'status' => !empty($p['is_active']) ? 'active' : 'draft',
        'seo_title' => (string)($p['seo_title'] ?? ''), 'meta_description' => (string)($p['meta_description'] ?? ''),
    ]);
}

/** Form values from POST (raw, trimmed strings) so they can be re-displayed after an error. */
function pfValuesFromPost(array $post): array {
    $v = pfDefaults();
    foreach (array_keys($v) as $k) {
        if (isset($post[$k]) && is_string($post[$k])) $v[$k] = trim($post[$k]);
    }
    return $v;
}

/** Validate an uploaded file without moving it. Returns error message or null (null also if no file chosen). */
function pfCheckUpload(?array $f): ?string {
    if (!$f || ($f['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) return null;
    switch ($f['error']) {
        case UPLOAD_ERR_OK: break;
        case UPLOAD_ERR_INI_SIZE:
        case UPLOAD_ERR_FORM_SIZE: return 'File is larger than the server upload limit.';
        case UPLOAD_ERR_PARTIAL:   return 'File was only partially uploaded. Please retry.';
        case UPLOAD_ERR_NO_TMP_DIR:
        case UPLOAD_ERR_CANT_WRITE:
        case UPLOAD_ERR_EXTENSION: return 'Server could not store the upload (temporary folder problem).';
        default: return 'Upload failed (error code ' . (int)$f['error'] . ').';
    }
    if (!is_uploaded_file($f['tmp_name'])) return 'Invalid upload.';
    if ($f['size'] > PF_MAX_IMAGE_BYTES) return 'Image exceeds the 5 MB limit.';
    if ($f['size'] <= 0) return 'Image file is empty.';

    $o = pfOptions();
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    $ext  = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
    if (!isset($o['mimes'][$mime]))              return 'Only JPG, PNG, WEBP or GIF images are allowed.';
    if (!in_array($ext, $o['mimes'][$mime], true)) return 'File extension does not match the image type.';
    if (@getimagesize($f['tmp_name']) === false) return 'File is not a valid image.';
    return null;
}

/** Move an already-validated upload into uploads/products/ with a safe random filename. */
function pfMoveUpload(array $f): ?string {
    $o = pfOptions();
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    $ext  = $o['mimes'][$mime][0] ?? null;
    if (!$ext) return null;
    $dir = ROOT_PATH . 'uploads' . DIRECTORY_SEPARATOR . 'products' . DIRECTORY_SEPARATOR;
    if (!is_dir($dir)) @mkdir($dir, 0755, true);
    $name = 'rp_' . bin2hex(random_bytes(10)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], $dir . $name)) return null;
    return 'uploads/products/' . $name;
}

/** Normalise an uploaded-files array entry for index $i of a multi-field (e.g. new_image[0]). */
function pfFileAt(array $files, string $field, int $i): ?array {
    if (!isset($files[$field]['name'][$i])) return null;
    return [
        'name' => $files[$field]['name'][$i], 'type' => $files[$field]['type'][$i],
        'tmp_name' => $files[$field]['tmp_name'][$i], 'error' => $files[$field]['error'][$i],
        'size' => $files[$field]['size'][$i],
    ];
}

function pfLabelFrom(string $label, string $custom): string {
    $o = pfOptions();
    if ($label === 'Other') return mb_substr($custom !== '' ? $custom : 'Other', 0, 150);
    return in_array($label, $o['image_labels'], true) ? $label : 'Front';
}

/** Produce a short, unique code when the administrator leaves SKU blank. */
function pfGenerateSku(PDO $db): string {
    do {
        $sku = 'RP-' . date('Ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
        $check = $db->prepare('SELECT 1 FROM products WHERE sku = ? LIMIT 1');
        $check->execute([$sku]);
    } while ($check->fetchColumn());
    return $sku;
}

/** Validate an externally hosted image URL stored in product_images. */
function pfImageLink(string $url) {
    $url = trim($url);
    if ($url === '') return null;
    if (mb_strlen($url) > 255 || !filter_var($url, FILTER_VALIDATE_URL)) return false;
    $scheme = strtolower((string)parse_url($url, PHP_URL_SCHEME));
    return in_array($scheme, ['http', 'https'], true) ? $url : false;
}

/** Existing gallery rows for a product. */
function pfLoadImages(PDO $db, int $productId): array {
    $s = $db->prepare("SELECT * FROM product_images WHERE product_id = ? ORDER BY display_order ASC, id ASC");
    $s->execute([$productId]);
    return $s->fetchAll();
}

/**
 * Legacy products (seed data) keep primary/hover paths only in products.*.
 * Mirror them into product_images once so the editor can show/reorder/remove them.
 */
function pfSyncLegacyImages(PDO $db, array $product): void {
    $rows  = pfLoadImages($db, (int)$product['id']);
    $paths = array_column($rows, 'image_path');
    $ins   = $db->prepare("INSERT INTO product_images (product_id, image_path, alt_text, display_order) VALUES (?, ?, ?, ?)");
    $n = count($rows);
    foreach ([['primary_image', 'Front'], ['hover_image', 'Side']] as [$col, $label]) {
        $p = $product[$col] ?? null;
        if ($p && !in_array($p, $paths, true)) {
            $ins->execute([(int)$product['id'], $p, $label, ++$n]);
            $paths[] = $p;
        }
    }
}

/**
 * Validate + persist a product (create when $id is null, update otherwise).
 * Returns ['id' => int|null, 'errors' => array, 'values' => array].
 * $errors keys are field names; '_form' holds general messages.
 */
function pfProcess(PDO $db, ?int $id, array $post, array $files, ?array $existing): array {
    $o      = pfOptions();
    $v      = pfValuesFromPost($post);
    $errors = [];

    // ---- Basic information -------------------------------------------------
    if ($v['name'] === '' )                          $errors['name'] = 'Product name is required.';
    elseif (mb_strlen($v['name']) > 200)             $errors['name'] = 'Product name must be 200 characters or fewer.';

    $brandId = ctype_digit($v['brand_id']) ? (int)$v['brand_id'] : 0;
    if ($brandId <= 0) {
        $errors['brand_id'] = 'Please select a brand.';
    } else {
        $c = $db->prepare("SELECT 1 FROM brands WHERE id = ?"); $c->execute([$brandId]);
        if (!$c->fetchColumn()) $errors['brand_id'] = 'Selected brand does not exist.';
    }

    if ($v['sku'] === '') {
        // Keep the original code during an edit; generate one only for a new product.
        $v['sku'] = $id !== null && !empty($existing['sku']) ? (string)$existing['sku'] : pfGenerateSku($db);
    }
    if (!preg_match('~^[A-Za-z0-9][A-Za-z0-9._/\-]{0,49}$~', $v['sku'])) {
        $errors['sku'] = 'SKU may only contain letters, numbers, dot, dash, underscore or slash (max 50).';
    } else {
        $c = $db->prepare("SELECT id FROM products WHERE sku = ? AND id <> ? LIMIT 1");
        $c->execute([$v['sku'], (int)$id]);
        if ($c->fetchColumn()) $errors['sku'] = 'This SKU is already used by another product.';
    }

    if (mb_strlen($v['model_number']) > 80) $errors['model_number'] = 'Model number must be 80 characters or fewer.';

    // Category is optional
    $categoryId = null;
    if (isset($v['category_id']) && ctype_digit((string)$v['category_id']) && (int)$v['category_id'] > 0) {
        $candidate = (int)$v['category_id'];
        $c = $db->prepare("SELECT 1 FROM categories WHERE id = ?"); $c->execute([$candidate]);
        if ($c->fetchColumn()) {
            $categoryId = $candidate;
        } else {
            $errors['category_id'] = 'Selected category does not exist.';
        }
    } elseif ($existing && !empty($existing['category_id'])) {
        $categoryId = (int)$existing['category_id'];
    }

    if (!in_array($v['gender'], $o['genders'], true))       $errors['gender'] = 'Choose a valid gender.';
    if (!in_array($v['product_type'], $o['types'], true))   $errors['product_type'] = 'Choose a valid product type.';
    if (mb_strlen($v['description']) > 20000)               $errors['description'] = 'Description is too long.';

    // ---- Pricing & inventory ----------------------------------------------
    $mrp = $sell = null;
    if ($v['mrp'] === '' || !is_numeric($v['mrp']))                { $errors['mrp'] = 'MRP is required and must be a number.'; }
    elseif ((float)$v['mrp'] <= 0)                                  { $errors['mrp'] = 'MRP must be greater than zero.'; }
    elseif ((float)$v['mrp'] > 99999999.99)                         { $errors['mrp'] = 'MRP is too large.'; }
    else $mrp = round((float)$v['mrp'], 2);

    if ($v['selling_price'] === '' || !is_numeric($v['selling_price'])) { $errors['selling_price'] = 'Selling price is required and must be a number.'; }
    elseif ((float)$v['selling_price'] < 0)                             { $errors['selling_price'] = 'Selling price cannot be negative.'; }
    elseif ((float)$v['selling_price'] > 99999999.99)                   { $errors['selling_price'] = 'Selling price is too large.'; }
    else $sell = round((float)$v['selling_price'], 2);

    if ($mrp !== null && $sell !== null && $sell > $mrp) $errors['selling_price'] = 'Selling price cannot exceed MRP.';

    $stock = 0;
    if ($v['stock_quantity'] === '' || !ctype_digit($v['stock_quantity'])) $errors['stock_quantity'] = 'Stock must be a whole number of zero or more.';
    elseif ((int)$v['stock_quantity'] > 1000000)                            $errors['stock_quantity'] = 'Stock quantity is too large.';
    else $stock = (int)$v['stock_quantity'];

    // ---- Specifications (only those applicable to the product type) -------
    $frameApplies = in_array($v['product_type'], $o['frame_group'], true);
    $lensApplies  = in_array($v['product_type'], $o['lens_group'], true);

    $resolve = function (string $field) use ($v, &$errors): ?string {
        $sel = $v[$field]; $other = $v[$field . '_other'];
        if ($sel === '') return null;
        if ($sel === 'Other') {
            if (mb_strlen($other) > 60) { $errors[$field] = 'Custom value must be 60 characters or fewer.'; }
            return $other !== '' ? $other : 'Other';
        }
        return $sel;
    };
    $frameShape = $frameMaterial = $frameColor = $lensType = null;
    if ($frameApplies) {
        $frameShape    = $resolve('frame_shape');
        $frameMaterial = $resolve('frame_material');
        $frameColor    = $v['frame_color'] !== '' ? $v['frame_color'] : null;
        foreach (['frame_shape' => $o['frame_shapes'], 'frame_material' => $o['frame_materials']] as $f => $list) {
            if ($v[$f] !== '' && !in_array($v[$f], $list, true)) $errors[$f] = 'Choose one of the listed options.';
        }
        if ($frameColor !== null && mb_strlen($frameColor) > 60) $errors['frame_color'] = 'Frame colour must be 60 characters or fewer.';
    }
    if ($lensApplies) {
        $lensType  = $resolve('lens_type');
        if ($v['lens_type'] !== '' && !in_array($v['lens_type'], $o['lens_types'], true)) $errors['lens_type'] = 'Choose one of the listed options.';
    }
    $size = $v['size'] !== '' ? $v['size'] : null;
    if ($size !== null && mb_strlen($size) > 50) $errors['size'] = 'Size must be 50 characters or fewer.';
    $weight = null;
    if ($v['product_weight'] !== '') {
        if (!is_numeric($v['product_weight']) || (float)$v['product_weight'] < 0 || (float)$v['product_weight'] > 99999) $errors['product_weight'] = 'Weight must be a number of grams (0 or more).';
        else $weight = round((float)$v['product_weight'], 2);
    }

    // ---- Website display & SEO --------------------------------------------
    $isFeatured = $v['is_featured'] === '1' ? 1 : 0;
    $isNew      = $v['is_new_arrival'] === '1' ? 1 : 0;
    $isBest     = $v['is_bestseller'] === '1' ? 1 : 0;
    if (!in_array($v['status'], ['active', 'draft'], true)) $errors['status'] = 'Choose Active or Draft.';
    $isActive = $v['status'] === 'active' ? 1 : 0;
    if (mb_strlen($v['seo_title']) > 160)        $errors['seo_title'] = 'SEO title must be 160 characters or fewer.';
    if (mb_strlen($v['meta_description']) > 320) $errors['meta_description'] = 'Meta description must be 320 characters or fewer.';

    // ---- Images: plan + validate before touching disk/DB -------------------
    $existingImages = $id ? pfLoadImages($db, $id) : [];
    $existingById   = [];
    foreach ($existingImages as $im) $existingById[(int)$im['id']] = $im;

    $removeIds = [];
    foreach ((array)($post['remove_image'] ?? []) as $rid) {
        if (ctype_digit((string)$rid) && isset($existingById[(int)$rid])) $removeIds[(int)$rid] = true;
    }

    $uploads = []; // key => ['file'=>, 'label'=>, 'order'=>]
    $links = [];   // key => ['path'=>, 'label'=>, 'order'=>]
    $mainFile = $files['main_image'] ?? null;
    $mainLink = pfImageLink((string)($post['main_image_url'] ?? ''));
    if ($mainLink === false) $errors['main_image_url'] = 'Enter a valid http or https image link (max 255 characters).';
    if ($mainFile && $mainFile['error'] !== UPLOAD_ERR_NO_FILE && $mainLink) $errors['main_image'] = 'Choose an image file or paste an image link, not both.';
    if ($mainFile && $mainFile['error'] !== UPLOAD_ERR_NO_FILE) {
        if ($e = pfCheckUpload($mainFile)) $errors['main_image'] = $e;
        else $uploads['main'] = [
            'file' => $mainFile,
            'label' => pfLabelFrom((string)($post['main_label'] ?? 'Front'), trim((string)($post['main_label_text'] ?? ''))),
            'order' => max(0, (int)($post['main_order'] ?? 1)),
        ];
    } elseif ($mainLink) {
        $links['main'] = ['path' => $mainLink, 'label' => pfLabelFrom((string)($post['main_label'] ?? 'Front'), trim((string)($post['main_label_text'] ?? ''))), 'order' => max(0, (int)($post['main_order'] ?? 1))];
    } elseif (!$id) {
        $errors['main_image'] = 'Main product image is required.';
    }
    for ($i = 0; $i < PF_MAX_EXTRA_IMAGES; $i++) {
        $f = pfFileAt($files, 'new_image', $i);
        if (!$f || $f['error'] === UPLOAD_ERR_NO_FILE) continue;
        if ($e = pfCheckUpload($f)) { $errors['new_image_' . $i] = $e; continue; }
        $uploads['new:' . $i] = [
            'file' => $f,
            'label' => pfLabelFrom((string)($post['new_label'][$i] ?? 'Side'), trim((string)($post['new_label_text'][$i] ?? ''))),
            'order' => max(0, (int)($post['new_order'][$i] ?? ($i + 2))),
        ];
    }
    for ($i = 0; $i < PF_MAX_EXTRA_IMAGES; $i++) {
        $link = pfImageLink((string)($post['new_image_url'][$i] ?? ''));
        $file = pfFileAt($files, 'new_image', $i);
        if ($link === false) { $errors['new_image_url_' . $i] = 'Enter a valid http or https image link.'; continue; }
        if (!$link) continue;
        if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) { $errors['new_image_' . $i] = 'Choose an image file or paste an image link, not both.'; continue; }
        $links['new:' . $i] = ['path' => $link, 'label' => pfLabelFrom((string)($post['new_label'][$i] ?? 'Side'), trim((string)($post['new_label_text'][$i] ?? ''))), 'order' => max(0, (int)($post['new_order'][$i] ?? ($i + 2)))];
    }

    $remaining = count($existingById) - count($removeIds);
    if ($remaining + count($uploads) + count($links) > PF_MAX_EXTRA_IMAGES + 1) {
        $errors['images'] = 'A product can have at most ' . (PF_MAX_EXTRA_IMAGES + 1) . ' images (1 main + ' . PF_MAX_EXTRA_IMAGES . ' additional). Remove some before adding more.';
    }
    if ($id && $existingById && $remaining + count($uploads) + count($links) === 0) {
        $errors['images'] = 'A product must keep at least one image.';
    }

    if ($errors) return ['id' => null, 'errors' => $errors, 'values' => $v];

    // ---- Persist inside one transaction ------------------------------------
    $movedFiles = [];
    $deleteFiles = [];
    try {
        $db->beginTransaction();

        $discountColumn = ($sell < $mrp) ? $sell : null;
        $shortDesc = $v['description'] !== '' ? mb_substr(trim(preg_replace('~\s+~', ' ', strip_tags($v['description']))), 0, 300) : null;

        if ($id === null) {
            $slug = slugify($v['name'] . '-' . $v['sku']);
            $base = $slug; $n = 2;
            $chk = $db->prepare("SELECT 1 FROM products WHERE slug = ?");
            while (true) { $chk->execute([$slug]); if (!$chk->fetchColumn()) break; $slug = $base . '-' . $n++; }

            $st = $db->prepare("INSERT INTO products
                (sku, model_number, name, slug, brand_id, category_id, gender, product_type,
                 frame_shape, frame_material, frame_color, lens_type, size, product_weight,
                 short_description, description, price, discount_price, stock_quantity,
                 is_featured, is_new_arrival, is_bestseller, is_active, seo_title, meta_description)
                VALUES
                (:sku, :model, :name, :slug, :brand, :cat, :gender, :ptype,
                 :shape, :material, :fcolor, :ltype, :size, :weight,
                 :short, :descr, :price, :disc, :stock,
                 :feat, :newa, :best, :active, :seot, :meta)");
            $st->execute([
                ':sku' => $v['sku'], ':model' => $v['model_number'] ?: null, ':name' => $v['name'], ':slug' => $slug,
                ':brand' => $brandId, ':cat' => $categoryId, ':gender' => $v['gender'], ':ptype' => $v['product_type'],
                ':shape' => $frameShape, ':material' => $frameMaterial, ':fcolor' => $frameColor,
                ':ltype' => $lensType, ':size' => $size, ':weight' => $weight,
                ':short' => $shortDesc, ':descr' => $v['description'] ?: null, ':price' => $mrp, ':disc' => $discountColumn,
                ':stock' => $stock, ':feat' => $isFeatured, ':newa' => $isNew, ':best' => $isBest, ':active' => $isActive,
                ':seot' => $v['seo_title'] ?: null, ':meta' => $v['meta_description'] ?: null,
            ]);
            $id = (int)$db->lastInsertId();
            $newProduct = true;
        } else {
            $newProduct = false;
            $keepShort = !empty($existing['short_description']) ? $existing['short_description'] : $shortDesc;
            $st = $db->prepare("UPDATE products SET
                sku=:sku, model_number=:model, name=:name, brand_id=:brand, category_id=:cat, gender=:gender, product_type=:ptype,
                frame_shape=:shape, frame_material=:material, frame_color=:fcolor, lens_type=:ltype,
                size=:size, product_weight=:weight, short_description=:short, description=:descr,
                price=:price, discount_price=:disc, stock_quantity=:stock,
                is_featured=:feat, is_new_arrival=:newa, is_bestseller=:best, is_active=:active,
                seo_title=:seot, meta_description=:meta
                WHERE id=:id");
            $st->execute([
                ':sku' => $v['sku'], ':model' => $v['model_number'] ?: null, ':name' => $v['name'],
                ':brand' => $brandId, ':cat' => $categoryId, ':gender' => $v['gender'], ':ptype' => $v['product_type'],
                ':shape' => $frameShape, ':material' => $frameMaterial, ':fcolor' => $frameColor,
                ':ltype' => $lensType, ':size' => $size, ':weight' => $weight,
                ':short' => $keepShort, ':descr' => $v['description'] ?: null, ':price' => $mrp, ':disc' => $discountColumn,
                ':stock' => $stock, ':feat' => $isFeatured, ':newa' => $isNew, ':best' => $isBest, ':active' => $isActive,
                ':seot' => $v['seo_title'] ?: null, ':meta' => $v['meta_description'] ?: null, ':id' => $id,
            ]);
        }

        // Remove images marked for deletion
        foreach (array_keys($removeIds) as $rid) {
            $db->prepare("DELETE FROM product_images WHERE id = ? AND product_id = ?")->execute([$rid, $id]);
            $deleteFiles[] = $existingById[$rid]['image_path'];
        }
        // Update label/order of kept images
        $upd = $db->prepare("UPDATE product_images SET alt_text = ?, display_order = ? WHERE id = ? AND product_id = ?");
        $keptPaths = [];   // id => ['path','order']
        foreach ($existingById as $rid => $im) {
            if (isset($removeIds[$rid])) continue;
            $label = pfLabelFrom((string)($post['img_label'][$rid] ?? ($im['alt_text'] ?? 'Front')), trim((string)($post['img_label_text'][$rid] ?? '')));
            if (!isset($post['img_label'][$rid])) $label = (string)$im['alt_text'];
            $order = isset($post['img_order'][$rid]) ? max(0, (int)$post['img_order'][$rid]) : (int)$im['display_order'];
            $upd->execute([$label, $order, $rid, $id]);
            $keptPaths['img:' . $rid] = ['path' => $im['image_path'], 'order' => $order];
        }
        // Store new uploads
        $ins = $db->prepare("INSERT INTO product_images (product_id, image_path, alt_text, display_order) VALUES (?, ?, ?, ?)");
        $newPaths = [];
        foreach ($uploads as $key => $u) {
            $path = pfMoveUpload($u['file']);
            if (!$path) throw new RuntimeException('Could not store an uploaded image. Check folder permissions for uploads/products.');
            $movedFiles[] = $path;
            $ins->execute([$id, $path, $u['label'], $u['order']]);
            $keptPaths[$key] = ['path' => $path, 'order' => $u['order']];
        }
        // Store externally hosted image links alongside uploaded image paths.
        foreach ($links as $key => $link) {
            $ins->execute([$id, $link['path'], $link['label'], $link['order']]);
            $keptPaths[$key] = ['path' => $link['path'], 'order' => $link['order']];
        }

        // Pick primary: a freshly uploaded main image wins, else the radio choice, else the lowest order.
        $choice = (string)($post['primary_choice'] ?? '');
        if (isset($uploads['main']))                 $choice = 'main';
        if (!isset($keptPaths[$choice])) {
            $choice = null;
            $best = PHP_INT_MAX;
            foreach ($keptPaths as $k => $info) { if ($info['order'] < $best) { $best = $info['order']; $choice = $k; } }
        }
        $primaryPath = $choice ? $keptPaths[$choice]['path'] : null;
        $hoverPath = null;
        $sorted = $keptPaths;
        uasort($sorted, fn($a, $b) => $a['order'] <=> $b['order']);
        foreach ($sorted as $info) { if ($info['path'] !== $primaryPath) { $hoverPath = $info['path']; break; } }

        if ($keptPaths) {
            $db->prepare("UPDATE products SET primary_image = ?, hover_image = ? WHERE id = ?")->execute([$primaryPath, $hoverPath, $id]);
        } else {
            $db->prepare("UPDATE products SET primary_image = NULL, hover_image = NULL WHERE id = ?")->execute([$id]);
        }

        $db->commit();
    } catch (Throwable $e) {
        if ($db->inTransaction()) $db->rollBack();
        foreach ($movedFiles as $p) { $abs = ROOT_PATH . $p; if (is_file($abs)) @unlink($abs); }
        $isDup = ($e instanceof PDOException) && ($e->errorInfo[1] ?? 0) == 1062;
        if ($isDup) $errors['sku'] = 'This SKU (or generated URL slug) is already used by another product.';
        else        $errors['_form'] = 'Could not save the product: ' . $e->getMessage();
        return ['id' => null, 'errors' => $errors, 'values' => $v];
    }

    // Remove removed image files from disk only for files uploaded through this form and no longer referenced.
    foreach ($deleteFiles as $p) {
        if (strpos($p, 'uploads/products/') !== 0) continue;
        $ref = $db->prepare("SELECT COUNT(*) FROM product_images WHERE image_path = ?"); $ref->execute([$p]);
        $ref2 = $db->prepare("SELECT COUNT(*) FROM products WHERE primary_image = ? OR hover_image = ?"); $ref2->execute([$p, $p]);
        if ((int)$ref->fetchColumn() === 0 && (int)$ref2->fetchColumn() === 0) {
            $abs = ROOT_PATH . $p; if (is_file($abs)) @unlink($abs);
        }
    }

    return ['id' => $id, 'errors' => [], 'values' => $v];
}
