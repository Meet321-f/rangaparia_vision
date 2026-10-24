<?php
/**
 * Rangparia Vision - Global Configuration File
 * Bilimora, Gujarat
 */

// Prevent multiple declarations
if (!defined('RANGPARIA_INIT')) {
    define('RANGPARIA_INIT', true);

    // Error reporting (development friendly on local XAMPP)
    ini_set('display_errors', 1);
    ini_set('display_startup_errors', 1);
    error_reporting(E_ALL);

    // Timezone
    date_default_timezone_set('Asia/Kolkata');

    // Secure Session Initialization
    if (session_status() === PHP_SESSION_NONE) {
        // Enforce cookie parameters
        session_set_cookie_params([
            'lifetime' => 86400 * 7, // 7 days
            'path'     => '/',
            'httponly' => true,
            'samesite' => 'Lax'
        ]);
        session_start();
    }

    // Base URL Detection
    // 1. Detect protocol (support reverse proxies like Microsoft Dev Tunnels, ngrok, Cloudflare)
    $isHttps = false;
    if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
        $isHttps = true;
    } elseif (isset($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443) {
        $isHttps = true;
    } elseif (!empty($_SERVER['HTTP_X_FORWARDED_PROTO'])) {
        $forwardedProto = strtolower(trim(explode(',', $_SERVER['HTTP_X_FORWARDED_PROTO'])[0]));
        if ($forwardedProto === 'https') {
            $isHttps = true;
        }
    } elseif (!empty($_SERVER['HTTP_X_FORWARDED_SSL']) && strtolower($_SERVER['HTTP_X_FORWARDED_SSL']) === 'on') {
        $isHttps = true;
    }
    $protocol = $isHttps ? 'https://' : 'http://';

    // 2. Detect host (support reverse proxies forwarding X-Forwarded-Host)
    if (!empty($_SERVER['HTTP_X_FORWARDED_HOST'])) {
        $host = trim(explode(',', $_SERVER['HTTP_X_FORWARDED_HOST'])[0]);
    } else {
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    }

    // Strip default standard ports from host if present
    if ($protocol === 'http://' && preg_match('/:80$/', $host)) {
        $host = preg_replace('/:80$/', '', $host);
    } elseif ($protocol === 'https://' && preg_match('/:443$/', $host)) {
        $host = preg_replace('/:443$/', '', $host);
    }

    // 3. Determine base path (e.g. /rangparia-opticals/ or /)
    $scriptName = $_SERVER['SCRIPT_NAME'] ?? '';
    $basePath = '/rangparia-opticals/';
    if (strpos($scriptName, '/rangparia-opticals/') === false) {
        $basePath = '/';
    }

    define('BASE_PATH', $basePath);
    define('BASE_URL', rtrim($protocol . $host . $basePath, '/') . '/');
    define('ADMIN_URL', BASE_URL . 'admin/');
    define('ROOT_PATH', dirname(__DIR__) . DIRECTORY_SEPARATOR);

    // Database Configuration
    define('DB_HOST', 'localhost');
    define('DB_NAME', 'rangparia_opticals');
    define('DB_USER', 'root');
    define('DB_PASS', '');
    define('DB_CHARSET', 'utf8mb4');

    // Branding & Identity
    define('SITE_NAME', 'Rangparia Vision');
    define('BUSINESS_NAME', 'Rangparia Opticals');
    define('SITE_SUBTITLE', 'VISION ATELIER');
    define('STORE_LOCATION', 'Bilimora, Gujarat');
    define('STORE_PHONE', '+91 98251 00000');
    define('STORE_EMAIL', 'contact@rangpariavision.com');
    define('STORE_ADDRESS', 'Station Road, Opp. Municipal Market, Bilimora, Gujarat 396321');
    define('CURRENCY_SYMBOL', '₹');

    // Upload Paths
    define('UPLOAD_DIR', ROOT_PATH . 'uploads' . DIRECTORY_SEPARATOR);
    define('UPLOAD_BANNER_DIR', UPLOAD_DIR . 'banners' . DIRECTORY_SEPARATOR);
    define('UPLOAD_BRAND_DIR', UPLOAD_DIR . 'brands' . DIRECTORY_SEPARATOR);
    define('UPLOAD_PRODUCT_DIR', UPLOAD_DIR . 'products' . DIRECTORY_SEPARATOR);

    // Ensure required upload folders exist
    $directories = [
        UPLOAD_DIR,
        UPLOAD_BANNER_DIR,
        UPLOAD_BRAND_DIR,
        UPLOAD_PRODUCT_DIR,
        ROOT_PATH . 'assets' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'logo' . DIRECTORY_SEPARATOR,
        ROOT_PATH . 'assets' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'banners' . DIRECTORY_SEPARATOR,
        ROOT_PATH . 'assets' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'products' . DIRECTORY_SEPARATOR,
        ROOT_PATH . 'assets' . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'placeholders' . DIRECTORY_SEPARATOR,
    ];

    foreach ($directories as $dir) {
        if (!is_dir($dir)) {
            @mkdir($dir, 0755, true);
        }
    }
}
