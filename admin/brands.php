<?php
/**
 * Rangparia Vision - Admin Brand & Marquee Management
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

// Delete Action
if (isset($_GET['delete']) && is_numeric($_GET['delete'])) {
    $delId = (int)$_GET['delete'];
    try {
        $del = $db->prepare("DELETE FROM brands WHERE id = ?");
        $del->execute([$delId]);
        setFlash('success', 'Brand removed.');
    } catch (PDOException $e) {
        setFlash('danger', 'Error removing brand.');
    }
    header('Location: ' . ADMIN_URL . 'brands.php');
    exit;
}

// Add or Edit Brand Submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        setFlash('danger', 'CSRF verification failed.');
    } else {
        $brandId       = !empty($_POST['brand_id']) ? (int)$_POST['brand_id'] : 0;
        $name          = trim($_POST['name'] ?? '');
        $description   = trim($_POST['description'] ?? '');
        $displayOrder  = (int)($_POST['display_order'] ?? 0);
        $isLensBrand   = isset($_POST['is_lens_brand']) ? 1 : 0;
        $showInMarquee = isset($_POST['show_in_marquee']) ? 1 : 0;
        $isActive      = isset($_POST['is_active']) ? 1 : 0;

        if (empty($name)) {
            setFlash('danger', 'Brand name is required.');
        } else {
            $slug = slugify($name);

            // Handle optional logo upload
            $logoPath = null;
            if (!empty($_FILES['logo']['name'])) {
                $logoPath = handleImageUpload($_FILES['logo'], 'brands/');
            }

            if ($brandId > 0) {
                // Update
                if ($logoPath) {
                    $stmt = $db->prepare("UPDATE brands SET name=?, slug=?, description=?, logo=?, display_order=?, is_lens_brand=?, show_in_marquee=?, is_active=? WHERE id=?");
                    $stmt->execute([$name, $slug, $description, $logoPath, $displayOrder, $isLensBrand, $showInMarquee, $isActive, $brandId]);
                } else {
                    $stmt = $db->prepare("UPDATE brands SET name=?, slug=?, description=?, display_order=?, is_lens_brand=?, show_in_marquee=?, is_active=? WHERE id=?");
                    $stmt->execute([$name, $slug, $description, $displayOrder, $isLensBrand, $showInMarquee, $isActive, $brandId]);
                }
                setFlash('success', 'Brand "' . $name . '" updated successfully.');
            } else {
                // Create
                $stmt = $db->prepare("INSERT INTO brands (name, slug, description, logo, display_order, is_lens_brand, show_in_marquee, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([$name, $slug, $description, $logoPath, $displayOrder, $isLensBrand, $showInMarquee, $isActive]);
                setFlash('success', 'Brand "' . $name . '" added to portfolio.');
            }
        }
    }
    header('Location: ' . ADMIN_URL . 'brands.php');
    exit;
}

$editBrand = null;
if (isset($_GET['edit']) && is_numeric($_GET['edit'])) {
    $eStmt = $db->prepare("SELECT * FROM brands WHERE id = ?");
    $eStmt->execute([(int)$_GET['edit']]);
    $editBrand = $eStmt->fetch();
}

// Fetch all brands
$brands = $db->query("
    SELECT b.*, COUNT(p.id) as product_count 
    FROM brands b 
    LEFT JOIN products p ON b.id = p.brand_id 
    GROUP BY b.id 
    ORDER BY b.display_order ASC, b.name ASC
")->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Brand & Marquee Management — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.0">
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Brand & Marquee Management</h1>
        <p>Curate optical portfolios, upload brand logos, and control homepage ticker appearance</p>
      </div>
      <div>
        <a href="<?= BASE_URL ?>brands.php" target="_blank" class="btn-admin btn-admin-secondary">Preview Public Brands &rarr;</a>
      </div>
    </header>

    <div class="admin-content-body">
      
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; align-items: start;">
        
        <!-- Brands Table -->
        <div class="card-box">
          <div class="card-box-header">
            <h2 class="card-box-title">Brand Portfolio (<?= count($brands) ?> Records)</h2>
            <span style="font-size: 0.8rem; color: var(--text-muted);">Handwritten list + lens partners</span>
          </div>

          <table class="admin-table">
            <thead>
              <tr>
                <th>Logo</th>
                <th>Brand Name</th>
                <th>Type</th>
                <th>Marquee Ticker</th>
                <th>Products</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($brands as $b): ?>
                <tr>
                  <td style="width: 60px;">
                    <?php if (!empty($b['logo']) && file_exists(ROOT_PATH . $b['logo'])): ?>
                      <img src="<?= BASE_URL . e($b['logo']) ?>" alt="" style="max-height: 28px; max-width: 50px; object-fit: contain;">
                    <?php else: ?>
                      <span style="font-size: 0.72rem; color: var(--admin-text-muted);">None</span>
                    <?php endif; ?>
                  </td>
                  <td>
                    <strong><?= e($b['name']) ?></strong>
                    <div style="font-size: 0.72rem; color: var(--admin-text-muted);"><?= e($b['description'] ?: 'Optical Brand') ?></div>
                  </td>
                  <td>
                    <span class="status-pill status-<?= $b['is_lens_brand'] ? 'processing' : 'delivered' ?>">
                      <?= $b['is_lens_brand'] ? 'LENS' : 'EYEWEAR' ?>
                    </span>
                  </td>
                  <td>
                    <span class="status-pill status-<?= $b['show_in_marquee'] ? 'delivered' : 'cancelled' ?>">
                      <?= $b['show_in_marquee'] ? 'SHOWN' : 'HIDDEN' ?>
                    </span>
                  </td>
                  <td>
                    <strong><?= (int)$b['product_count'] ?></strong>
                  </td>
                  <td>
                    <div style="display: flex; gap: 0.4rem;">
                      <a href="<?= ADMIN_URL ?>brands.php?edit=<?= (int)$b['id'] ?>" class="btn-admin btn-admin-secondary" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Edit</a>
                      <a href="<?= ADMIN_URL ?>brands.php?delete=<?= (int)$b['id'] ?>" onclick="return confirm('Delete this brand?');" class="btn-admin btn-admin-danger" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Delete</a>
                    </div>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>

        <!-- Add / Edit Brand Form -->
        <div class="card-box">
          <h3 class="card-box-title" style="margin-bottom: 1.25rem;">
            <?= $editBrand ? 'Edit Brand: ' . e($editBrand['name']) : 'Add Brand Record' ?>
          </h3>

          <form method="POST" action="<?= ADMIN_URL ?>brands.php" enctype="multipart/form-data">
            <?= csrf_field() ?>
            <?php if ($editBrand): ?>
              <input type="hidden" name="brand_id" value="<?= (int)$editBrand['id'] ?>">
            <?php endif; ?>

            <div class="form-group">
              <label class="form-label">Brand Name *</label>
              <input type="text" name="name" required class="form-control" value="<?= e($editBrand['name'] ?? '') ?>" placeholder="e.g. Ray-Ban, ZEISS">
            </div>

            <div class="form-group">
              <label class="form-label">Short Description</label>
              <textarea name="description" rows="2" class="form-control" placeholder="Aesthetic heritage or optical specialty..."><?= e($editBrand['description'] ?? '') ?></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Brand Logo (Monochrome or Transparent PNG/SVG)</label>
              <?php if (!empty($editBrand['logo'])): ?>
                <div class="img-preview-box" style="margin-bottom: 0.5rem;">
                  <img src="<?= BASE_URL . e($editBrand['logo']) ?>" alt="">
                </div>
              <?php endif; ?>
              <input type="file" name="logo" accept="image/*" class="form-control">
            </div>

            <div class="form-group">
              <label class="form-label">Display Order (Sorting)</label>
              <input type="number" name="display_order" class="form-control" value="<?= (int)($editBrand['display_order'] ?? (count($brands) + 1)) ?>" min="0">
            </div>

            <div style="border-top: 1px solid var(--admin-border); padding-top: 1rem; margin-top: 1.25rem;">
              <label style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.65rem; font-size: 0.88rem; cursor: pointer;">
                <input type="checkbox" name="show_in_marquee" value="1" <?= (!$editBrand || $editBrand['show_in_marquee']) ? 'checked' : '' ?>>
                <span>Show in Homepage Continuous Marquee</span>
              </label>

              <label style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.65rem; font-size: 0.88rem; cursor: pointer;">
                <input type="checkbox" name="is_lens_brand" value="1" <?= ($editBrand && $editBrand['is_lens_brand']) ? 'checked' : '' ?>>
                <span>Mark as Optical Lens Partner (Section H)</span>
              </label>

              <label style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1.5rem; font-size: 0.88rem; cursor: pointer;">
                <input type="checkbox" name="is_active" value="1" <?= (!$editBrand || $editBrand['is_active']) ? 'checked' : '' ?>>
                <span>Active</span>
              </label>

              <div style="display: flex; gap: 0.5rem;">
                <button type="submit" class="btn-admin btn-admin-primary" style="flex: 1; justify-content: center; padding: 0.85rem;">
                  <?= $editBrand ? 'Save Changes' : 'Add Brand &rarr;' ?>
                </button>
                <?php if ($editBrand): ?>
                  <a href="<?= ADMIN_URL ?>brands.php" class="btn-admin btn-admin-secondary">Cancel</a>
                <?php endif; ?>
              </div>
            </div>
          </form>
        </div>

      </div>

    </div>
  </div>

</body>
</html>
