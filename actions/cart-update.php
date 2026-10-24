<?php
/**
 * Rangparia Vision - AJAX Update Cart Item Quantity
 */

header('Content-Type: application/json');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'error' => 'Invalid request']);
    exit;
}

$cartItemId = (int)($_POST['cart_item_id'] ?? 0);
$quantity   = (int)($_POST['quantity'] ?? 1);

if ($quantity < 1) {
    echo json_encode(['success' => false, 'error' => 'Quantity must be at least 1']);
    exit;
}

$db = getDB();
if (!$db) {
    echo json_encode(['success' => false, 'error' => 'Database error']);
    exit;
}

$sessionId = session_id();
$userId = $_SESSION['user_id'] ?? null;

try {
    // Check item ownership and inventory
    if ($userId) {
        $stmt = $db->prepare("SELECT c.id, c.product_id, p.stock_quantity, p.price, p.discount_price 
                              FROM cart_items c 
                              JOIN products p ON c.product_id = p.id 
                              WHERE c.id = ? AND c.user_id = ?");
        $stmt->execute([$cartItemId, $userId]);
    } else {
        $stmt = $db->prepare("SELECT c.id, c.product_id, p.stock_quantity, p.price, p.discount_price 
                              FROM cart_items c 
                              JOIN products p ON c.product_id = p.id 
                              WHERE c.id = ? AND c.session_id = ?");
        $stmt->execute([$cartItemId, $sessionId]);
    }
    $item = $stmt->fetch();

    if (!$item) {
        echo json_encode(['success' => false, 'error' => 'Item not found in your bag']);
        exit;
    }

    if ($quantity > $item['stock_quantity']) {
        echo json_encode(['success' => false, 'error' => 'Only ' . $item['stock_quantity'] . ' units available in stock.']);
        exit;
    }

    $update = $db->prepare("UPDATE cart_items SET quantity = ? WHERE id = ?");
    $update->execute([$quantity, $cartItemId]);

    $unitPrice = !empty($item['discount_price']) ? (float)$item['discount_price'] : (float)$item['price'];
    $itemTotal = $unitPrice * $quantity;

    echo json_encode([
        'success'      => true,
        'itemTotal'    => formatPrice($itemTotal),
        'cartCount'    => getCartCount()
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
