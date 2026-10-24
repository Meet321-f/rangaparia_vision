<?php
/**
 * Rangparia Vision - Customer Logout
 */

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/includes/auth.php';

userLogout();
setFlash('info', 'You have been signed out safely. We look forward to your return.');
header('Location: ' . BASE_URL);
exit;
