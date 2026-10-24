<?php
/**
 * Rangparia Vision - Shopping Bag
 * Quantity controls, promo coupon application, and subtotal recalculation.
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

$pageTitle = 'Shopping Bag';
$metaDescription = 'Review your curated eyewear selections before proceeding to secure checkout.';

$db = getDB();
$cartItems = [];
$subtotal = 0.00;

$sessionId = session_id();
$userId = $_SESSION['user_id'] ?? null;

if ($db) {
    try {
        if ($userId) {
            $stmt = $db->prepare("
                SELECT c.id as cart_item_id, c.quantity, p.*, b.name as brand_name
                FROM cart_items c
                JOIN products p ON c.product_id = p.id
                LEFT JOIN brands b ON p.brand_id = b.id
                WHERE c.user_id = ?
                ORDER BY c.id DESC
            ");
            $stmt->execute([$userId]);
        } else {
            $stmt = $db->prepare("
                SELECT c.id as cart_item_id, c.quantity, p.*, b.name as brand_name
                FROM cart_items c
                JOIN products p ON c.product_id = p.id
                LEFT JOIN brands b ON p.brand_id = b.id
                WHERE c.session_id = ?
                ORDER BY c.id DESC
            ");
            $stmt->execute([$sessionId]);
        }
        $cartItems = $stmt->fetchAll();

        foreach ($cartItems as $item) {
            $unitPrice = !empty($item['discount_price']) ? (float)$item['discount_price'] : (float)$item['price'];
            $subtotal += ($unitPrice * (int)$item['quantity']);
        }
    } catch (PDOException $e) {
        $cartItems = [];
    }
}

// Shipping & discount logic
$freeShippingThreshold = (float)getSiteSetting('free_shipping_threshold', '1999');
$shippingCost = ($subtotal >= $freeShippingThreshold || $subtotal == 0) ? 0.00 : 150.00;
$total = $subtotal + $shippingCost;

require_once __DIR__ . '/includes/header.php';
?>

<section class="commerce-page-hero">
  <div class="container">
    <span class="section-tag dark">YOUR SELECTIONS</span>
    <h1 style="font-size: 2.4rem; margin: 0.3rem 0;">Shopping Bag</h1>
  </div>
</section>

<main class="container cart-page-shell">
  <?php if (!empty($cartItems)): ?>
    <div class="cart-layout-grid cart-page-layout" style="display: grid; grid-template-columns: 1.8fr 1fr; gap: 3rem; align-items: start;">
      
      <!-- Items List -->
      <div class="cart-items-card" style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.5rem;">
        <div class="cart-table-wrapper" style="width: 100%; overflow-x: auto;">
          <table class="cart-table" style="width: 100%; border-collapse: collapse; min-width: 520px;">
            <thead>
            <tr style="border-bottom: 1px solid var(--color-border); text-align: left; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; color: #7D7570;">
              <th style="padding-bottom: 1rem;">Frame</th>
              <th style="padding-bottom: 1rem;">Price</th>
              <th style="padding-bottom: 1rem; text-align: center;">Quantity</th>
              <th style="padding-bottom: 1rem; text-align: right;">Total</th>
              <th style="padding-bottom: 1rem;"></th>
            </tr>
          </thead>
          <tbody>
            <?php foreach ($cartItems as $item): 
              $unitPrice = !empty($item['discount_price']) ? (float)$item['discount_price'] : (float)$item['price'];
              $lineTotal = $unitPrice * (int)$item['quantity'];
              $img = !empty($item['primary_image']) ? productImageUrl($item['primary_image']) : BASE_URL . 'assets/images/placeholders/frame_placeholder.svg';
            ?>
              <tr style="border-bottom: 1px solid var(--color-ivory);" id="cartRow-<?= (int)$item['cart_item_id'] ?>">
                <td style="padding: 1.25rem 0; display: flex; align-items: center; gap: 1rem;">
                  <img src="<?= e($img) ?>" alt="<?= e($item['name']) ?>" style="width: 65px; height: 65px; object-fit: contain; background: var(--color-ivory-light); border-radius: var(--radius-sm); padding: 0.3rem;">
                  <div>
                    <span style="font-size: 0.72rem; text-transform: uppercase; color: var(--color-champagne); font-weight: 600;"><?= e($item['brand_name'] ?? 'Rangparia') ?></span>
                    <h4 style="font-size: 0.95rem; margin: 0.15rem 0;">
                      <a href="<?= BASE_URL ?>product.php?id=<?= (int)$item['id'] ?>&slug=<?= urlencode($item['slug']) ?>"><?= e($item['name']) ?></a>
                    </h4>
                    <span style="font-size: 0.75rem; color: #7D7570;">SKU: <?= e($item['sku']) ?></span>
                  </div>
                </td>
                <td style="padding: 1.25rem 0; font-size: 0.95rem; font-weight: 600; color: var(--color-burgundy);">
                  <?= formatPrice($unitPrice) ?>
                </td>
                <td style="padding: 1.25rem 0; text-align: center;">
                  <div style="display: inline-flex; align-items: center; border: 1px solid var(--color-border); border-radius: var(--radius-sm);">
                    <button type="button" onclick="updateCartQty(<?= (int)$item['cart_item_id'] ?>, -1)" style="padding: 0.3rem 0.6rem; cursor: pointer;">-</button>
                    <span id="qty-val-<?= (int)$item['cart_item_id'] ?>" style="padding: 0 0.5rem; font-size: 0.85rem; font-weight: 600;"><?= (int)$item['quantity'] ?></span>
                    <button type="button" onclick="updateCartQty(<?= (int)$item['cart_item_id'] ?>, 1)" style="padding: 0.3rem 0.6rem; cursor: pointer;">+</button>
                  </div>
                </td>
                <td style="padding: 1.25rem 0; text-align: right; font-size: 1rem; font-weight: 700; color: var(--color-burgundy);" id="line-total-<?= (int)$item['cart_item_id'] ?>">
                  <?= formatPrice($lineTotal) ?>
                </td>
                <td style="padding: 1.25rem 0; text-align: right;">
                  <button type="button" onclick="removeCartItem(<?= (int)$item['cart_item_id'] ?>)" style="color: var(--color-danger); cursor: pointer; padding: 0.4rem;" title="Remove Item">
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; pt-3;">
          <a href="<?= BASE_URL ?>shop.php" style="font-size: 0.85rem; font-weight: 600; color: var(--color-burgundy);">
            &larr; Continue Exploring Collections
          </a>
        </div>
      </div>

      <!-- Order Summary Card -->
      <div class="cart-summary-card" style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 2rem;">
        <h3 style="font-size: 1.4rem; border-bottom: 1px solid var(--color-border); padding-bottom: 1rem; margin-bottom: 1.5rem;">Order Summary</h3>

        <div style="display: flex; justify-content: space-between; font-size: 0.95rem; margin-bottom: 0.8rem;">
          <span style="color: #7D7570;">Bespoke Subtotal</span>
          <span style="font-weight: 600;" id="cartSubtotalText"><?= formatPrice($subtotal) ?></span>
        </div>

        <div style="display: flex; justify-content: space-between; font-size: 0.95rem; margin-bottom: 0.8rem;">
          <span style="color: #7D7570;">Insured Atelier Shipping</span>
          <span style="font-weight: 600; color: <?= $shippingCost === 0.00 ? 'var(--color-success)' : 'inherit' ?>;">
            <?= $shippingCost === 0.00 ? 'COMPLIMENTARY' : formatPrice($shippingCost) ?>
          </span>
        </div>

        <?php if ($subtotal < $freeShippingThreshold): ?>
          <div style="font-size: 0.75rem; color: var(--color-champagne); background: var(--color-ivory-light); padding: 0.5rem 0.75rem; border-radius: var(--radius-sm); margin-bottom: 1rem;">
            Add <?= formatPrice($freeShippingThreshold - $subtotal) ?> more to enjoy complimentary shipping.
          </div>
        <?php endif; ?>

        <div style="border-top: 2px solid var(--color-border); margin: 1.5rem 0; padding-top: 1.25rem; display: flex; justify-content: space-between; font-size: 1.3rem; font-weight: 700; color: var(--color-burgundy);">
          <span>Total Order</span>
          <span id="cartTotalText"><?= formatPrice($total) ?></span>
        </div>

        <a href="<?= BASE_URL ?>checkout.php" class="btn btn-primary-luxe" style="width: 100%; padding: 1rem; font-size: 0.95rem;">
          Proceed to Checkout &rarr;
        </a>

        <div style="text-align: center; margin-top: 1.25rem; font-size: 0.75rem; color: #7D7570; display: flex; align-items: center; justify-content: center; gap: 0.5rem;">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          <span>Guaranteed 256-Bit Encrypted Secure Checkout</span>
        </div>
      </div>

    </div>
  <?php else: ?>
    <div class="commerce-empty-state" style="background: var(--color-white); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 5rem 2rem; text-align: center; max-width: 600px; margin: 0 auto;">
      <svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="var(--color-champagne)" stroke-width="1.5" style="margin: 0 auto 1.5rem auto;"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
      <h2 style="font-size: 1.8rem; margin-bottom: 0.5rem;">Your Shopping Bag is Empty</h2>
      <p style="color: #7D7570; font-size: 0.92rem; margin-bottom: 2rem;">
        Discover our hand-finished titanium optical frames and high-fashion sunglasses.
      </p>
      <a href="<?= BASE_URL ?>shop.php" class="btn btn-primary-luxe">Explore Optical Collections</a>
    </div>
  <?php endif; ?>
</main>

<script>
function updateCartQty(cartItemId, delta) {
  const qtyEl = document.getElementById('qty-val-' + cartItemId);
  let currentQty = parseInt(qtyEl.innerText, 10);
  let newQty = currentQty + delta;
  if (newQty < 1) return;

  const fd = new FormData();
  fd.append('cart_item_id', cartItemId);
  fd.append('quantity', newQty);
  fd.append('csrf_token', window.RANGPARIA.csrfToken);

  fetch('<?= BASE_URL ?>actions/cart-update.php', { method: 'POST', body: fd })
    .then(r => r.json())
    .then(d => {
      if (d.success) {
        qtyEl.innerText = newQty;
        document.getElementById('line-total-' + cartItemId).innerText = d.itemTotal;
        window.location.reload(); // Refresh totals & free shipping calculations
      } else {
        window.showToast(d.error || 'Could not update quantity', 'danger');
      }
    });
}

function removeCartItem(cartItemId) {
  if (!confirm('Remove this frame from your shopping bag?')) return;
  const fd = new FormData();
  fd.append('cart_item_id', cartItemId);
  fd.append('csrf_token', window.RANGPARIA.csrfToken);

  fetch('<?= BASE_URL ?>actions/cart-remove.php', { method: 'POST', body: fd })
    .then(r => r.json())
    .then(d => {
      if (d.success) {
        window.location.reload();
      } else {
        window.showToast(d.error || 'Could not remove item', 'danger');
      }
    });
}
</script>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
