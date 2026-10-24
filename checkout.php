<?php
/**
 * Rangparia Vision - Secure Checkout
 * Server-side order verification, inventory locks, and transaction integrity.
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/includes/csrf.php';
require_once __DIR__ . '/includes/functions.php';
require_once __DIR__ . '/includes/auth.php';

// Strict requirement: users must login or register before completing checkout
requireLogin(BASE_URL . 'checkout.php');

$currentUser = getCurrentUser();
$userId = (int)$currentUser['id'];
$db = getDB();

if (!$db) {
    die('Database service temporarily unavailable.');
}

// Fetch active cart items for user
$stmt = $db->prepare("
    SELECT c.id as cart_item_id, c.quantity, p.id as product_id, p.name, p.sku, p.price, p.discount_price, p.stock_quantity, b.name as brand_name
    FROM cart_items c
    JOIN products p ON c.product_id = p.id
    LEFT JOIN brands b ON p.brand_id = b.id
    WHERE c.user_id = ?
");
$stmt->execute([$userId]);
$cartItems = $stmt->fetchAll();

if (empty($cartItems)) {
    header('Location: ' . BASE_URL . 'cart.php');
    exit;
}

// Server recalculation of subtotal
$subtotal = 0.00;
foreach ($cartItems as $item) {
    $unitPrice = !empty($item['discount_price']) ? (float)$item['discount_price'] : (float)$item['price'];
    $subtotal += ($unitPrice * (int)$item['quantity']);
}

$freeShippingThreshold = (float)getSiteSetting('free_shipping_threshold', '1999');
$shippingCost = ($subtotal >= $freeShippingThreshold) ? 0.00 : 150.00;
$totalAmount = $subtotal + $shippingCost;

$errors = [];

// Handle Order Submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        $errors[] = 'Security verification failed. Please try again.';
    }

    $customerName    = trim($_POST['customer_name'] ?? '');
    $customerEmail   = trim($_POST['customer_email'] ?? '');
    $customerPhone   = trim($_POST['customer_phone'] ?? '');
    $shippingAddress = trim($_POST['shipping_address'] ?? '');
    $shippingAddressLine2 = trim($_POST['shipping_address_line2'] ?? '');
    $shippingCity    = trim($_POST['shipping_city'] ?? '');
    $shippingState   = trim($_POST['shipping_state'] ?? 'Gujarat');
    $shippingPostal  = trim($_POST['shipping_postal_code'] ?? '');
    $paymentMethod   = trim($_POST['payment_method'] ?? 'cod');
    $orderNotes      = trim($_POST['order_notes'] ?? '');

    if (empty($customerName) || empty($customerEmail) || empty($customerPhone) || empty($shippingAddress) || empty($shippingCity) || empty($shippingPostal)) {
        $errors[] = 'Please complete all required shipping and contact details.';
    }

    if (!in_array($paymentMethod, ['cod', 'store_pickup', 'online_card', 'upi'], true)) {
        $paymentMethod = 'cod';
    }

    if ($shippingAddressLine2 !== '') {
        $shippingAddress .= ', ' . $shippingAddressLine2;
    }

    // Verify stock availability on server
    foreach ($cartItems as $item) {
        if ($item['stock_quantity'] < $item['quantity']) {
            $errors[] = 'Sorry, "' . $item['name'] . '" has only ' . $item['stock_quantity'] . ' units available.';
        }
    }

    if (empty($errors)) {
        $orderNumber = 'RP-ORD-' . date('ymd') . '-' . strtoupper(substr(uniqid(), -4));

        try {
            $db->beginTransaction();

            // 1. Insert Order
            $orderInsert = $db->prepare("
                INSERT INTO orders (
                    order_number, user_id, subtotal, discount_amount, tax_amount, shipping_cost, total_amount,
                    payment_method, payment_status, order_status, customer_name, customer_email, customer_phone,
                    shipping_address, shipping_city, shipping_state, shipping_postal_code, order_notes
                ) VALUES (
                    ?, ?, ?, 0.00, 0.00, ?, ?,
                    ?, 'pending', 'pending', ?, ?, ?,
                    ?, ?, ?, ?, ?
                )
            ");
            $orderInsert->execute([
                $orderNumber,
                $userId,
                $subtotal,
                $shippingCost,
                $totalAmount,
                $paymentMethod,
                $customerName,
                $customerEmail,
                $customerPhone,
                $shippingAddress,
                $shippingCity,
                $shippingState,
                $shippingPostal,
                $orderNotes
            ]);

            $orderId = (int)$db->lastInsertId();

            // 2. Insert Order Items & Decrement Stock
            $itemInsert = $db->prepare("
                INSERT INTO order_items (order_id, product_id, product_name, product_sku, unit_price, quantity, total_price)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ");
            $stockUpdate = $db->prepare("UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?");

            foreach ($cartItems as $item) {
                $unitPrice = !empty($item['discount_price']) ? (float)$item['discount_price'] : (float)$item['price'];
                $itemTotal = $unitPrice * (int)$item['quantity'];

                $itemInsert->execute([
                    $orderId,
                    $item['product_id'],
                    $item['name'],
                    $item['sku'],
                    $unitPrice,
                    $item['quantity'],
                    $itemTotal
                ]);

                $stockUpdate->execute([$item['quantity'], $item['product_id']]);
            }

            // 3. Clear User's Cart
            $cartClear = $db->prepare("DELETE FROM cart_items WHERE user_id = ?");
            $cartClear->execute([$userId]);

            $db->commit();

            setFlash('success', 'Order confirmed! Reference: ' . $orderNumber . '. Thank you for shopping with Rangparia Vision.');
            header('Location: ' . BASE_URL . 'orders.php?placed=' . urlencode($orderNumber));
            exit;

        } catch (Exception $e) {
            $db->rollBack();
            $errors[] = 'Failed to process order: ' . $e->getMessage();
        }
    }
}

$pageTitle = 'Secure Checkout';
$selectedPayment = $_POST['payment_method'] ?? 'cod';
require_once __DIR__ . '/includes/header.php';
?>

<section class="checkout-page-hero">
  <div class="container">
    <span class="appointment-eyebrow">SECURE CHECKOUT</span>
    <h1 style="font-size: 2.4rem; margin: 0.3rem 0;">Finalize Your Order</h1>
    <p>Delivery details, payment preference, and your order review—all in one place.</p>
  </div>
</section>

<main class="container checkout-page-shell">
  <?php if (!empty($errors)): ?>
    <div class="checkout-alert" style="background: #FDEDED; border: 1px solid var(--color-danger); border-radius: var(--radius-sm); padding: 1rem 1.5rem; margin-bottom: 2rem; color: #5F2120;">
      <ul style="padding-left: 1.2rem; font-size: 0.88rem;">
        <?php foreach ($errors as $err): ?>
          <li><?= e($err) ?></li>
        <?php endforeach; ?>
      </ul>
    </div>
  <?php endif; ?>

  <form method="POST" action="<?= BASE_URL ?>checkout.php" class="checkout-layout-grid checkout-page-layout" style="display: grid; grid-template-columns: 1.6fr 1fr; gap: 3.5rem; align-items: start;">
    <?= csrf_field() ?>

    <!-- Shipping & Contact Details -->
    <div>
      <section class="checkout-step-card">
        <div class="checkout-step-heading"><span>1</span><div><h2>Delivery address</h2><p>Where should we send your order?</p></div></div>

        <div class="form-row-2col" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Full Name *</label>
            <input type="text" name="customer_name" required value="<?= e($_POST['customer_name'] ?? ($currentUser['first_name'] . ' ' . $currentUser['last_name'])) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Phone Number *</label>
            <input type="tel" name="customer_phone" required value="<?= e($_POST['customer_phone'] ?? $currentUser['phone']) ?>" placeholder="+91 98765 43210" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
        </div>

        <div style="margin-bottom: 1.25rem;">
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Email Address *</label>
          <input type="email" name="customer_email" required value="<?= e($_POST['customer_email'] ?? $currentUser['email']) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
        </div>

        <div style="margin-bottom: 1.25rem;">
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Street Address *</label>
          <input type="text" name="shipping_address" required value="<?= e($_POST['shipping_address'] ?? $currentUser['address_line1']) ?>" placeholder="House/Flat No, Apartment, Street name" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
        </div>

        <div style="margin-bottom: 1.25rem;">
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Apartment, suite, landmark <span>(Optional)</span></label>
          <input type="text" name="shipping_address_line2" value="<?= e($_POST['shipping_address_line2'] ?? $currentUser['address_line2']) ?>" placeholder="Apartment, floor, landmark" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
        </div>

        <div class="form-row-3col" style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">City *</label>
            <input type="text" name="shipping_city" required value="<?= e($_POST['shipping_city'] ?? ($currentUser['city'] ?: 'Bilimora')) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">State *</label>
            <input type="text" name="shipping_state" required value="<?= e($_POST['shipping_state'] ?? ($currentUser['state'] ?: 'Gujarat')) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
          <div>
            <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">PIN Code *</label>
            <input type="text" name="shipping_postal_code" required value="<?= e($_POST['shipping_postal_code'] ?? ($currentUser['postal_code'] ?: '396321')) ?>" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.9rem;">
          </div>
        </div>

        <div>
          <label style="display: block; font-size: 0.8rem; font-weight: 600; text-transform: uppercase; color: var(--color-charcoal); margin-bottom: 0.4rem;">Order Notes / Specific Lens Instructions (Optional)</label>
          <textarea name="order_notes" rows="3" placeholder="Notes about your frame adjustment or delivery instructions" style="width: 100%; padding: 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); font-size: 0.85rem;"><?= e($_POST['order_notes'] ?? '') ?></textarea>
        </div>
      </section>

      <!-- Payment Method Selection -->
      <section class="checkout-step-card">
        <div class="checkout-step-heading"><span>2</span><div><h2>Payment method</h2><p>Choose how you would like to pay.</p></div></div>
        
        <label class="checkout-payment-option">
          <input type="radio" name="payment_method" value="cod" <?= $selectedPayment === 'cod' ? 'checked' : '' ?>>
          <div>
            <strong>Cash on Delivery</strong>
            <p>Pay when your order is delivered.</p>
          </div>
        </label>

        <label class="checkout-payment-option">
          <input type="radio" name="payment_method" value="store_pickup" <?= $selectedPayment === 'store_pickup' ? 'checked' : '' ?>>
          <div>
            <strong>Store pickup</strong>
            <p>Collect your order directly from our Bilimora store.</p>
          </div>
        </label>

        <label class="checkout-payment-option">
          <input type="radio" name="payment_method" value="upi" <?= $selectedPayment === 'upi' ? 'checked' : '' ?>>
          <div>
            <strong>UPI, card or net banking</strong>
            <p>We will confirm the payment option after you place the order.</p>
          </div>
        </label>
      </section>
    </div>

    <!-- Order Review Card -->
    <aside class="checkout-review-card">
      <h2>Order summary</h2>
      <a href="<?= BASE_URL ?>cart.php" class="checkout-edit-cart">Edit cart</a>

      <div style="max-height: 280px; overflow-y: auto; margin-bottom: 1.5rem;">
        <?php foreach ($cartItems as $item): 
          $unitPrice = !empty($item['discount_price']) ? (float)$item['discount_price'] : (float)$item['price'];
        ?>
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid var(--color-ivory);">
            <div>
              <strong style="font-size: 0.88rem;"><?= e($item['name']) ?></strong>
              <div style="font-size: 0.75rem; color: #7D7570;">Qty: <?= (int)$item['quantity'] ?> × <?= formatPrice($unitPrice) ?></div>
            </div>
            <span style="font-weight: 600; color: var(--color-burgundy);"><?= formatPrice($unitPrice * $item['quantity']) ?></span>
          </div>
        <?php endforeach; ?>
      </div>

      <div style="border-top: 1px solid var(--color-border); padding-top: 1rem;">
        <div style="display: flex; justify-content: space-between; font-size: 0.92rem; margin-bottom: 0.6rem;">
          <span style="color: #7D7570;">Subtotal</span>
          <span><?= formatPrice($subtotal) ?></span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 0.92rem; margin-bottom: 0.6rem;">
          <span style="color: #7D7570;">Shipping</span>
          <span><?= $shippingCost === 0.00 ? 'COMPLIMENTARY' : formatPrice($shippingCost) ?></span>
        </div>
        <div style="border-top: 2px solid var(--color-border); margin-top: 1rem; padding-top: 1rem; display: flex; justify-content: space-between; font-size: 1.3rem; font-weight: 700; color: var(--color-burgundy);">
          <span>Total</span>
          <span><?= formatPrice($totalAmount) ?></span>
        </div>
      </div>

      <button type="submit" class="btn btn-primary-luxe checkout-place-order">
        PLACE YOUR ORDER &rarr;
      </button>

      <div class="checkout-reassurance">
        Your order details are reviewed before confirmation.
      </div>
    </aside>

  </form>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>
