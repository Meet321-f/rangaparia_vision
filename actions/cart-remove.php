<?php
/**
 * Rangparia Vision - AJAX Remove Cart Item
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
$db = getDB();
if (!$db) {
    echo json_encode(['success' => false, 'error' => 'Database error']);
    exit;
}

$sessionId = session_id();
$userId = $_SESSION['user_id'] ?? null;

try {
    if ($userId) {
        $stmt = $db->prepare("DELETE FROM cart_items WHERE id = ? AND user_id = ?");
        $stmt->execute([$cartItemId, $userId]);
    } else {
        $stmt = $db->prepare("DELETE FROM cart_items WHERE id = ? AND session_id = ?");
        $stmt->execute([$cartItemId, $sessionId]);
    }

    echo json_encode([
        'success'   => true,
        'message'   => 'Item removed from bag.',
        'cartCount' => getCartCount()
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
