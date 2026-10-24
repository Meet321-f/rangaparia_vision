<?php
/**
 * Rangparia Vision - Admin Hero Media Management (Banners & Video)
 * Control whether the homepage displays a Luxury Hero Video or Image Banner Carousel,
 * manage video upload / URL, overlay text, controls, up to 5 image banners, and timings.
 */

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireAdmin();
$db = getDB();

// Handle Delete Banner
if (isset($_GET['delete']) && is_numeric($_GET['delete'])) {
    $delId = (int)$_GET['delete'];
    try {
        $stmt = $db->prepare("DELETE FROM banners WHERE id = ?");
        $stmt->execute([$delId]);
        setFlash('success', 'Banner slide removed successfully.');
    } catch (PDOException $e) {
        setFlash('danger', 'Error removing banner.');
    }
    header('Location: ' . ADMIN_URL . 'banners.php');
    exit;
}

// 1. Handle Hero Display Mode Toggle (Banner vs Video)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'toggle_hero_mode') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $mode = ($_POST['hero_display_mode'] === 'video') ? 'video' : 'banner';
        setSiteSetting('hero_display_mode', $mode, 'display');
        $label = ($mode === 'video') ? 'Cinematic Hero Video' : 'Image Banner Carousel';
        setFlash('success', "Homepage Hero display mode updated to: <strong>{$label}</strong>.");
    } else {
        setFlash('danger', 'CSRF verification failed.');
    }
    header('Location: ' . ADMIN_URL . 'banners.php');
    exit;
}

// 2. Handle Hero Video Configuration Update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_video_settings') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $existingVideoUrl = trim($_POST['existing_video_url'] ?? '');
        $videoUrlInput    = trim($_POST['hero_video_url'] ?? '');
        $existingPoster   = trim($_POST['existing_video_poster'] ?? '');
        $posterUrlInput   = trim($_POST['hero_video_poster'] ?? '');

        // Video File Upload takes precedence if provided
        $finalVideo = $existingVideoUrl;
        if (!empty($_FILES['hero_video_file']['name'])) {
            $uploaded = handleVideoUpload($_FILES['hero_video_file'], 'videos/');
            if ($uploaded) {
                $finalVideo = $uploaded;
            }
        } elseif (!empty($videoUrlInput)) {
            $finalVideo = $videoUrlInput;
        }

        // Poster Image Upload
        $finalPoster = $existingPoster;
        if (!empty($_FILES['hero_video_poster_file']['name'])) {
            $uploadedPoster = handleImageUpload($_FILES['hero_video_poster_file'], 'banners/');
            if ($uploadedPoster) {
                $finalPoster = $uploadedPoster;
            }
        } elseif (!empty($posterUrlInput)) {
            $finalPoster = $posterUrlInput;
        }

        $title     = trim($_POST['hero_video_title'] ?? '');
        $subtitle  = trim($_POST['hero_video_subtitle'] ?? '');
        $btnText   = trim($_POST['hero_video_btn_text'] ?? '');
        $btnUrl    = trim($_POST['hero_video_btn_url'] ?? 'shop.php');
        $overlay   = isset($_POST['hero_video_overlay']) ? '1' : '0';
        $loop      = isset($_POST['hero_video_loop']) ? '1' : '0';
        $muted     = isset($_POST['hero_video_muted']) ? '1' : '0';
        $autoplay  = isset($_POST['hero_video_autoplay']) ? '1' : '0';

        setSiteSetting('hero_video_url', $finalVideo, 'display');
        setSiteSetting('hero_video_poster', $finalPoster, 'display');
        setSiteSetting('hero_video_title', $title, 'display');
        setSiteSetting('hero_video_subtitle', $subtitle, 'display');
        setSiteSetting('hero_video_btn_text', $btnText, 'display');
        setSiteSetting('hero_video_btn_url', $btnUrl, 'display');
        setSiteSetting('hero_video_overlay', $overlay, 'display');
        setSiteSetting('hero_video_loop', $loop, 'display');
        setSiteSetting('hero_video_muted', $muted, 'display');
        setSiteSetting('hero_video_autoplay', $autoplay, 'display');

        // Optional immediate activation checkbox
        if (isset($_POST['activate_video_now'])) {
            setSiteSetting('hero_display_mode', 'video', 'display');
        }

        setFlash('success', 'Hero video settings and preferences saved successfully.');
    } else {
        setFlash('danger', 'CSRF verification failed.');
    }
    header('Location: ' . ADMIN_URL . 'banners.php');
    exit;
}

