<?php
/**
 * Rangparia Vision - AJAX Wishlist Toggle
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

$productId = (int)($_POST['product_id'] ?? 0);
$db = getDB();
if (!$db || $productId <= 0) {
    echo json_encode(['success' => false, 'error' => 'Invalid product']);
    exit;
}

$sessionId = session_id();
$userId = $_SESSION['user_id'] ?? null;

try {
    // Check if item exists in wishlist
    if ($userId) {
        $stmt = $db->prepare("SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$userId, $productId]);
    } else {
        $stmt = $db->prepare("SELECT id FROM wishlist_items WHERE session_id = ? AND product_id = ?");
        $stmt->execute([$sessionId, $productId]);
    }
    $existing = $stmt->fetch();

    if ($existing) {
        // Remove
        $del = $db->prepare("DELETE FROM wishlist_items WHERE id = ?");
        $del->execute([$existing['id']]);
        $added = false;
    } else {
        // Add
        if ($userId) {
            $ins = $db->prepare("INSERT INTO wishlist_items (session_id, user_id, product_id) VALUES (?, ?, ?)");
            $ins->execute([$sessionId, $userId, $productId]);
        } else {
            $ins = $db->prepare("INSERT INTO wishlist_items (session_id, user_id, product_id) VALUES (?, NULL, ?)");
            $ins->execute([$sessionId, $productId]);
        }
        $added = true;
    }

    echo json_encode([
        'success'       => true,
        'added'         => $added,
        'wishlistCount' => getWishlistCount()
    ]);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
