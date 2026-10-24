<?php
/**
 * Rangparia Vision - Admin Bulk Product Import (CSV)
 * Burgundy Luxe Design System • Bilimora, Gujarat
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../includes/product_import.php';

requireAdmin();
$db = getDB();

// Handle Template Downloads
if (isset($_GET['action'])) {
    if ($_GET['action'] === 'download_template') {
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="rangparia_product_import_template_blank.csv"');
        echo piGenerateCsvTemplate(false);
        exit;
    }
    if ($_GET['action'] === 'download_sample') {
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="rangparia_product_import_sample_rayban.csv"');
        echo piGenerateCsvTemplate(true);
        exit;
    }
}

// Reset workflow if requested
if (isset($_GET['reset'])) {
    if (!empty($_SESSION['csv_import_staging']['zip_dir'])) {
        piDeleteDirRecursive($_SESSION['csv_import_staging']['zip_dir']);
    }
    unset($_SESSION['csv_import_staging']);
    header('Location: ' . ADMIN_URL . 'product-import.php');
    exit;
}

$errors = [];
$step = 1;
$parseData = null;
$importReport = null;

// Staged data from previous step if available
$staging = $_SESSION['csv_import_staging'] ?? null;
if ($staging && empty($_POST)) {
    $step = 2;
    $parseData = $staging;
}

// Process POST actions
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        $errors[] = 'Security token expired. Please refresh the page and submit again.';
    } elseif ($action === 'parse_csv') {
        // Step 1 -> Step 2: Parse and Validate
        $filePath = null;
        $fileName = 'Uploaded CSV';
        $uploadedTmp = null;

        // Check for server test file button click
        $serverTestChoice = $_POST['server_test_file'] ?? '';
        if ($serverTestChoice === 'fixed' && file_exists(ROOT_PATH . 'rangparia_vision_rayban_products_fixed.csv')) {
            $filePath = ROOT_PATH . 'rangparia_vision_rayban_products_fixed.csv';
            $fileName = 'rangparia_vision_rayban_products_fixed.csv (Server Test File)';
        } elseif ($serverTestChoice === 'stock_missing' && file_exists(ROOT_PATH . 'rangparia_vision_rayban_products.csv')) {
            $filePath = ROOT_PATH . 'rangparia_vision_rayban_products.csv';
            $fileName = 'rangparia_vision_rayban_products.csv (Validator Test File)';
        } elseif (!empty($_FILES['csv_file']['tmp_name'])) {
            $f = $_FILES['csv_file'];
            if ($f['error'] !== UPLOAD_ERR_OK) {
                $errors[] = 'CSV file upload failed (error code ' . (int)$f['error'] . ').';
            } else {
                $ext = strtolower(pathinfo($f['name'], PATHINFO_EXTENSION));
                if ($ext !== 'csv' && $ext !== 'txt') {
                    $errors[] = 'Selected file must be a .csv file.';
                } else {
                    // Move to temp storage so it persists if needed
                    $tmpDir = ROOT_PATH . 'uploads' . DIRECTORY_SEPARATOR . 'tmp_import';
                    if (!is_dir($tmpDir)) @mkdir($tmpDir, 0755, true);
                    $dest = $tmpDir . DIRECTORY_SEPARATOR . 'imp_' . bin2hex(random_bytes(6)) . '.csv';
                    if (move_uploaded_file($f['tmp_name'], $dest)) {
                        $filePath = $dest;
                        $uploadedTmp = $dest;
                        $fileName = $f['name'];
                    } else {
                        $errors[] = 'Could not save uploaded CSV for processing.';
                    }
                }
            }
        } else {
            $errors[] = 'Please select a CSV file to upload or choose a server test file.';
        }

        // Handle optional ZIP images archive
        $zipDir = null;
        if (empty($errors) && !empty($_FILES['zip_file']['tmp_name'])) {
            $zipRes = piExtractZip($_FILES['zip_file']);
            if (!$zipRes['success']) {
                $errors[] = 'ZIP extraction error: ' . $zipRes['error'];
            } else {
                $zipDir = $zipRes['dir'];
            }
        }

        if (empty($errors) && $filePath) {
            $parsed = piParseCsv($filePath);
            if (!$parsed['success']) {
                $errors[] = $parsed['error'];
                if ($uploadedTmp && file_exists($uploadedTmp)) @unlink($uploadedTmp);
            } else {
                $options = [
                    'auto_create_brands' => !empty($_POST['auto_create_brands']),
                    'download_images'    => !empty($_POST['download_images']),
                ];

                $validated = piValidateRows($db, $parsed['rows'], $options, $zipDir);

                $staging = [
                    'filename'       => $fileName,
                    'file_path'      => $filePath,
                    'zip_dir'        => $zipDir,
                    'options'        => $options,
                    'parsed_summary' => [
                        'total'         => $validated['total'],
                        'valid_count'   => $validated['valid_count'],
                        'error_count'   => $validated['error_count'],
                        'warning_count' => $validated['warning_count'],
                        'new_brands'    => $validated['new_brands'],
                    ],
                    'validated_rows' => $validated['validated_rows'],
                ];

                $_SESSION['csv_import_staging'] = $staging;
                $parseData = $staging;
                $step = 2;
            }
        }
    } elseif ($action === 'confirm_import') {
        // Step 2 -> Step 3: Execute Database Import
        if (!$staging || empty($staging['validated_rows'])) {
            $errors[] = 'Import session expired. Please re-upload your CSV file.';
            $step = 1;
        } else {
            $importMode = $_POST['import_mode'] ?? 'valid_only';
            $validRowsToImport = array_filter($staging['validated_rows'], fn($r) => $r['is_valid']);

            if (empty($validRowsToImport)) {
                $errors[] = 'There are no valid products to import. Please resolve the validation errors first.';
                $step = 2;
                $parseData = $staging;
            } else {
                $res = piImportProducts(
                    $db,
                    $validRowsToImport,
                    $staging['options'],
                    $staging['zip_dir']
                );

                if (!$res['success']) {
                    $errors[] = $res['error'];
                    $step = 2;
                    $parseData = $staging;
                } else {
                    $step = 3;
                    $importReport = [
                        'total_csv_rows' => count($staging['validated_rows']),
                        'imported_count' => $res['imported'],
                        'skipped_count'  => count($staging['validated_rows']) - count($validRowsToImport),
                        'products'       => $res['products'],
                        'filename'       => $staging['filename'],
                    ];

                    // Clean staging CSV file
                    if (!empty($staging['file_path']) && str_contains($staging['file_path'], 'tmp_import')) {
                        if (file_exists($staging['file_path'])) @unlink($staging['file_path']);
                    }
                    unset($_SESSION['csv_import_staging']);
                }
            }
        }
    }
}

// Check if server test files exist for convenience
$fixedFileExists = file_exists(ROOT_PATH . 'rangparia_vision_rayban_products_fixed.csv');
$rawFileExists   = file_exists(ROOT_PATH . 'rangparia_vision_rayban_products.csv');
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Import Products from CSV — Rangparia Vision</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.3">
  <style>
    /* Bulk Importer Luxe Enhancements */
    .import-hero {
      background: linear-gradient(135deg, rgba(214, 181, 106, 0.08) 0%, rgba(15, 18, 17, 0.95) 100%);
      border: 1px solid var(--border-gold);
      border-radius: 8px;
      padding: 1.5rem 1.75rem;
      margin-bottom: 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }
    .import-steps {
      display: flex;
      gap: 1.5rem;
      align-items: center;
      margin-bottom: 1.75rem;
    }
    .step-item {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--text-muted);
    }
    .step-item.active {
      color: var(--gold-primary);
    }
    .step-item.completed {
      color: var(--status-active-text);
    }
    .step-badge {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: 700;
      background: #1B211E;
      border: 1px solid var(--border-gold);
      color: var(--text-muted);
    }
    .step-item.active .step-badge {
      background: var(--gold-primary);
      border-color: var(--gold-primary);
      color: #0B0D0C;
    }
    .step-item.completed .step-badge {
      background: var(--status-active-border);
      border-color: var(--status-active-border);
      color: #FFFFFF;
    }
    .step-divider {
      flex: 1;
      height: 1px;
      background: var(--border-gold);
      max-width: 60px;
    }
    .dropzone-box {
      border: 2px dashed rgba(214, 181, 106, 0.35);
      border-radius: 8px;
      padding: 2.25rem 1.5rem;
      text-align: center;
      background: rgba(16, 19, 18, 0.6);
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
    }
    .dropzone-box:hover, .dropzone-box.dragover {
      border-color: var(--gold-primary);
      background: rgba(214, 181, 106, 0.05);
    }
    .dropzone-icon {
      width: 48px;
      height: 48px;
      margin: 0 auto 0.75rem;
      color: var(--gold-primary);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .file-input-hidden {
      position: absolute;
      top: 0; left: 0; width: 100%; height: 100%;
      opacity: 0;
      cursor: pointer;
    }
    .file-chosen-banner {
      display: none;
      margin-top: 0.85rem;
      padding: 0.6rem 0.9rem;
      background: rgba(214, 181, 106, 0.12);
      border: 1px solid var(--border-gold);
      border-radius: 5px;
      font-size: 0.85rem;
      color: var(--text-gold);
      font-weight: 600;
    }
    .stats-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .stat-card-custom {
      background: var(--bg-card);
      border: 1px solid var(--border-gold);
      border-radius: 6px;
      padding: 1.1rem 1.25rem;
      display: flex;
      flex-direction: column;
    }
    .stat-card-custom.valid { border-left: 4px solid var(--status-active-border); }
    .stat-card-custom.error { border-left: 4px solid var(--admin-danger); }
    .stat-card-custom.warning { border-left: 4px solid var(--gold-dark); }
    .stat-card-custom.total { border-left: 4px solid var(--gold-primary); }
    .stat-number { font-size: 1.8rem; font-weight: 800; color: var(--text-primary); margin-top: 0.2rem; }
    .badge-status {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 0.22rem 0.55rem;
      border-radius: 4px;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .badge-status-valid { background: rgba(143, 175, 154, 0.15); color: #A9C3AE; border: 1px solid #6E967B; }
    .badge-status-error { background: rgba(217, 130, 130, 0.15); color: #E39A9A; border: 1px solid #A95F5F; }
    .badge-status-warning { background: rgba(214, 181, 106, 0.15); color: #E4CB8D; border: 1px solid #A98B4D; }
    .preview-thumb {
      width: 50px;
      height: 50px;
      object-fit: cover;
      border-radius: 4px;
      border: 1px solid var(--border-gold);
      background: #0B0D0C;
    }
    .err-list {
      margin: 0.25rem 0 0 0;
      padding-left: 1.1rem;
      color: #E39A9A;
      font-size: 0.76rem;
    }
    .warn-list {
      margin: 0.25rem 0 0 0;
      padding-left: 1.1rem;
      color: #E4CB8D;
      font-size: 0.76rem;
    }
    .test-file-btn {
      background: rgba(214, 181, 106, 0.08);
      border: 1px solid var(--border-gold-bright);
      color: var(--text-gold);
      padding: 0.5rem 0.85rem;
      border-radius: 4px;
      font-size: 0.8rem;
      cursor: pointer;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.15s ease;
    }
    .test-file-btn:hover {
      background: rgba(214, 181, 106, 0.2);
    }
    .filter-tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    .filter-btn {
      background: var(--bg-card);
      border: 1px solid var(--border-gold);
      color: var(--text-muted);
      padding: 0.35rem 0.8rem;
      border-radius: 4px;
      font-size: 0.78rem;
      cursor: pointer;
      font-weight: 600;
    }
    .filter-btn.active {
      background: var(--gold-primary);
      color: #0B0D0C;
      border-color: var(--gold-primary);
    }
  </style>
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Bulk Product Upload (CSV)</h1>
        <p>Import luxury eyewear collections, specifications, gallery imagery and SEO metadata in bulk</p>
      </div>
      <div style="display: flex; gap: 0.6rem; align-items: center;">
        <a href="<?= ADMIN_URL ?>product-import.php?action=download_template" class="btn-admin btn-admin-secondary" style="display:inline-flex; align-items:center; gap:5px;">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Blank CSV Template
        </a>
        <a href="<?= ADMIN_URL ?>product-import.php?action=download_sample" class="btn-admin btn-admin-secondary" style="display:inline-flex; align-items:center; gap:5px;">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          Sample Ray-Ban CSV
        </a>
        <a href="<?= ADMIN_URL ?>products.php" class="btn-admin btn-admin-secondary">&larr; Products List</a>
      </div>
    </header>

    <div class="admin-content-body">

      <!-- Step Indicator -->
      <div class="import-steps">
        <div class="step-item <?= $step === 1 ? 'active' : ($step > 1 ? 'completed' : '') ?>">
          <span class="step-badge"><?= $step > 1 ? '&#10003;' : '1' ?></span>
          <span>1. Upload CSV &amp; Settings</span>
        </div>
        <div class="step-divider"></div>
        <div class="step-item <?= $step === 2 ? 'active' : ($step > 2 ? 'completed' : '') ?>">
          <span class="step-badge"><?= $step > 2 ? '&#10003;' : '2' ?></span>
          <span>2. Preview &amp; Validate</span>
        </div>
        <div class="step-divider"></div>
        <div class="step-item <?= $step === 3 ? 'active completed' : '' ?>">
          <span class="step-badge">3</span>
          <span>3. Import Report</span>
        </div>
      </div>

      <!-- Flash & Error Alerts -->
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <?= e($f['message']) ?>
        </div>
      <?php endforeach; ?>

      <?php foreach ($errors as $err): ?>
        <div class="admin-alert admin-alert-danger">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <div><?= e($err) ?></div>
        </div>
      <?php endforeach; ?>

      <!-- STEP 1: UPLOAD & CONFIGURATION -->
      <?php if ($step === 1): ?>
        <div class="import-hero">
          <div>
            <h3 style="margin: 0 0 0.35rem 0; font-family: var(--font-serif); font-size: 1.35rem; color: var(--gold-light);">
              Upload Products CSV Spreadsheet
            </h3>
            <p style="margin: 0; color: var(--text-muted); font-size: 0.85rem; max-width: 650px;">
              Supports complete catalog fields matching the Add Product form: Name, Brand, SKU, Model Number, Pricing, Stock, Specs, Gallery Images (1–6), Status, and SEO tags.
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
            <?php if ($fixedFileExists): ?>
              <form method="POST" action="<?= ADMIN_URL ?>product-import.php" style="display:inline;">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="parse_csv">
                <input type="hidden" name="server_test_file" value="fixed">
                <input type="hidden" name="auto_create_brands" value="1">
                <button type="submit" class="test-file-btn" title="Load the fixed 15 Ray-Ban products with stock quantities">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  1-Click Load: Fixed Ray-Ban CSV (15 Valid)
                </button>
              </form>
            <?php endif; ?>

            <?php if ($rawFileExists): ?>
              <form method="POST" action="<?= ADMIN_URL ?>product-import.php" style="display:inline;">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="parse_csv">
                <input type="hidden" name="server_test_file" value="stock_missing">
                <input type="hidden" name="auto_create_brands" value="1">
                <button type="submit" class="test-file-btn" style="border-color: #A98B4D; color: #E4CB8D;" title="Load raw CSV to test validation error catching on missing stock">
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  Test Validator: CSV with Missing Stock
                </button>
              </form>
            <?php endif; ?>
          </div>
        </div>

        <form method="POST" action="<?= ADMIN_URL ?>product-import.php" enctype="multipart/form-data" id="importForm">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="parse_csv">

          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; align-items: start;">
            
            <!-- Left: Dropzone for CSV and ZIP -->
            <div class="card-box">
              <h3 class="card-box-title" style="margin-bottom: 1.25rem;">1. Select Files</h3>

              <!-- CSV Dropzone -->
              <div class="form-group">
                <label class="form-label">CSV Product File <span style="color:var(--gold-primary);">*</span></label>
                <div class="dropzone-box" id="csvDropzone">
                  <input type="file" name="csv_file" id="csvInput" accept=".csv,text/csv" class="file-input-hidden">
                  <div class="dropzone-icon">
                    <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
                  </div>
                  <div style="font-size: 0.95rem; font-weight: 700; color: var(--text-primary); margin-bottom: 0.25rem;">
                    Drag &amp; drop your CSV file here or <span style="color: var(--gold-primary); text-decoration: underline;">Browse</span>
                  </div>
                  <div style="font-size: 0.76rem; color: var(--text-muted);">
                    Accepts standard .csv files with UTF-8 encoding (Max 10 MB)
                  </div>
                  <div class="file-chosen-banner" id="csvBanner"></div>
                </div>
              </div>

              <!-- Optional ZIP Images Dropzone -->
              <div class="form-group" style="margin-top: 1.5rem;">
                <label class="form-label">
                  Optional Product Images Archive (.ZIP) 
                  <span style="font-size:0.7rem; color:var(--text-muted); font-weight:normal;">(For local image filenames matching CSV)</span>
                </label>
                <div class="dropzone-box" id="zipDropzone" style="padding: 1.5rem;">
                  <input type="file" name="zip_file" id="zipInput" accept=".zip,application/zip" class="file-input-hidden">
                  <div class="dropzone-icon" style="width:32px; height:32px; margin-bottom:0.4rem;">
                    <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>
                  </div>
                  <div style="font-size: 0.85rem; font-weight: 600; color: var(--text-primary);">
                    Have local image files? Drag &amp; drop a .ZIP archive here (Optional)
                  </div>
                  <div style="font-size: 0.72rem; color: var(--text-muted);">
                    Images matching filenames specified in CSV will be extracted automatically into gallery.
                  </div>
                  <div class="file-chosen-banner" id="zipBanner"></div>
                </div>
              </div>
            </div>

            <!-- Right: Import Options & Helper -->
            <div>
              <div class="card-box">
                <h3 class="card-box-title" style="margin-bottom: 1.25rem;">2. Importer Options</h3>

                <div class="form-group">
                  <label style="display: flex; gap: 0.65rem; align-items: flex-start; cursor: pointer;">
                    <input type="checkbox" name="auto_create_brands" value="1" checked style="margin-top: 0.2rem; accent-color: var(--gold-primary);">
                    <div>
                      <strong style="font-size: 0.85rem; color: var(--text-primary);">Auto-create Brands</strong>
                      <div style="font-size: 0.75rem; color: var(--text-muted);">
                        Automatically add missing brands to the database so products are never rejected due to a new brand.
                      </div>
                    </div>
                  </label>
                </div>

                <div class="form-group" style="margin-top: 1.25rem;">
                  <label style="display: flex; gap: 0.65rem; align-items: flex-start; cursor: pointer;">
                    <input type="checkbox" name="download_images" value="1" style="margin-top: 0.2rem; accent-color: var(--gold-primary);">
                    <div>
                      <strong style="font-size: 0.85rem; color: var(--text-primary);">Download Remote Images</strong>
                      <div style="font-size: 0.75rem; color: var(--text-muted);">
                        Save external image URLs directly into local server storage (<code>uploads/products/</code>). When unchecked, CDN URLs are linked directly for lightning-fast imports.
                      </div>
                    </div>
                  </label>
                </div>

                <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-gold);">
                  <button type="submit" class="btn-admin btn-admin-primary" style="width: 100%; justify-content: center; padding: 0.85rem 1rem; font-size: 0.95rem;">
                    Upload &amp; Inspect Preview &rarr;
                  </button>
                </div>
              </div>

              <!-- Quick Guideline Card -->
              <div class="card-box" style="background: rgba(16, 19, 18, 0.45);">
                <h4 style="margin: 0 0 0.65rem 0; font-size: 0.82rem; color: var(--gold-light); text-transform: uppercase; letter-spacing: 0.05em;">
                  Required Fields Checklist
                </h4>
                <ul style="margin: 0; padding-left: 1.2rem; font-size: 0.77rem; color: var(--text-muted); line-height: 1.6;">
                  <li><strong>Product Name:</strong> Title of the item</li>
                  <li><strong>Brand:</strong> Ray-Ban, Vogue, etc.</li>
                  <li><strong>MRP:</strong> Regular price (number &gt; 0)</li>
                  <li><strong>Stock Quantity:</strong> Cannot be empty (integer &ge; 0)</li>
                  <li><strong>SKU:</strong> Unique code (blank = auto-generated)</li>
                  <li><strong>Images:</strong> Direct image URLs or filenames</li>
                </ul>
              </div>
            </div>

          </div>
        </form>
      <?php endif; ?>

      <!-- STEP 2: PREVIEW & VALIDATION RESULTS -->
      <?php if ($step === 2 && $parseData): 
        $sum = $parseData['parsed_summary'];
        $rows = $parseData['validated_rows'];
        $canImport = $sum['valid_count'] > 0;
      ?>
        <div class="import-hero">
          <div>
            <div style="font-size: 0.75rem; color: var(--text-gold); font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.25rem;">
              Step 2 of 3 &bull; Validation Inspection
            </div>
            <h3 style="margin: 0 0 0.35rem 0; font-family: var(--font-serif); font-size: 1.35rem; color: var(--text-primary);">
              CSV File: <span style="color: var(--gold-light);"><?= e($parseData['filename']) ?></span>
            </h3>
            <p style="margin: 0; color: var(--text-muted); font-size: 0.85rem;">
              Review detected products and row-specific validation before confirming import.
            </p>
          </div>
          <div style="display: flex; gap: 0.75rem; align-items: center;">
            <a href="<?= ADMIN_URL ?>product-import.php?reset=1" class="btn-admin btn-admin-secondary">
              &larr; Choose Another File
            </a>
            <?php if ($canImport): ?>
              <form method="POST" action="<?= ADMIN_URL ?>product-import.php" style="display:inline;">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="confirm_import">
                <input type="hidden" name="import_mode" value="valid_only">
                <button type="submit" class="btn-admin btn-admin-primary" style="padding: 0.75rem 1.4rem; font-weight: 700;">
                  Confirm &amp; Import <?= (int)$sum['valid_count'] ?> Products &rarr;
                </button>
              </form>
            <?php endif; ?>
          </div>
        </div>

        <!-- KPI Stats Cards -->
        <div class="stats-row">
          <div class="stat-card-custom total">
            <span class="stat-label">Total Detected Rows</span>
            <span class="stat-number"><?= (int)$sum['total'] ?></span>
          </div>
          <div class="stat-card-custom valid">
            <span class="stat-label">Ready to Import</span>
            <span class="stat-number" style="color: #A9C3AE;"><?= (int)$sum['valid_count'] ?></span>
          </div>
          <div class="stat-card-custom error">
            <span class="stat-label">Invalid / Blocked Rows</span>
            <span class="stat-number" style="color: #E39A9A;"><?= (int)$sum['error_count'] ?></span>
          </div>
          <div class="stat-card-custom warning">
            <span class="stat-label">Rows with Warnings</span>
            <span class="stat-number" style="color: #E4CB8D;"><?= (int)$sum['warning_count'] ?></span>
          </div>
        </div>

        <?php if (!empty($sum['new_brands'])): ?>
          <div class="admin-alert admin-alert-success" style="background: rgba(214, 181, 106, 0.1) !important; border-color: var(--border-gold-bright) !important; color: var(--gold-light);">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            <div>
              <strong>New Brands Detected:</strong> <?= e(implode(', ', $sum['new_brands'])) ?>. These will be added automatically to the Brands directory during import.
            </div>
          </div>
        <?php endif; ?>

        <!-- Table Filters & Search -->
        <div class="card-box" style="padding: 1.25rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1rem;">
            <div class="filter-tabs">
              <button type="button" class="filter-btn active" data-filter="all">All Rows (<?= (int)$sum['total'] ?>)</button>
              <button type="button" class="filter-btn" data-filter="valid">Valid (<?= (int)$sum['valid_count'] ?>)</button>
              <?php if ($sum['error_count'] > 0): ?>
                <button type="button" class="filter-btn" data-filter="error" style="color: #E39A9A;">Errors (<?= (int)$sum['error_count'] ?>)</button>
              <?php endif; ?>
              <?php if ($sum['warning_count'] > 0): ?>
                <button type="button" class="filter-btn" data-filter="warning" style="color: #E4CB8D;">Warnings (<?= (int)$sum['warning_count'] ?>)</button>
              <?php endif; ?>
            </div>
            <div>
              <input type="text" id="previewSearch" class="form-control" placeholder="Filter rows in preview..." style="max-width: 260px; padding: 0.4rem 0.75rem; font-size: 0.8rem;">
            </div>
          </div>

          <!-- Interactive Preview Table -->
          <div style="overflow-x: auto;">
            <table class="admin-table" id="previewTable">
              <thead>
                <tr>
                  <th style="width: 50px;">Row</th>
                  <th style="width: 85px;">Status</th>
                  <th style="width: 65px;">Image</th>
                  <th>Product Details</th>
                  <th>Brand &amp; Type</th>
                  <th>SKU</th>
                  <th>Price &amp; MRP</th>
                  <th>Stock</th>
                  <th>Validation Notes</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($rows as $item): 
                  $r = $item['data'];
                  $isValid = $item['is_valid'];
                  $hasErrors = !empty($item['errors']);
                  $hasWarn = !empty($item['warnings']);
                  $statusClass = $hasErrors ? 'error' : ($hasWarn ? 'warning' : 'valid');
                  $mainImg = $r['images'][0]['ref'] ?? '';
                ?>
                  <tr class="row-item row-status-<?= $statusClass ?>" data-status="<?= $statusClass ?>">
                    <td style="color: var(--text-muted); font-weight: 700;">
                      #<?= (int)$item['row_number'] ?>
                    </td>
                    <td>
                      <?php if ($isValid): ?>
                        <span class="badge-status badge-status-valid">&#10003; Valid</span>
                      <?php else: ?>
                        <span class="badge-status badge-status-error">&#10007; Blocked</span>
                      <?php endif; ?>
                    </td>
                    <td>
                      <?php if (!empty($mainImg)): ?>
                        <img src="<?= e($mainImg) ?>" alt="" class="preview-thumb" onerror="this.src='<?= BASE_URL ?>assets/images/placeholders/frame_placeholder.svg';">
                      <?php else: ?>
                        <img src="<?= BASE_URL ?>assets/images/placeholders/frame_placeholder.svg" alt="" class="preview-thumb">
                      <?php endif; ?>
                    </td>
                    <td>
                      <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 2px;">
                        <?= e($r['name']) ?>
                      </div>
                      <div style="font-size: 0.74rem; color: var(--text-muted);">
                        Model: <?= e($r['model_number'] ?: '—') ?> &bull; Shape: <?= e($r['frame_shape'] ?: '—') ?>
                      </div>
                    </td>
                    <td>
                      <span style="font-weight: 600; color: var(--text-gold);"><?= e($r['brand_name'] ?? '—') ?></span>
                      <div style="font-size: 0.72rem; color: var(--text-muted);"><?= e($r['product_type']) ?> (<?= e($r['gender']) ?>)</div>
                    </td>
                    <td>
                      <?php if (!empty($r['sku'])): ?>
                        <code style="font-size: 0.75rem; background: #111513; padding: 2px 5px; border-radius: 3px; border: 1px solid var(--border-gold);"><?= e($r['sku']) ?></code>
                      <?php else: ?>
                        <span style="font-size: 0.72rem; color: var(--gold-dark); font-style: italic;">Auto-generate</span>
                      <?php endif; ?>
                    </td>
                    <td>
                      <div style="font-weight: 700; color: var(--text-primary);">
                        <?= formatPrice($r['selling_price'] ?: $r['price']) ?>
                      </div>
                      <?php if ($r['selling_price'] && $r['selling_price'] < $r['price']): ?>
                        <div style="font-size: 0.72rem; color: var(--text-muted); text-decoration: line-through;">
                          MRP: <?= formatPrice($r['price']) ?>
                        </div>
                      <?php endif; ?>
                    </td>
                    <td>
                      <?php if ($r['stock_quantity'] === null): ?>
                        <span style="color: #E39A9A; font-weight: 700; font-size: 0.76rem; background: rgba(217, 130, 130, 0.15); padding: 2px 6px; border-radius: 3px;">
                          MISSING
                        </span>
                      <?php else: ?>
                        <span style="font-weight: 700; color: <?= $r['stock_quantity'] > 0 ? '#A9C3AE' : 'var(--text-muted)' ?>;">
                          <?= (int)$r['stock_quantity'] ?> units
                        </span>
                      <?php endif; ?>
                    </td>
                    <td style="max-width: 320px;">
                      <?php if (!empty($item['errors'])): ?>
                        <ul class="err-list">
                          <?php foreach ($item['errors'] as $eMsg): ?>
                            <li><strong>Error:</strong> <?= e($eMsg) ?></li>
                          <?php endforeach; ?>
                        </ul>
                      <?php endif; ?>
                      <?php if (!empty($item['warnings'])): ?>
                        <ul class="warn-list">
                          <?php foreach ($item['warnings'] as $wMsg): ?>
                            <li><?= e($wMsg) ?></li>
                          <?php endforeach; ?>
                        </ul>
                      <?php endif; ?>
                      <?php if (empty($item['errors']) && empty($item['warnings'])): ?>
                        <span style="color: #A9C3AE; font-size: 0.75rem;">All fields verified.</span>
                      <?php endif; ?>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          </div>

          <!-- Bottom Action Bar -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; padding-top: 1.25rem; border-top: 1px solid var(--border-gold); flex-wrap: wrap; gap: 1rem;">
            <a href="<?= ADMIN_URL ?>product-import.php?reset=1" class="btn-admin btn-admin-secondary">
              &larr; Cancel and Upload Different File
            </a>
            <?php if ($canImport): ?>
              <form method="POST" action="<?= ADMIN_URL ?>product-import.php" style="display:inline;">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="confirm_import">
                <input type="hidden" name="import_mode" value="valid_only">
                <button type="submit" class="btn-admin btn-admin-primary" style="padding: 0.85rem 1.75rem; font-size: 1rem; font-weight: 700;">
                  Confirm &amp; Import <?= (int)$sum['valid_count'] ?> Products &rarr;
                </button>
              </form>
            <?php else: ?>
              <button disabled class="btn-admin btn-admin-secondary" style="opacity: 0.5; cursor: not-allowed;">
                Cannot Import: Fix Validation Errors in CSV
              </button>
            <?php endif; ?>
          </div>
        </div>
      <?php endif; ?>

      <!-- STEP 3: FINAL IMPORT REPORT -->
      <?php if ($step === 3 && $importReport): ?>
        <div class="card-box" style="text-align: center; padding: 2.5rem 1.5rem; background: linear-gradient(180deg, rgba(143, 175, 154, 0.08) 0%, rgba(21, 25, 24, 0.98) 100%);">
          <div style="width: 60px; height: 60px; border-radius: 50%; background: rgba(143, 175, 154, 0.2); border: 2px solid #6E967B; color: #A9C3AE; display: inline-flex; align-items: center; justify-content: center; font-size: 1.8rem; margin-bottom: 1rem;">
            &#10003;
          </div>
          <h2 style="font-family: var(--font-serif); font-size: 1.8rem; color: var(--text-primary); margin: 0 0 0.5rem 0;">
            Import Completed Successfully!
          </h2>
          <p style="color: var(--text-muted); font-size: 0.95rem; max-width: 600px; margin: 0 auto 1.5rem auto;">
            <strong><?= (int)$importReport['imported_count'] ?></strong> products have been safely added to the Rangparia Vision catalog and are immediately accessible in both the Control Room and public boutique.
          </p>

          <div style="display: flex; gap: 1rem; justify-content: center; margin-bottom: 2rem;">
            <a href="<?= ADMIN_URL ?>products.php" class="btn-admin btn-admin-primary" style="padding: 0.75rem 1.4rem;">
              View All Products in Control Room
            </a>
            <a href="<?= ADMIN_URL ?>product-import.php?reset=1" class="btn-admin btn-admin-secondary" style="padding: 0.75rem 1.4rem;">
              Import Another CSV File
            </a>
          </div>
        </div>

        <!-- Imported Products Listing -->
        <div class="card-box">
          <h3 class="card-box-title" style="margin-bottom: 1rem;">Imported Items Summary</h3>
          <table class="admin-table">
            <thead>
              <tr>
                <th style="width: 65px;">Image</th>
                <th>Product Name &amp; SKU</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th style="text-align: right;">Quick Actions</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($importReport['products'] as $p): 
                $imgUrl = !empty($p['primary_image']) ? productImageUrl($p['primary_image']) : BASE_URL . 'assets/images/placeholders/frame_placeholder.svg';
              ?>
                <tr>
                  <td>
                    <img src="<?= e($imgUrl) ?>" alt="" class="preview-thumb">
                  </td>
                  <td>
                    <strong style="color: var(--text-primary);"><?= e($p['name']) ?></strong>
                    <div style="font-size: 0.74rem; color: var(--text-muted); margin-top: 2px;">
                      SKU: <code style="color: var(--gold-light);"><?= e($p['sku']) ?></code>
                    </div>
                  </td>
                  <td>
                    <span style="color: var(--text-gold); font-weight: 600;"><?= e($p['brand_name']) ?></span>
                  </td>
                  <td>
                    <strong><?= formatPrice($p['selling_price'] ?: $p['price']) ?></strong>
                  </td>
                  <td>
                    <span class="status-pill status-active"><?= (int)$p['stock'] ?> units</span>
                  </td>
                  <td style="text-align: right;">
                    <a href="<?= BASE_URL ?>product.php?id=<?= (int)$p['id'] ?>" target="_blank" class="btn-admin btn-admin-secondary" style="padding: 0.35rem 0.65rem; font-size: 0.75rem; margin-right: 4px;">
                      View in Boutique &nearr;
                    </a>
                    <a href="<?= ADMIN_URL ?>product-edit.php?id=<?= (int)$p['id'] ?>" class="btn-admin btn-admin-secondary" style="padding: 0.35rem 0.65rem; font-size: 0.75rem;">
                      Edit in Admin
                    </a>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      <?php endif; ?>

    </div>
  </div>

  <script>
    // Drag and drop file upload handlers
    function setupDropzone(dropzoneId, inputId, bannerId, labelPrefix) {
      const dropzone = document.getElementById(dropzoneId);
      const input = document.getElementById(inputId);
      const banner = document.getElementById(bannerId);
      if (!dropzone || !input || !banner) return;

      ['dragenter', 'dragover'].forEach(name => {
        dropzone.addEventListener(name, (e) => {
          e.preventDefault();
          dropzone.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(name => {
        dropzone.addEventListener(name, (e) => {
          e.preventDefault();
          dropzone.classList.remove('dragover');
        });
      });

      input.addEventListener('change', () => {
        if (input.files && input.files[0]) {
          const f = input.files[0];
          banner.style.display = 'block';
          banner.innerHTML = labelPrefix + ': <strong>' + f.name + '</strong> (' + (f.size / 1024).toFixed(1) + ' KB)';
        }
      });
    }

    setupDropzone('csvDropzone', 'csvInput', 'csvBanner', 'Selected CSV');
    setupDropzone('zipDropzone', 'zipInput', 'zipBanner', 'Selected ZIP');

    // Preview table filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const tableRows = document.querySelectorAll('.row-item');
    const searchInput = document.getElementById('previewSearch');

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');

        tableRows.forEach(row => {
          const status = row.getAttribute('data-status');
          if (filter === 'all' || status === filter) {
            row.style.display = '';
          } else {
            row.style.display = 'none';
          }
        });
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase().trim();
        tableRows.forEach(row => {
          const text = row.innerText.toLowerCase();
          row.style.display = text.includes(query) ? '' : 'none';
        });
      });
    }
  </script>
</body>
</html>