// 3. Handle Clear Video
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'clear_video') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        setSiteSetting('hero_video_url', '', 'display');
        setSiteSetting('hero_video_poster', '', 'display');
        setFlash('success', 'Hero video link and poster removed.');
    }
    header('Location: ' . ADMIN_URL . 'banners.php');
    exit;
}

// 4. Handle Banner Settings Update (Interval & First Banner)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_settings') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $interval = max(2000, min(8000, (int)($_POST['hero_slide_interval'] ?? 3500)));
        $firstBanner = (int)($_POST['hero_first_banner'] ?? 1);

        setSiteSetting('hero_slide_interval', (string)$interval, 'display');
        setSiteSetting('hero_first_banner', (string)$firstBanner, 'display');

        setFlash('success', 'Slider interval and initial banner preferences updated.');
    } else {
        setFlash('danger', 'CSRF verification failed.');
    }
    header('Location: ' . ADMIN_URL . 'banners.php');
    exit;
}

// 5. Handle New Banner Upload
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add_banner') {
    if (!csrf_verify($_POST['csrf_token'] ?? '')) {
        setFlash('danger', 'CSRF verification failed.');
    } else {
        $count = (int)$db->query("SELECT COUNT(*) FROM banners")->fetchColumn();
        if ($count >= 5) {
            setFlash('danger', 'Maximum limit of 5 hero banner slots reached. Please replace or remove an existing banner.');
        } else {
            $title     = trim($_POST['title'] ?? 'Hero Banner');
            $targetUrl = trim($_POST['target_url'] ?? 'shop.php');
            $order     = (int)($_POST['display_order'] ?? ($count + 1));
            $isActive  = isset($_POST['is_active']) ? 1 : 0;

            if (empty($_FILES['banner_image']['name'])) {
                setFlash('danger', 'Please choose a banner image file.');
            } else {
                $savedPath = handleImageUpload($_FILES['banner_image'], 'banners/');
                if ($savedPath) {
                    $ins = $db->prepare("INSERT INTO banners (title, image_path, target_url, display_order, is_active) VALUES (?, ?, ?, ?, ?)");
                    $ins->execute([$title, $savedPath, $targetUrl, $order, $isActive]);
                    setFlash('success', 'Hero banner uploaded and added to carousel.');
                }
            }
        }
    }
    header('Location: ' . ADMIN_URL . 'banners.php');
    exit;
}

// 6. Handle Banner Quick Status / Order Update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_banner') {
    if (csrf_verify($_POST['csrf_token'] ?? '')) {
        $bannerId  = (int)($_POST['banner_id'] ?? 0);
        $order     = (int)($_POST['display_order'] ?? 1);
        $isActive  = isset($_POST['is_active']) ? 1 : 0;
        $targetUrl = trim($_POST['target_url'] ?? 'shop.php');

        $up = $db->prepare("UPDATE banners SET display_order = ?, is_active = ?, target_url = ? WHERE id = ?");
        $up->execute([$order, $isActive, $targetUrl, $bannerId]);
        setFlash('success', 'Banner configuration updated.');
    }
    header('Location: ' . ADMIN_URL . 'banners.php');
    exit;
}

// Fetch all banners and settings
$banners            = $db->query("SELECT * FROM banners ORDER BY display_order ASC, id ASC")->fetchAll();
$currentInterval    = getSiteSetting('hero_slide_interval', '3500');
$currentFirstBanner = getSiteSetting('hero_first_banner', '1');

