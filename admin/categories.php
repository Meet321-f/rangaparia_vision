<?php
/**
 * Rangparia Vision - Admin Category Management
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

if (isset($_GET['delete']) && is_numeric($_GET['delete'])) {
    $delId = (int)$_GET['delete'];
    try {
        $stmt = $db->prepare("DELETE FROM categories WHERE id = ?");
        $stmt->execute([$delId]);
        setFlash('success', 'Category removed.');
    } catch (PDOException $e) {
        setFlash('danger', 'Cannot delete category in use.');
    }
    header('Location: ' . ADMIN_URL . 'categories.php');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $name  = trim($_POST['name'] ?? '');
        $desc  = trim($_POST['description'] ?? '');
        $order = (int)($_POST['display_order'] ?? 0);

        if (!empty($name)) {
            $slug = slugify($name);
            $imgPath = null;
            if (!empty($_FILES['image']['name'])) {
                $imgPath = handleImageUpload($_FILES['image'], 'products/');
            }

            $ins = $db->prepare("INSERT INTO categories (name, slug, description, image, display_order) VALUES (?, ?, ?, ?, ?)");
            $ins->execute([$name, $slug, $desc, $imgPath, $order]);
            setFlash('success', 'Category added.');
        }
    }
    header('Location: ' . ADMIN_URL . 'categories.php');
    exit;
}

$categories = $db->query("SELECT * FROM categories ORDER BY display_order ASC, id ASC")->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Category Management — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Category Management</h1>
        <p>Curate taxonomy, gender divisions, and landing visuals</p>
      </div>
    </header>

    <div class="admin-content-body">
      
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
        
        <div class="card-box">
          <div class="card-box-header">
            <h2 class="card-box-title">Active Categories</h2>
          </div>

          <table class="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Category Name</th>
                <th>Slug</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($categories as $c): ?>
                <tr>
                  <td><?= (int)$c['display_order'] ?></td>
                  <td><strong><?= e($c['name']) ?></strong></td>
                  <td><code><?= e($c['slug']) ?></code></td>
                  <td><?= e($c['description']) ?></td>
                  <td>
                    <a href="<?= ADMIN_URL ?>categories.php?delete=<?= (int)$c['id'] ?>" onclick="return confirm('Delete this category?');" class="btn-admin btn-admin-danger" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Delete</a>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>

        <div class="card-box">
          <h3 class="card-box-title" style="margin-bottom: 1.25rem;">Add Category</h3>
          <form method="POST" action="<?= ADMIN_URL ?>categories.php" enctype="multipart/form-data">
            <?= csrf_field() ?>

            <div class="form-group">
              <label class="form-label">Category Name *</label>
              <input type="text" name="name" required class="form-control" placeholder="e.g. Aviators">
            </div>

            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea name="description" rows="3" class="form-control"></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Display Order</label>
              <input type="number" name="display_order" class="form-control" value="<?= count($categories) + 1 ?>">
            </div>

            <div class="form-group">
              <label class="form-label">Category Graphic</label>
              <input type="file" name="image" accept="image/*" class="form-control">
            </div>

            <button type="submit" class="btn-admin btn-admin-primary" style="width: 100%; justify-content: center;">
              Create Category &rarr;
            </button>
          </form>
        </div>

      </div>

    </div>
  </div>

</body>
</html>
