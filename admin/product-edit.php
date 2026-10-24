<?php
/**
 * Rangparia Vision - Admin Edit Product
 * Logic lives in includes/product_form.php (shared with product-add.php).
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/product_form.php';

requireAdmin();
$db = getDB();

$id = (int)($_GET['id'] ?? 0);
if ($id <= 0) {
    header('Location: ' . ADMIN_URL . 'products.php');
    exit;
}

$stmt = $db->prepare("SELECT * FROM products WHERE id = ?");
$stmt->execute([$id]);
$product = $stmt->fetch();

if (!$product) {
    setFlash('danger', 'Product not found.');
    header('Location: ' . ADMIN_URL . 'products.php');
    exit;
}

$brands     = $db->query("SELECT id, name FROM brands WHERE is_active = 1 OR id = " . (int)($product['brand_id'] ?? 0) . " ORDER BY name ASC")->fetchAll();
$categories = $db->query("SELECT id, name FROM categories WHERE is_active = 1 OR id = " . (int)($product['category_id'] ?? 0) . " ORDER BY display_order ASC, name ASC")->fetchAll();
$migrationReady = pfMigrationReady($db);

$errors = [];
$post   = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $post = $_POST;
    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        $v = pfValuesFromPost($_POST);
        $errors['_form'] = 'Security token expired. Please submit again.';
    } elseif (!$migrationReady) {
        $v = pfValuesFromPost($_POST);
        $errors['_form'] = 'Database update required (see notice above).';
    } else {
        $result = pfProcess($db, $id, $_POST, $_FILES, $product);
        $v = $result['values'];
        $errors = $result['errors'];
        if ($result['id']) {
            setFlash('success', 'Product "' . $v['name'] . '" updated successfully.');
            $after = $_POST['after'] ?? 'save';
            header('Location: ' . ADMIN_URL . ($after === 'add_another' ? 'product-add.php' : 'products.php'));
            exit;
        }
    }
} else {
    // Ensure legacy primary/hover paths are mirrored in product_images so they can be managed
    if ($migrationReady) {
        pfSyncLegacyImages($db, $product);
    }
    $v = pfValuesFromProduct($product);
}

$images = pfLoadImages($db, $id);
$primaryChoice = (string)($post['primary_choice'] ?? '');
if ($primaryChoice === '') {
    foreach ($images as $im) {
        if ($im['image_path'] === $product['primary_image']) { $primaryChoice = 'img:' . (int)$im['id']; break; }
    }
    if ($primaryChoice === '' && $images) $primaryChoice = 'img:' . (int)$images[0]['id'];
}

$mode = 'edit';
$formAction = ADMIN_URL . 'product-edit.php?id=' . $id;
$productId = $id;
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Edit Product — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.2">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Edit Product: <?= e($product['name']) ?></h1>
        <p>Update details, pricing, specifications, gallery and website visibility</p>
      </div>
      <div>
        <a href="<?= ADMIN_URL ?>products.php" class="btn-admin btn-admin-secondary">&larr; Back to Products</a>
      </div>
    </header>

    <div class="admin-content-body">
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>"><?= e($f['message']) ?></div>
      <?php endforeach; ?>

      <?php require __DIR__ . '/_product_form.php'; ?>
    </div>
  </div>

</body>
</html>