$heroDisplayMode    = getSiteSetting('hero_display_mode', 'banner');
$heroVideoUrl       = getSiteSetting('hero_video_url', '');
$heroVideoPoster    = getSiteSetting('hero_video_poster', '');
$heroVideoTitle     = getSiteSetting('hero_video_title', 'Rangparia Vision Atelier');
$heroVideoSubtitle  = getSiteSetting('hero_video_subtitle', 'Curating iconic luxury eyewear, bespoke craftsmanship, and certified optometry in Bilimora.');
$heroVideoBtnText   = getSiteSetting('hero_video_btn_text', 'Explore Collections');
$heroVideoBtnUrl    = getSiteSetting('hero_video_btn_url', 'shop.php');
$heroVideoOverlay   = getSiteSetting('hero_video_overlay', '1');
$heroVideoLoop      = getSiteSetting('hero_video_loop', '1');
$heroVideoMuted     = getSiteSetting('hero_video_muted', '1');
$heroVideoAutoplay  = getSiteSetting('hero_video_autoplay', '1');

$parsedVideo = parseHeroVideo($heroVideoUrl);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Hero Media & Banners — Rangparia Vision Admin</title>
  <link rel="stylesheet" href="<?= BASE_URL ?>assets/css/admin.css?v=1.1">
  <style>
    .mode-card {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      padding: 1.4rem;
      border-radius: 8px;
      cursor: pointer;
      border: 2px solid var(--border-gold);
      background: var(--bg-card);
      transition: all 0.25s ease;
    }
    .mode-card:hover {
      border-color: var(--gold-light);
      background: rgba(214, 181, 106, 0.05);
    }
    .mode-card.is-active {
      border-color: var(--gold-primary);
      background: rgba(214, 181, 106, 0.08);
      box-shadow: 0 0 0 1px var(--gold-primary), 0 8px 24px rgba(0,0,0,0.25);
    }
    .mode-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .mode-title {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .video-preview-wrapper {
      position: relative;
      width: 100%;
      border-radius: 6px;
      overflow: hidden;
      background: #000;
      border: 1px solid var(--border-gold);
      margin-bottom: 1.25rem;
    }
    .video-preview-wrapper video {
      width: 100%;
      max-height: 320px;
      display: block;
      object-fit: cover;
    }
    .video-preview-wrapper iframe {
      width: 100%;
      height: 280px;
      border: none;
      display: block;
    }
    .section-nav-tabs {
      display: flex;
      gap: 0.5rem;
      border-bottom: 1px solid var(--border-gold);
      margin-bottom: 1.5rem;
      padding-bottom: 0.5rem;
    }
    .tab-btn {
      padding: 0.6rem 1.2rem;
      border-radius: 5px;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-muted);
      background: transparent;
      border: 1px solid transparent;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.2s ease;
    }
    .tab-btn:hover {
      color: var(--text-primary);
      border-color: var(--border-gold);
    }
    .tab-btn.active {
      color: var(--gold-light);
      background: rgba(214, 181, 106, 0.12);
      border-color: var(--gold-primary);
    }
    .help-hint {
      font-size: 0.73rem;
      color: var(--text-muted);
      margin-top: 0.35rem;
      line-height: 1.4;
    }
  </style>
