<?php
/**
 * Rangparia Vision - Admin Add Product
 * Logic lives in includes/product_form.php (shared with product-edit.php).
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/product_form.php';

requireAdmin();
$db = getDB();

$brands     = $db->query("SELECT id, name FROM brands WHERE is_active = 1 ORDER BY name ASC")->fetchAll();
$categories = $db->query("SELECT id, name FROM categories WHERE is_active = 1 ORDER BY display_order ASC, name ASC")->fetchAll();
$migrationReady = pfMigrationReady($db);

$errors = [];
$post   = [];
$v      = pfDefaults();
$primaryChoice = 'main';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $post = $_POST;
    $primaryChoice = (string)($_POST['primary_choice'] ?? 'main');

    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        $v = pfValuesFromPost($_POST);
        $errors['_form'] = 'Security token expired. Please submit again.';
    } elseif (!$migrationReady) {
        $v = pfValuesFromPost($_POST);
        $errors['_form'] = 'Database update required (see notice above).';
    } else {
        $result = pfProcess($db, null, $_POST, $_FILES, null);
        $v = $result['values'];
        $errors = $result['errors'];
        if ($result['id']) {
            setFlash('success', 'Product "' . $v['name'] . '" saved successfully.');
            $after = $_POST['after'] ?? 'save';
            header('Location: ' . ADMIN_URL . ($after === 'add_another' ? 'product-add.php' : 'products.php'));
            exit;
        }
    }
}

$mode = 'add';
$images = [];
$formAction = ADMIN_URL . 'product-add.php';
$productId = 0;
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Add Product — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.2">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Add Product</h1>
        <p>Create a new catalogue item with pricing, specifications and gallery</p>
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
