<?php
/**
 * Rangparia Vision - Category Landing Page
 */

require_once __DIR__ . '/config/config.php';
$cat = trim($_GET['c'] ?? ($_GET['category'] ?? ''));
if (!empty($cat)) {
    header('Location: ' . BASE_URL . 'shop.php?category=' . urlencode($cat));
    exit;
}
header('Location: ' . BASE_URL . 'shop.php');
exit;
