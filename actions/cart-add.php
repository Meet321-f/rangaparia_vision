<?php
/**
 * Rangparia Vision - AJAX Add to Cart Action
 */

header('Content-Type: application/json');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'error' => 'Invalid request method']);
    exit;
}

$productId = (int)($_POST['product_id'] ?? 0);
$quantity  = max(1, (int)($_POST['quantity'] ?? 1));

$db = getDB();
if (!$db) {
    echo json_encode(['success' => false, 'error' => 'Database connection unavailable']);
    exit;
}

try {
    // Verify product exists and is active
    $stmt = $db->prepare("SELECT id, name, price, stock_quantity FROM products WHERE id = ? AND is_active = 1");
    $stmt->execute([$productId]);
    $product = $stmt->fetch();

    if (!$product) {
        echo json_encode(['success' => false, 'error' => 'Product not found or inactive.']);
        exit;
    }

    if ($product['stock_quantity'] < $quantity) {
        echo json_encode(['success' => false, 'error' => 'Requested quantity exceeds available atelier inventory.']);
        exit;
    }

    $sessionId = session_id();
    $userId = $_SESSION['user_id'] ?? null;

    if ($userId) {
        $insert = $db->prepare("
            INSERT INTO cart_items (session_id, user_id, product_id, quantity)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
        ");
        $insert->execute([$sessionId, $userId, $productId, $quantity]);
    } else {
        $insert = $db->prepare("
            INSERT INTO cart_items (session_id, user_id, product_id, quantity)
            VALUES (?, NULL, ?, ?)
            ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
        ");
        $insert->execute([$sessionId, $productId, $quantity]);
    }

    echo json_encode([
        'success'   => true,
        'message'   => 'Added "' . $product['name'] . '" to your shopping bag.',
        'cartCount' => getCartCount()
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Could not update bag: ' . $e->getMessage()]);
}
