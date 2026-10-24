<?php
/** Minimal, distraction-free layout for customer authentication screens. */
$authPageTitle = isset($pageTitle) ? $pageTitle : 'Account | Rangparia Vision';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($authPageTitle) ?></title>
  <link rel="icon" type="image/svg+xml" href="<?= BASE_URL ?>assets/images/logo/logo.svg">
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/style.css?v=1.9">
</head>
<body class="auth-page">
  <main class="auth-shell">
    <a href="<?= BASE_URL ?>" class="auth-brand" aria-label="Return to Rangparia Vision home">
      <img src="<?= BASE_URL ?>assets/images/logo/logo.svg" alt="Rangparia Vision">
      <span><strong>RANGPARIA</strong><small>VISION ATELIER</small></span>
    </a>