</head>
<body class="admin-body">

  <?php require_once __DIR__ . '/sidebar.php'; ?>

  <div class="admin-main">
    <header class="admin-header">
      <div class="admin-page-title">
        <h1>Hero Media & Banner Management</h1>
        <p>Switch between a live Hero Video and an Image Carousel, and configure media, order, and transitions</p>
      </div>
      <div style="display: flex; gap: 0.75rem;">
        <a href="<?= BASE_URL ?>" target="_blank" class="btn-admin btn-admin-secondary">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          Preview Homepage
        </a>
      </div>
    </header>

    <div class="admin-content-body">
      
      <?php foreach (getFlashes() as $f): ?>
        <div class="admin-alert admin-alert-<?= $f['type'] === 'success' ? 'success' : 'danger' ?>">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <div><?= $f['message'] ?></div>
        </div>
      <?php endforeach; ?>

      <!-- ============================================================
           1. HERO DISPLAY MODE TOGGLE (VIDEO vs CAROUSEL)
           ============================================================ -->
      <div class="card-box" style="border: 1px solid var(--border-gold); background: var(--bg-card-elevated); margin-bottom: 2rem;">
        <div class="card-box-header">
          <div>
            <h2 class="card-box-title" style="display: flex; align-items: center; gap: 0.75rem;">
              <span>Hero Display Mode</span>
              <?php if ($heroDisplayMode === 'video'): ?>
                <span class="status-pill status-active" style="background: rgba(214,181,106,0.18); border-color: var(--gold-primary); color: var(--gold-light);">
                  ● LIVE ON SITE: CINEMATIC VIDEO
                </span>
              <?php else: ?>
                <span class="status-pill status-active" style="background: rgba(46,125,50,0.18); border-color: #4CAF50; color: #A5D6A7;">
                  ● LIVE ON SITE: BANNER CAROUSEL
                </span>
              <?php endif; ?>
            </h2>
            <p style="margin: 0.35rem 0 0; font-size: 0.82rem; color: var(--text-muted);">
              Instant 1-click toggle. Click any option below to change what visitors see on the homepage hero section.
            </p>
          </div>
        </div>

        <form method="POST" action="<?= ADMIN_URL ?>banners.php" id="heroModeForm">
          <?= csrf_field() ?>
          <input type="hidden" name="action" value="toggle_hero_mode">

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.25rem; margin-top: 1rem;">
            
            <!-- Option A: Image Banner Carousel -->
            <label class="mode-card <?= $heroDisplayMode === 'banner' ? 'is-active' : '' ?>">
              <div class="mode-card-header">
                <div class="mode-title">
                  <input type="radio" name="hero_display_mode" value="banner" <?= $heroDisplayMode === 'banner' ? 'checked' : '' ?> onchange="this.form.submit()" style="accent-color: var(--gold-primary); width: 20px; height: 20px;">
                  <span>🖼️ Image Banner Carousel</span>
                </div>
                <?php if ($heroDisplayMode === 'banner'): ?>
                  <span class="status-pill status-active">ACTIVE NOW</span>
                <?php else: ?>
                  <button type="submit" name="hero_display_mode" value="banner" class="btn-admin btn-admin-secondary" style="padding: 0.3rem 0.7rem; font-size: 0.72rem;">
                    Activate This Mode
                  </button>
                <?php endif; ?>
              </div>
              <p style="margin: 0; font-size: 0.8rem; color: var(--text-muted); line-height: 1.5;">
                Displays up to 5 auto-sliding curated brand banners with smooth right-to-left transitions, pagination dots, touch gestures, and customizable interval.
              </p>
              <div style="font-size: 0.75rem; color: var(--gold-light); display: flex; align-items: center; gap: 0.5rem; margin-top: auto;">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                <span>Current Carousel Slots: <strong><?= count($banners) ?> / 5 Active Slides</strong></span>
              </div>
            </label>

            <!-- Option B: Cinematic Hero Video -->
            <label class="mode-card <?= $heroDisplayMode === 'video' ? 'is-active' : '' ?>">
              <div class="mode-card-header">
                <div class="mode-title">
                  <input type="radio" name="hero_display_mode" value="video" <?= $heroDisplayMode === 'video' ? 'checked' : '' ?> onchange="this.form.submit()" style="accent-color: var(--gold-primary); width: 20px; height: 20px;">
                  <span>🎬 Cinematic Hero Video</span>
                </div>
                <?php if ($heroDisplayMode === 'video'): ?>
                  <span class="status-pill status-active">ACTIVE NOW</span>
                <?php else: ?>
                  <button type="submit" name="hero_display_mode" value="video" class="btn-admin btn-admin-secondary" style="padding: 0.3rem 0.7rem; font-size: 0.72rem;">
                    Activate This Mode
                  </button>
                <?php endif; ?>
              </div>
              <p style="margin: 0; font-size: 0.8rem; color: var(--text-muted); line-height: 1.5;">
                Showcases an ultra-luxurious full-width video with optional custom typography headline, CTA button, autoplay, loop, and interactive mute/unmute audio control.
              </p>
              <div style="font-size: 0.75rem; color: var(--gold-light); display: flex; align-items: center; gap: 0.5rem; margin-top: auto;">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                <span>Video Setup: <strong><?= !empty($heroVideoUrl) ? 'Ready & Configured' : 'No Video Uploaded Yet' ?></strong></span>
              </div>
            </label>

          </div>
        </form>
      </div>

      <!-- ============================================================
           2. CINEMATIC HERO VIDEO CONFIGURATION SECTION
           ============================================================ -->
      <div class="card-box" style="margin-bottom: 2rem; border-left: 3px solid var(--gold-primary);">
        <div class="card-box-header">
          <div>
            <h2 class="card-box-title" style="display: flex; align-items: center; gap: 0.5rem;">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="var(--gold-primary)" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
              <span>Hero Video Configuration & Preview</span>
            </h2>
            <p style="margin: 0.35rem 0 0; font-size: 0.8rem; color: var(--text-muted);">
              Upload an MP4 video clip, paste a video URL or YouTube/Vimeo embed, configure overlay text and playback controls.
            </p>
          </div>
          <?php if (!empty($heroVideoUrl)): ?>
            <form method="POST" action="<?= ADMIN_URL ?>banners.php" onsubmit="return confirm('Clear this hero video configuration?');" style="display: inline;">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="clear_video">
              <button type="submit" class="btn-admin btn-admin-danger" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">
                Clear Video
              </button>
            </form>
          <?php endif; ?>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start;">
          
          <!-- Left: Live Video Preview Player -->
          <div>
            <label class="form-label" style="margin-bottom: 0.6rem;">Admin Video Preview</label>
            <div class="video-preview-wrapper">
              <?php if (!empty($heroVideoUrl)): ?>
                <?php if ($parsedVideo['type'] === 'youtube'): ?>
                  <iframe src="<?= e($parsedVideo['embed_url']) ?>" allow="autoplay; encrypted-media" allowfullscreen></iframe>
                <?php elseif ($parsedVideo['type'] === 'vimeo'): ?>
                  <iframe src="<?= e($parsedVideo['embed_url']) ?>" allow="autoplay; fullscreen" allowfullscreen></iframe>
                <?php else: 
                  $posterImg = (!empty($heroVideoPoster) && file_exists(ROOT_PATH . $heroVideoPoster)) ? BASE_URL . $heroVideoPoster : '';
                ?>
                  <video controls playsinline <?= !empty($posterImg) ? 'poster="' . e($posterImg) . '"' : '' ?>>
                    <source src="<?= e($parsedVideo['full_url']) ?>" type="video/mp4">
                    Your browser does not support the video tag.
                  </video>
                <?php endif; ?>
              <?php else: ?>
                <div style="padding: 3.5rem 1.5rem; text-align: center; color: var(--text-muted);">
                  <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="rgba(214,181,106,0.4)" stroke-width="1.5" style="margin: 0 auto 1rem; display: block;"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
                  <p style="margin: 0; font-size: 0.9rem; font-weight: 600; color: var(--text-primary);">No Video Configured</p>
                  <p style="margin: 0.4rem 0 0; font-size: 0.78rem;">Upload an MP4 video or paste a video URL on the right to preview it live here.</p>
                </div>
              <?php endif; ?>
            </div>

            <!-- Current Source Details -->
            <?php if (!empty($heroVideoUrl)): ?>
              <div style="background: var(--bg-card-elevated); border: 1px solid var(--border-gold); border-radius: 6px; padding: 1rem; font-size: 0.78rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
                  <span style="color: var(--text-muted);">Source Type:</span>
                  <span style="color: var(--gold-light); font-weight: 600; text-transform: uppercase;"><?= e($parsedVideo['type']) ?></span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem; word-break: break-all;">
                  <span style="color: var(--text-muted); min-width: 90px;">Active URL / Path:</span>
                  <span style="color: var(--text-primary); font-family: monospace; font-size: 0.73rem; text-align: right;"><?= e($heroVideoUrl) ?></span>
                </div>
                <?php if (!empty($heroVideoPoster)): ?>
                  <div style="display: flex; justify-content: space-between;">
                    <span style="color: var(--text-muted);">Poster / Fallback:</span>
                    <span style="color: var(--text-primary); font-size: 0.73rem;"><?= e($heroVideoPoster) ?></span>
                  </div>
                <?php endif; ?>
              </div>
            <?php endif; ?>
          </div>

          <!-- Right: Video Settings Form -->
          <div>
            <form method="POST" action="<?= ADMIN_URL ?>banners.php" enctype="multipart/form-data">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="update_video_settings">
              <input type="hidden" name="existing_video_url" value="<?= e($heroVideoUrl) ?>">
              <input type="hidden" name="existing_video_poster" value="<?= e($heroVideoPoster) ?>">

              <!-- File Upload Option -->
              <div class="form-group">
                <label class="form-label">Upload Video File (MP4, WebM)</label>
                <input type="file" name="hero_video_file" accept="video/mp4,video/webm,video/ogg,video/quicktime" class="form-control">
                <div class="help-hint">Recommended: 1080p or 720p H.264 MP4 under 40MB for ultra-fast loading across mobile and desktop.</div>
              </div>

              <!-- URL / Embed Link Option -->
              <div class="form-group">
                <label class="form-label">Or Paste Video URL / YouTube / Vimeo Link</label>
                <input type="text" name="hero_video_url" class="form-control" value="<?= e($heroVideoUrl) ?>" placeholder="e.g. https://example.com/video.mp4 or https://youtube.com/watch?v=...">
                <div class="help-hint">Accepts direct .mp4 links or YouTube/Vimeo video URLs (auto-embeds with mute & background loop).</div>
              </div>

              <!-- Poster Fallback Image -->
              <div class="form-group">
                <label class="form-label">Video Poster / Fallback Image</label>
                <input type="file" name="hero_video_poster_file" accept="image/*" class="form-control">
                <div class="help-hint">Displays before video starts or on low-power devices. (Leave empty to keep existing poster).</div>
              </div>

              <!-- Text Overlays -->
              <div style="background: var(--bg-card-elevated); border: 1px solid var(--border-gold); border-radius: 6px; padding: 1rem; margin-bottom: 1.25rem;">
                <label class="form-label" style="color: var(--gold-light); margin-bottom: 0.75rem;">Luxury Headline Overlay (Optional)</label>
                
                <div class="form-group">
                  <label class="form-label" style="font-size: 0.7rem;">Hero Video Headline</label>
                  <input type="text" name="hero_video_title" class="form-control" value="<?= e($heroVideoTitle) ?>" placeholder="e.g. Rangparia Vision Atelier">
                </div>

                <div class="form-group">
                  <label class="form-label" style="font-size: 0.7rem;">Subtitle / Description</label>
                  <textarea name="hero_video_subtitle" class="form-control" rows="2" placeholder="e.g. Curating iconic luxury eyewear, bespoke craftsmanship, and certified optometry."><?= e($heroVideoSubtitle) ?></textarea>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label" style="font-size: 0.7rem;">CTA Button Text</label>
                    <input type="text" name="hero_video_btn_text" class="form-control" value="<?= e($heroVideoBtnText) ?>" placeholder="Explore Collections">
                  </div>
                  <div class="form-group" style="margin-bottom: 0;">
                    <label class="form-label" style="font-size: 0.7rem;">CTA Button Target URL</label>
                    <input type="text" name="hero_video_btn_url" class="form-control" value="<?= e($heroVideoBtnUrl) ?>" placeholder="shop.php">
                  </div>
                </div>
              </div>

              <!-- Playback Toggles -->
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; margin-bottom: 1.5rem; font-size: 0.82rem;">
                <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                  <input type="checkbox" name="hero_video_autoplay" value="1" <?= $heroVideoAutoplay === '1' ? 'checked' : '' ?> style="accent-color: var(--gold-primary);">
                  <span>Autoplay Video</span>
                </label>
                <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                  <input type="checkbox" name="hero_video_loop" value="1" <?= $heroVideoLoop === '1' ? 'checked' : '' ?> style="accent-color: var(--gold-primary);">
                  <span>Loop Continuously</span>
                </label>
                <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                  <input type="checkbox" name="hero_video_muted" value="1" <?= $heroVideoMuted === '1' ? 'checked' : '' ?> style="accent-color: var(--gold-primary);">
                  <span>Mute Audio (Required for Autoplay)</span>
                </label>
                <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                  <input type="checkbox" name="hero_video_overlay" value="1" <?= $heroVideoOverlay === '1' ? 'checked' : '' ?> style="accent-color: var(--gold-primary);">
                  <span>Dark Vignette Gradient</span>
                </label>
              </div>

              <?php if ($heroDisplayMode !== 'video'): ?>
                <label style="display: flex; align-items: center; gap: 0.6rem; padding: 0.75rem; background: rgba(214,181,106,0.1); border: 1px dashed var(--gold-primary); border-radius: 5px; margin-bottom: 1.25rem; font-size: 0.82rem; cursor: pointer;">
                  <input type="checkbox" name="activate_video_now" value="1" checked style="accent-color: var(--gold-primary); width: 16px; height: 16px;">
                  <span style="color: var(--gold-light); font-weight: 600;">Also switch homepage Hero Display Mode to Video immediately</span>
                </label>
              <?php endif; ?>

              <button type="submit" class="btn-admin btn-admin-primary" style="width: 100%; justify-content: center; padding: 0.85rem;">
                Save Hero Video Settings &rarr;
              </button>
            </form>
          </div>

        </div>
      </div>

      <!-- ============================================================
           3. IMAGE BANNER CAROUSEL MANAGEMENT (SLIDES & TIMING)
           ============================================================ -->
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; align-items: start;">
        
        <!-- Left: Active Carousel Banners List -->
        <div class="card-box">
          <div class="card-box-header">
            <div>
              <h2 class="card-box-title">Active Carousel Slides (<?= count($banners) ?> / 5 Slots)</h2>
              <span style="font-size: 0.8rem; color: var(--text-muted);">
                <?php if ($heroDisplayMode === 'banner'): ?>
                  <span style="color: #81C784; font-weight: 600;">● Currently Live on Homepage</span> (Auto-swipes right to left)
                <?php else: ?>
                  <span style="color: var(--text-muted);">Stored for Carousel Mode</span> (Hero Video is currently active)
                <?php endif; ?>
              </span>
            </div>
          </div>

          <table class="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Preview</th>
                <th>Destination</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <?php if (!empty($banners)): ?>
                <?php foreach ($banners as $b): 
                  $imgPath = (!empty($b['image_path']) && file_exists(ROOT_PATH . $b['image_path'])) 
                    ? BASE_URL . $b['image_path'] 
                    : BASE_URL . 'assets/images/banners/hero_slide_1.svg';
                ?>
                  <tr>
                    <td style="width: 70px;">
                      <form method="POST" action="<?= ADMIN_URL ?>banners.php" style="display: inline;">
                        <?= csrf_field() ?>
                        <input type="hidden" name="action" value="update_banner">
                        <input type="hidden" name="banner_id" value="<?= (int)$b['id'] ?>">
                        <input type="hidden" name="target_url" value="<?= e($b['target_url']) ?>">
                        <?php if ($b['is_active']): ?><input type="hidden" name="is_active" value="1"><?php endif; ?>
                        <input type="number" name="display_order" value="<?= (int)$b['display_order'] ?>" min="1" max="10" onchange="this.form.submit()" style="width: 50px; padding: 0.35rem; text-align: center;">
                      </form>
                    </td>
                    <td>
                      <div class="admin-banner-thumb">
                        <img src="<?= $imgPath ?>" alt="" style="width: 100%; height: 100%; object-fit: cover;">
                      </div>
                      <div style="font-size: 0.72rem; color: var(--text-muted); margin-top: 0.25rem;"><?= e($b['title']) ?></div>
                    </td>
                    <td>
                      <span style="font-size: 0.75rem; color: var(--gold-light); word-break: break-all;"><?= e($b['target_url'] ?: 'shop.php') ?></span>
                    </td>
                    <td>
                      <form method="POST" action="<?= ADMIN_URL ?>banners.php" style="display: inline;">
                        <?= csrf_field() ?>
                        <input type="hidden" name="action" value="update_banner">
                        <input type="hidden" name="banner_id" value="<?= (int)$b['id'] ?>">
                        <input type="hidden" name="display_order" value="<?= (int)$b['display_order'] ?>">
                        <input type="hidden" name="target_url" value="<?= e($b['target_url']) ?>">
                        <button type="submit" name="is_active" value="<?= $b['is_active'] ? '0' : '1' ?>" class="status-pill status-<?= $b['is_active'] ? 'delivered' : 'cancelled' ?>" style="border: none; cursor: pointer;">
                          <?= $b['is_active'] ? 'ACTIVE' : 'INACTIVE' ?>
                        </button>
                      </form>
                    </td>
                    <td>
                      <a href="<?= ADMIN_URL ?>banners.php?delete=<?= (int)$b['id'] ?>" onclick="return confirm('Delete this hero banner slide?');" class="btn-admin btn-admin-danger" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;">Delete</a>
                    </td>
                  </tr>
                <?php endforeach; ?>
              <?php else: ?>
                <tr>
                  <td colspan="5" style="text-align: center; padding: 3rem; color: var(--text-muted);">No banners uploaded. Homepage will display luxury fallback art when carousel mode is active.</td>
                </tr>
              <?php endif; ?>
            </tbody>
          </table>
        </div>

        <!-- Right: Slider Preferences & Upload New Banner Form -->
        <div>
          <!-- Slider Configuration -->
          <div class="card-box">
            <h3 class="card-box-title" style="margin-bottom: 1.25rem;">Slider Preferences</h3>

            <form method="POST" action="<?= ADMIN_URL ?>banners.php">
              <?= csrf_field() ?>
              <input type="hidden" name="action" value="update_settings">

              <div class="form-group">
                <label class="form-label">Slide Transition Interval (Milliseconds)</label>
                <input type="number" name="hero_slide_interval" class="form-control" value="<?= (int)$currentInterval ?>" min="2000" max="8000" step="250">
                <span class="help-hint">Recommended: 3500ms (3.5 seconds)</span>
              </div>

              <div class="form-group">
                <label class="form-label">Initial First Banner Shown</label>
                <select name="hero_first_banner" class="form-control">
                  <?php for ($s = 1; $s <= 5; $s++): ?>
                    <option value="<?= $s ?>" <?= (int)$currentFirstBanner === $s ? 'selected' : '' ?>>Slide Position <?= $s ?></option>
                  <?php endfor; ?>
                </select>
              </div>

              <button type="submit" class="btn-admin btn-admin-primary" style="width: 100%; justify-content: center;">
                Save Slider Timing
              </button>
            </form>
          </div>

          <!-- Add New Banner Slot Form -->
          <?php if (count($banners) < 5): ?>
            <div class="card-box">
              <h3 class="card-box-title" style="margin-bottom: 1.25rem;">Upload New Hero Image</h3>

              <form method="POST" action="<?= ADMIN_URL ?>banners.php" enctype="multipart/form-data">
                <?= csrf_field() ?>
                <input type="hidden" name="action" value="add_banner">

                <div class="form-group">
                  <label class="form-label">Slide Title (Internal identifier)</label>
                  <input type="text" name="title" class="form-control" required placeholder="e.g. Autumn Couture Collection">
                </div>

                <div class="form-group">
                  <label class="form-label">Banner Image File * (Image-Only)</label>
                  <input type="file" name="banner_image" accept="image/*" required class="form-control">
                  <span class="help-hint">Dimensions: 1920x800px recommended (JPG, PNG, WEBP)</span>
                </div>

                <div class="form-group">
                  <label class="form-label">Click Target URL</label>
                  <input type="text" name="target_url" class="form-control" value="shop.php" placeholder="shop.php?type=Sunglasses">
                </div>

                <div class="form-group">
                  <label class="form-label">Display Order</label>
                  <input type="number" name="display_order" class="form-control" value="<?= count($banners) + 1 ?>" min="1" max="5">
                </div>

                <label style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1.5rem; font-size: 0.88rem; cursor: pointer;">
                  <input type="checkbox" name="is_active" value="1" checked>
                  <span>Publish Immediately</span>
                </label>

                <button type="submit" class="btn-admin btn-admin-primary" style="width: 100%; justify-content: center; padding: 0.85rem;">
                  Upload Banner Slot &rarr;
                </button>
              </form>
            </div>
          <?php else: ?>
            <div style="background: var(--bg-card); border: 1px solid var(--border-gold); border-radius: 6px; padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.85rem;">
              All 5 hero banner slots are occupied. You may replace or reorder existing slides above.
            </div>
          <?php endif; ?>
        </div>

      </div>

    </div>
  </div>

</body>
</html>
