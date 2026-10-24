<?php
/**
 * Rangparia Vision - Shared Product Form Markup (included by product-add.php / product-edit.php)
 * Expects: $mode ('add'|'edit'), $v (values), $errors, $brands, $categories,
 *          $images (existing gallery rows), $post (raw POST on re-render), $primaryChoice, $formAction, $migrationReady
 */
$o = pfOptions();
$post = $post ?? [];
$images = $images ?? [];
$isEdit = ($mode === 'edit');

$fieldErr = function (string $k) use ($errors): string {
    return isset($errors[$k]) ? '<div class="pf-error" role="alert">' . e($errors[$k]) . '</div>' : '';
};
$invalid = fn(string $k): string => isset($errors[$k]) ? ' is-invalid' : '';
$sel = fn($a, $b): string => ((string)$a === (string)$b) ? ' selected' : '';
$checked = fn($a, $b): string => ((string)$a === (string)$b) ? ' checked' : '';

$totalExisting = count($images);
$slotsLeft = max(0, PF_MAX_EXTRA_IMAGES + 1 - $totalExisting - ($isEdit ? 0 : 1));
?>
<form method="POST" action="<?= e($formAction) ?>" enctype="multipart/form-data" id="productForm" novalidate
      data-frame-types='<?= e(json_encode($o['frame_group'])) ?>' data-lens-types='<?= e(json_encode($o['lens_group'])) ?>'>
  <?= csrf_field() ?>
  <input type="hidden" name="MAX_FILE_SIZE" value="<?= PF_MAX_IMAGE_BYTES ?>">

  <?php if (!$migrationReady): ?>
    <div class="admin-alert admin-alert-danger" style="display:block;">
      Database update required: run <code>database/migrations/2026_10_14_product_form_fields.sql</code> before saving products.
    </div>
  <?php endif; ?>

  <?php if (!empty($errors)): ?>
    <div class="admin-alert admin-alert-danger" style="display:block;" role="alert">
      <strong>Please fix the highlighted fields below.</strong>
      <?php if (!empty($errors['_form'])): ?><div style="margin-top:.4rem;"><?= e($errors['_form']) ?></div><?php endif; ?>
      <?php if (!$isEdit && isset($errors['main_image'])): ?><div style="margin-top:.4rem;">Image files cannot be kept by the browser &mdash; please select them again.</div><?php endif; ?>
    </div>
  <?php endif; ?>

  <!-- 1. BASIC INFORMATION -->
  <section class="card-box pf-section" id="sec-basic">
    <div class="pf-section-head"><span class="pf-step">1</span><h3 class="card-box-title">Basic Information</h3></div>
    <div class="pf-grid pf-grid-1">
      <div class="form-group">
        <label class="form-label" for="f_name">Product Name *</label>
        <input type="text" id="f_name" name="name" class="form-control<?= $invalid('name') ?>" maxlength="200" value="<?= e($v['name']) ?>" placeholder="e.g. Ray-Ban Clubmaster Classic">
        <?= $fieldErr('name') ?>
      </div>
    </div>
    <div class="pf-grid pf-grid-3">
      <div class="form-group">
        <label class="form-label" for="f_brand">Brand Name *</label>
        <select id="f_brand" name="brand_id" class="form-control<?= $invalid('brand_id') ?>">
          <option value="">Select brand</option>
          <?php foreach ($brands as $b): ?>
            <option value="<?= (int)$b['id'] ?>"<?= $sel($v['brand_id'], $b['id']) ?>><?= e($b['name']) ?></option>
          <?php endforeach; ?>
        </select>
        <?= $fieldErr('brand_id') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_sku">SKU / Product Code <span class="pf-opt">optional</span></label>
        <input type="text" id="f_sku" name="sku" class="form-control<?= $invalid('sku') ?>" maxlength="50" value="<?= e($v['sku']) ?>" placeholder="Leave blank to auto-generate">
        <div class="pf-hint">A unique product code is generated automatically when left blank.</div>
        <?= $fieldErr('sku') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_model">Model Number</label>
        <input type="text" id="f_model" name="model_number" class="form-control<?= $invalid('model_number') ?>" maxlength="80" value="<?= e($v['model_number']) ?>">
        <?= $fieldErr('model_number') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_gender">Gender</label>
        <select id="f_gender" name="gender" class="form-control<?= $invalid('gender') ?>">
          <?php foreach ($o['genders'] as $g): ?><option value="<?= e($g) ?>"<?= $sel($v['gender'], $g) ?>><?= e($g) ?></option><?php endforeach; ?>
        </select>
        <?= $fieldErr('gender') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_type">Product Type</label>
        <select id="f_type" name="product_type" class="form-control<?= $invalid('product_type') ?>">
          <?php foreach ($o['types'] as $t): ?><option value="<?= e($t) ?>"<?= $sel($v['product_type'], $t) ?>><?= e($t) ?></option><?php endforeach; ?>
        </select>
        <div class="pf-hint">Controls which specification fields apply.</div>
        <?= $fieldErr('product_type') ?>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label" for="f_desc">Product Description</label>
      <textarea id="f_desc" name="description" rows="5" class="form-control<?= $invalid('description') ?>" placeholder="Materials, hinge design, fit and care details..."><?= e($v['description']) ?></textarea>
      <?= $fieldErr('description') ?>
    </div>
  </section>

  <!-- 2. PRICING & INVENTORY -->
  <section class="card-box pf-section" id="sec-price">
    <div class="pf-section-head"><span class="pf-step">2</span><h3 class="card-box-title">Pricing &amp; Inventory</h3></div>
    <div class="pf-grid pf-grid-3">
      <div class="form-group">
        <label class="form-label" for="f_mrp">MRP / Original Price (₹) *</label>
        <input type="number" step="0.01" min="0" id="f_mrp" name="mrp" class="form-control<?= $invalid('mrp') ?>" value="<?= e($v['mrp']) ?>" placeholder="9990.00">
        <?= $fieldErr('mrp') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_sell">Selling Price (₹) *</label>
        <input type="number" step="0.01" min="0" id="f_sell" name="selling_price" class="form-control<?= $invalid('selling_price') ?>" value="<?= e($v['selling_price']) ?>" placeholder="8490.00">
        <?= $fieldErr('selling_price') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_disc">Discount (%)</label>
        <input type="text" id="f_disc" class="form-control" value="0%" readonly tabindex="-1" aria-describedby="discHelp">
        <div class="pf-hint" id="discHelp">Calculated automatically from MRP and selling price.</div>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_stock">Stock Quantity *</label>
        <input type="number" step="1" min="0" id="f_stock" name="stock_quantity" class="form-control<?= $invalid('stock_quantity') ?>" value="<?= e($v['stock_quantity']) ?>">
        <?= $fieldErr('stock_quantity') ?>
      </div>
      <div class="form-group">
        <label class="form-label">Stock Status</label>
        <div><span class="pf-badge pf-badge-in" id="stockBadge">In Stock</span></div>
        <div class="pf-hint">Derived from stock quantity.</div>
      </div>
    </div>
  </section>

  <!-- 3. PRODUCT SPECIFICATIONS -->
  <section class="card-box pf-section" id="sec-specs">
    <div class="pf-section-head"><span class="pf-step">3</span><h3 class="card-box-title">Product Specifications</h3></div>
    <div class="pf-hint" id="specNote" style="margin-bottom:1rem;"></div>

    <div class="pf-grid pf-grid-3" data-applies="frame">
      <div class="form-group">
        <label class="form-label" for="f_shape">Frame Shape</label>
        <select id="f_shape" name="frame_shape" class="form-control<?= $invalid('frame_shape') ?>" data-other="f_shape_other">
          <option value="">Select shape</option>
          <?php foreach ($o['frame_shapes'] as $s): ?><option value="<?= e($s) ?>"<?= $sel($v['frame_shape'], $s) ?>><?= e($s) ?></option><?php endforeach; ?>
        </select>
        <input type="text" id="f_shape_other" name="frame_shape_other" class="form-control pf-other" maxlength="60" placeholder="Specify shape" value="<?= e($v['frame_shape_other']) ?>">
        <?= $fieldErr('frame_shape') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_material">Frame Material</label>
        <select id="f_material" name="frame_material" class="form-control<?= $invalid('frame_material') ?>" data-other="f_material_other">
          <option value="">Select material</option>
          <?php foreach ($o['frame_materials'] as $s): ?><option value="<?= e($s) ?>"<?= $sel($v['frame_material'], $s) ?>><?= e($s) ?></option><?php endforeach; ?>
        </select>
        <input type="text" id="f_material_other" name="frame_material_other" class="form-control pf-other" maxlength="60" placeholder="Specify material" value="<?= e($v['frame_material_other']) ?>">
        <?= $fieldErr('frame_material') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_fcolor">Frame Colour</label>
        <input type="text" id="f_fcolor" name="frame_color" list="colorList" class="form-control<?= $invalid('frame_color') ?>" maxlength="60" value="<?= e($v['frame_color']) ?>" placeholder="e.g. Matte Black">
        <?= $fieldErr('frame_color') ?>
      </div>
    </div>

    <div class="pf-grid pf-grid-3" data-applies="lens">
      <div class="form-group">
        <label class="form-label" for="f_ltype">Lens Type</label>
        <select id="f_ltype" name="lens_type" class="form-control<?= $invalid('lens_type') ?>" data-other="f_ltype_other">
          <option value="">Select lens type</option>
          <?php foreach ($o['lens_types'] as $s): ?><option value="<?= e($s) ?>"<?= $sel($v['lens_type'], $s) ?>><?= e($s) ?></option><?php endforeach; ?>
        </select>
        <input type="text" id="f_ltype_other" name="lens_type_other" class="form-control pf-other" maxlength="60" placeholder="Specify lens type" value="<?= e($v['lens_type_other']) ?>">
        <?= $fieldErr('lens_type') ?>
      </div>
    </div>

    <div class="pf-grid pf-grid-3">
      <div class="form-group">
        <label class="form-label" for="f_size">Frame Size</label>
        <input type="text" id="f_size" name="size" list="sizeList" class="form-control<?= $invalid('size') ?>" maxlength="50" value="<?= e($v['size']) ?>" placeholder="e.g. Medium (51-21-145)">
        <?= $fieldErr('size') ?>
      </div>
      <div class="form-group">
        <label class="form-label" for="f_weight">Product Weight (grams) <span class="pf-opt">optional</span></label>
        <input type="number" step="0.01" min="0" id="f_weight" name="product_weight" class="form-control<?= $invalid('product_weight') ?>" value="<?= e($v['product_weight']) ?>" placeholder="e.g. 24">
        <?= $fieldErr('product_weight') ?>
      </div>
    </div>
    <datalist id="sizeList"><option value="Small"><option value="Medium"><option value="Large"><option value="Extra Large"></datalist>
    <datalist id="colorList"><option value="Black"><option value="Gold"><option value="Silver"><option value="Brown"><option value="Tortoise"><option value="Grey"><option value="Blue"><option value="Green"><option value="Transparent"></datalist>
  </section>

  <!-- 4. PRODUCT IMAGES & GALLERY -->
  <section class="card-box pf-section" id="sec-images">
    <div class="pf-section-head"><span class="pf-step">4</span><h3 class="card-box-title">Product Images &amp; Gallery</h3></div>
    <div class="pf-hint" style="margin-bottom:1rem;">Upload JPG, PNG, WEBP or GIF files (up to 5&nbsp;MB), or paste an http/https image link. One main image plus up to <?= PF_MAX_EXTRA_IMAGES ?> additional. Lower order numbers show first.</div>
    <?= $fieldErr('images') ?>

    <?php if ($isEdit && $images): ?>
      <h4 class="pf-subhead">Current Images</h4>
      <div class="pf-image-list">
        <?php foreach ($images as $im):
          $rid = (int)$im['id'];
          $lbl = (string)($post['img_label'][$rid] ?? '');
          $lblText = (string)($post['img_label_text'][$rid] ?? '');
          if ($lbl === '') { [$lbl, $lblText] = pfSplitSelect($im['alt_text'] ?: 'Front', $o['image_labels']); }
          $ord = $post['img_order'][$rid] ?? $im['display_order'];
          $removed = in_array((string)$rid, array_map('strval', (array)($post['remove_image'] ?? [])), true);
        ?>
          <div class="pf-image-card<?= $removed ? ' is-removed' : '' ?>">
            <img class="pf-thumb" src="<?= e(productImageUrl($im['image_path'])) ?>" alt="">
            <div class="pf-image-fields">
              <label class="pf-radio"><input type="radio" name="primary_choice" value="img:<?= $rid ?>"<?= $checked($primaryChoice, 'img:' . $rid) ?>> Primary image</label>
              <select name="img_label[<?= $rid ?>]" class="form-control pf-sm" data-other="img_lt_<?= $rid ?>">
                <?php foreach ($o['image_labels'] as $l): ?><option value="<?= e($l) ?>"<?= $sel($lbl, $l) ?>><?= e($l) ?></option><?php endforeach; ?>
              </select>
              <input type="text" id="img_lt_<?= $rid ?>" name="img_label_text[<?= $rid ?>]" class="form-control pf-sm pf-other" maxlength="150" placeholder="Describe angle" value="<?= e($lblText) ?>">
              <label class="pf-inline">Order <input type="number" min="0" name="img_order[<?= $rid ?>]" class="form-control pf-sm pf-order" value="<?= (int)$ord ?>"></label>
              <label class="pf-remove"><input type="checkbox" name="remove_image[]" value="<?= $rid ?>"<?= $removed ? ' checked' : '' ?>> Remove on save</label>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>

    <h4 class="pf-subhead"><?= $isEdit ? 'Upload New Images' : 'Main Image' ?></h4>
    <div class="pf-image-list">
      <?php
      // Main image slot (required on create, optional replacement on edit)
      $mLbl = (string)($post['main_label'] ?? 'Front'); $mTxt = (string)($post['main_label_text'] ?? '');
      ?>
      <div class="pf-image-card pf-main">
        <div class="pf-thumb pf-thumb-empty" id="prev_main"><span>Preview</span></div>
        <div class="pf-image-fields">
          <label class="form-label"><?= $isEdit ? 'New Main Image or Link (replaces current primary)' : 'Main Product Image *' ?></label>
          <input type="file" name="main_image" accept="image/jpeg,image/png,image/webp,image/gif" class="form-control<?= $invalid('main_image') ?>" data-preview="prev_main">
          <input type="url" name="main_image_url" class="form-control pf-sm<?= $invalid('main_image_url') ?>" value="<?= e($post['main_image_url'] ?? '') ?>" placeholder="Or paste image link (https://...)" data-preview="prev_main">
          <?= $fieldErr('main_image') ?>
          <?= $fieldErr('main_image_url') ?>
          <?php if (!$isEdit): ?>
            <label class="pf-radio"><input type="radio" name="primary_choice" value="main"<?= $checked($primaryChoice, 'main') ?>> Primary image</label>
          <?php endif; ?>
          <select name="main_label" class="form-control pf-sm" data-other="main_lt">
            <?php foreach ($o['image_labels'] as $l): ?><option value="<?= e($l) ?>"<?= $sel($mLbl, $l) ?>><?= e($l) ?></option><?php endforeach; ?>
          </select>
          <input type="text" id="main_lt" name="main_label_text" class="form-control pf-sm pf-other" maxlength="150" placeholder="Describe angle" value="<?= e($mTxt) ?>">
          <label class="pf-inline">Order <input type="number" min="0" name="main_order" class="form-control pf-sm pf-order" value="<?= (int)($post['main_order'] ?? 1) ?>"></label>
        </div>
      </div>
    </div>

    <h4 class="pf-subhead">Additional Images <span class="pf-opt">up to <?= PF_MAX_EXTRA_IMAGES ?></span></h4>
    <div class="pf-image-list" id="extraSlots">
      <?php for ($i = 0; $i < PF_MAX_EXTRA_IMAGES; $i++):
        $nLbl = (string)($post['new_label'][$i] ?? 'Side'); $nTxt = (string)($post['new_label_text'][$i] ?? '');
        $nOrd = (int)($post['new_order'][$i] ?? ($isEdit ? $totalExisting + $i + 1 : $i + 2));
      ?>
        <div class="pf-image-card">
          <div class="pf-thumb pf-thumb-empty" id="prev_new_<?= $i ?>"><span>Image <?= $i + 1 ?></span></div>
          <div class="pf-image-fields">
            <input type="file" name="new_image[<?= $i ?>]" accept="image/jpeg,image/png,image/webp,image/gif" class="form-control<?= $invalid('new_image_' . $i) ?>" data-preview="prev_new_<?= $i ?>">
            <input type="url" name="new_image_url[<?= $i ?>]" class="form-control pf-sm<?= $invalid('new_image_url_' . $i) ?>" value="<?= e($post['new_image_url'][$i] ?? '') ?>" placeholder="Or paste image link (https://...)" data-preview="prev_new_<?= $i ?>">
            <?= $fieldErr('new_image_' . $i) ?>
            <?= $fieldErr('new_image_url_' . $i) ?>
            <label class="pf-radio"><input type="radio" name="primary_choice" value="new:<?= $i ?>"<?= $checked($primaryChoice, 'new:' . $i) ?>> Primary image</label>
            <select name="new_label[<?= $i ?>]" class="form-control pf-sm" data-other="new_lt_<?= $i ?>">
              <?php foreach ($o['image_labels'] as $l): ?><option value="<?= e($l) ?>"<?= $sel($nLbl, $l) ?>><?= e($l) ?></option><?php endforeach; ?>
            </select>
            <input type="text" id="new_lt_<?= $i ?>" name="new_label_text[<?= $i ?>]" class="form-control pf-sm pf-other" maxlength="150" placeholder="Describe angle" value="<?= e($nTxt) ?>">
            <label class="pf-inline">Order <input type="number" min="0" name="new_order[<?= $i ?>]" class="form-control pf-sm pf-order" value="<?= $nOrd ?>"></label>
          </div>
        </div>
      <?php endfor; ?>
    </div>
  </section>

  <!-- 5. WEBSITE DISPLAY & SEO -->
  <section class="card-box pf-section" id="sec-display">
    <div class="pf-section-head"><span class="pf-step">5</span><h3 class="card-box-title">Website Display &amp; SEO</h3></div>
    <div class="pf-grid pf-grid-4">
      <?php foreach ([['is_featured', 'Featured Product'], ['is_new_arrival', 'New Arrival'], ['is_bestseller', 'Best Seller']] as [$k, $lab]): ?>
        <div class="form-group">
          <label class="form-label"><?= e($lab) ?></label>
          <div class="pf-toggle">
            <label><input type="radio" name="<?= $k ?>" value="1"<?= $checked($v[$k], '1') ?>><span>Yes</span></label>
            <label><input type="radio" name="<?= $k ?>" value="0"<?= $checked($v[$k], '0') ?>><span>No</span></label>
          </div>
        </div>
      <?php endforeach; ?>
      <div class="form-group">
        <label class="form-label" for="f_status">Product Status</label>
        <select id="f_status" name="status" class="form-control<?= $invalid('status') ?>">
          <option value="active"<?= $sel($v['status'], 'active') ?>>Active</option>
          <option value="draft"<?= $sel($v['status'], 'draft') ?>>Draft (hidden from website)</option>
        </select>
        <?= $fieldErr('status') ?>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label" for="f_seot">SEO Title <span class="pf-opt">optional</span></label>
      <input type="text" id="f_seot" name="seo_title" class="form-control<?= $invalid('seo_title') ?>" maxlength="160" value="<?= e($v['seo_title']) ?>" data-count="seoTitleCount">
      <div class="pf-hint"><span id="seoTitleCount">0</span>/160 &middot; around 60 characters works best in search results.</div>
      <?= $fieldErr('seo_title') ?>
    </div>
    <div class="form-group">
      <label class="form-label" for="f_meta">Meta Description <span class="pf-opt">optional</span></label>
      <textarea id="f_meta" name="meta_description" rows="3" maxlength="320" class="form-control<?= $invalid('meta_description') ?>" data-count="metaCount"><?= e($v['meta_description']) ?></textarea>
      <div class="pf-hint"><span id="metaCount">0</span>/320 &middot; around 155 characters works best.</div>
      <?= $fieldErr('meta_description') ?>
    </div>
  </section>

  <!-- Sticky action area -->
  <div class="pf-actionbar">
    <div class="pf-actionbar-note"><?= $isEdit ? 'Editing product #' . (int)$productId : 'New product' ?> &middot; fields marked * are required</div>
    <div class="pf-actionbar-buttons">
      <a href="<?= ADMIN_URL ?>products.php" class="btn-admin btn-admin-secondary">Cancel</a>
      <button type="submit" name="after" value="add_another" class="btn-admin btn-admin-secondary"<?= $migrationReady ? '' : ' disabled' ?>>Save &amp; Add Another</button>
      <button type="submit" name="after" value="save" class="btn-admin btn-admin-primary"<?= $migrationReady ? '' : ' disabled' ?>>Save Product</button>
    </div>
  </div>
