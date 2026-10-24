<?php
/**
 * Rangparia Vision - AJAX Search Suggestions
 */

header('Content-Type: application/json');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/functions.php';

$query = trim($_GET['q'] ?? '');

if (strlen($query) < 2) {
    echo json_encode(['results' => []]);
    exit;
}

$db = getDB();
if (!$db) {
    echo json_encode(['results' => []]);
    exit;
}

try {
    $searchPattern = '%' . $query . '%';
    $stmt = $db->prepare("
        SELECT p.id, p.name, p.slug, p.price, p.discount_price, p.primary_image, b.name as brand_name
        FROM products p
        LEFT JOIN brands b ON p.brand_id = b.id
        WHERE p.is_active = 1
          AND (p.name LIKE ? OR p.sku LIKE ? OR b.name LIKE ?)
        ORDER BY p.is_featured DESC, p.id DESC
        LIMIT 6
    ");
    $stmt->execute([$searchPattern, $searchPattern, $searchPattern]);
    $products = $stmt->fetchAll();

    $results = [];
    foreach ($products as $p) {
        $price = !empty($p['discount_price']) ? $p['discount_price'] : $p['price'];
        $results[] = [
            'id'    => (int)$p['id'],
            'name'  => $p['name'],
            'brand' => $p['brand_name'] ?? 'Rangparia Atelier',
            'price' => formatPrice($price),
            'image' => !empty($p['primary_image']) ? productImageUrl($p['primary_image']) : BASE_URL . 'assets/images/placeholders/frame_placeholder.svg',
            'url'   => BASE_URL . 'product.php?id=' . (int)$p['id'] . '&slug=' . urlencode($p['slug'])
        ];
    }

    echo json_encode(['results' => $results]);
} catch (PDOException $e) {
    echo json_encode(['results' => []]);
}