</form>

<script>
(function () {
  var form = document.getElementById('productForm');
  if (!form) return;
  var frameTypes = JSON.parse(form.dataset.frameTypes), lensTypes = JSON.parse(form.dataset.lensTypes);
  var $ = function (s, r) { return (r || document).querySelector(s); };

  // Discount % and stock badge
  var mrp = $('#f_mrp'), sell = $('#f_sell'), disc = $('#f_disc'), stock = $('#f_stock'), badge = $('#stockBadge');
  function calc() {
    var m = parseFloat(mrp.value), s = parseFloat(sell.value);
    if (isFinite(m) && isFinite(s) && m > 0 && s >= 0 && s <= m) {
      disc.value = (Math.round((m - s) / m * 10000) / 100) + '%';
    } else { disc.value = (isFinite(m) && isFinite(s) && s > m) ? 'Selling price exceeds MRP' : '0%'; }
    var q = parseInt(stock.value, 10);
    var inStock = isFinite(q) && q > 0;
    badge.textContent = inStock ? 'In Stock' : 'Out of Stock';
    badge.className = 'pf-badge ' + (inStock ? 'pf-badge-in' : 'pf-badge-out');
  }
  [mrp, sell, stock].forEach(function (el) { el.addEventListener('input', calc); });
  calc();

  // Specification fields depend on product type
  var type = $('#f_type');
  function applyType() {
    var t = type.value, f = frameTypes.indexOf(t) > -1, l = lensTypes.indexOf(t) > -1;
    $('[data-applies="frame"]').style.display = f ? '' : 'none';
    $('[data-applies="lens"]').style.display  = l ? '' : 'none';
    $('#specNote').textContent = f ? 'Frame and lens specifications apply to this product type.'
      : (l ? 'Frame specifications are not used for ' + t + '. Only lens details, size and weight apply.'
           : 'Frame and lens specifications are not used for ' + t + '. Only size and weight apply.');
  }
  type.addEventListener('change', applyType); applyType();

  // "Other" reveals a custom text box
  function bindOther(select) {
    var target = document.getElementById(select.dataset.other);
    if (!target) return;
    var sync = function () { target.style.display = select.value === 'Other' ? '' : 'none'; };
    select.addEventListener('change', sync); sync();
  }
  document.querySelectorAll('select[data-other]').forEach(bindOther);

  // Image previews before saving
  document.querySelectorAll('input[type=file][data-preview]').forEach(function (inp) {
    inp.addEventListener('change', function () {
      var box = document.getElementById(inp.dataset.preview);
      if (!inp.files || !inp.files[0]) { box.innerHTML = '<span>Preview</span>'; return; }
      var f = inp.files[0];
      if (f.size > 5242880) { box.innerHTML = '<span style="color:#FFA4A4">Over 5 MB</span>'; return; }
      var url = URL.createObjectURL(f);
      box.innerHTML = '<img src="' + url + '" alt="Preview" style="width:100%;height:100%;object-fit:contain;">';
    });
  });

  // Preview externally hosted image links before saving.
  document.querySelectorAll('input[type=url][data-preview]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      var box = document.getElementById(inp.dataset.preview), url = inp.value.trim();
      if (!/^https?:\/\//i.test(url)) return;
      var img = new Image();
      img.alt = 'Image preview'; img.style.cssText = 'width:100%;height:100%;object-fit:contain;';
      img.onload = function () { box.replaceChildren(img); };
      img.onerror = function () { box.innerHTML = '<span style="color:#FFA4A4">Link unavailable</span>'; };
      img.src = url;
    });
  });

  // Character counters
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var out = document.getElementById(el.dataset.count);
    var upd = function () { out.textContent = el.value.length; };
    el.addEventListener('input', upd); upd();
  });

  // Prevent double submits
  form.addEventListener('submit', function () {
    form.querySelectorAll('.pf-actionbar button').forEach(function (b) { setTimeout(function () { b.disabled = true; }, 0); });
  });

  // Scroll to first error
  var firstErr = form.querySelector('.is-invalid, .pf-error');
  if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
})();
</script>
