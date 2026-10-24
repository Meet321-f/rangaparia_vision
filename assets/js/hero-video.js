/**
 * Rangparia Vision - Hero Video Controller
 * Handles HTML5 video playback, interactive mute/unmute, play/pause controls,
 * and visibility state handling.
 */

document.addEventListener('DOMContentLoaded', () => {
  const videoEl = document.getElementById('heroVideoElement');
  const soundBtn = document.getElementById('heroVideoSoundToggle');
  const playPauseBtn = document.getElementById('heroVideoPlayPause');
  const iconSoundMuted = document.getElementById('iconSoundMuted');
  const iconSoundUnmuted = document.getElementById('iconSoundUnmuted');
  const iconPause = document.getElementById('iconPause');
  const iconPlay = document.getElementById('iconPlay');

  if (!videoEl) return;

  // Sound Mute / Unmute Toggle
  if (soundBtn) {
    soundBtn.addEventListener('click', (e) => {
      e.preventDefault();
      videoEl.muted = !videoEl.muted;
      if (videoEl.muted) {
        if (iconSoundMuted) iconSoundMuted.style.display = 'block';
        if (iconSoundUnmuted) iconSoundUnmuted.style.display = 'none';
        soundBtn.setAttribute('aria-label', 'Unmute Sound');
        soundBtn.setAttribute('title', 'Unmute Sound');
      } else {
        if (iconSoundMuted) iconSoundMuted.style.display = 'none';
        if (iconSoundUnmuted) iconSoundUnmuted.style.display = 'block';
        soundBtn.setAttribute('aria-label', 'Mute Sound');
        soundBtn.setAttribute('title', 'Mute Sound');
      }
    });
  }

  // Play / Pause Toggle
  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (videoEl.paused) {
        videoEl.play().catch(() => {});
        if (iconPause) iconPause.style.display = 'block';
        if (iconPlay) iconPlay.style.display = 'none';
        playPauseBtn.setAttribute('aria-label', 'Pause Video');
        playPauseBtn.setAttribute('title', 'Pause Video');
      } else {
        videoEl.pause();
        if (iconPause) iconPause.style.display = 'none';
        if (iconPlay) iconPlay.style.display = 'block';
        playPauseBtn.setAttribute('aria-label', 'Play Video');
        playPauseBtn.setAttribute('title', 'Play Video');
      }
    });
  }

  // Ensure autoplay works gracefully across mobile / battery saver
  const promise = videoEl.play();
  if (promise !== undefined) {
    promise.catch(() => {
      // Auto-play was prevented by browser policy (common on strict mobile settings)
      videoEl.muted = true;
      videoEl.play().catch(() => {
        if (iconPause) iconPause.style.display = 'none';
        if (iconPlay) iconPlay.style.display = 'block';
      });
    });
  }

  // Pause playback when tab is backgrounded to save bandwidth & device battery
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!videoEl.paused) videoEl.pause();
    } else {
      if (videoEl.paused) videoEl.play().catch(() => {});
    }
  });

  // -------------------------------------------------------------------------
  // Scroll-Linked Hero Video Transformation
  // Subtle progressive blur (0px -> ~4px), modest vertical movement, and
  // gentle scale reduction (1.00 -> 0.97) strictly proportional to scroll.
  // Smoothly reverses when scrolling upward.
  // -------------------------------------------------------------------------
  const heroSection = document.getElementById('heroVideoSection');
  const videoMedia = videoEl || document.querySelector('.hero-video-element, .hero-video-iframe');

  if (heroSection && videoMedia) {
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let heroHeight = heroSection.offsetHeight;
    let ticking = false;
    let lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

    const updateMeasurements = () => {
      heroHeight = heroSection.offsetHeight || window.innerHeight;
    };

    const updateTransform = () => {
      ticking = false;

      if (reducedMotionQuery.matches) {
        videoMedia.style.transform = '';
        videoMedia.style.filter = '';
        return;
      }

      const scrollY = Math.max(0, lastScrollY);

      // Clamp scroll progress between 0 (top of page) and 1 (hero scrolled out of view)
      const progress = heroHeight > 0 ? Math.min(1, Math.max(0, scrollY / heroHeight)) : 0;

      // Safe optimization: if scrolled far past the hero section, avoid redundant style computation
      if (scrollY > heroHeight + 100) {
        return;
      }

      // Responsive calibration: on compact mobile screens use a lighter blur and shift
      const isMobile = window.innerWidth <= 767;
      const maxBlur = isMobile ? 2.5 : 4.0;
      const maxShift = isMobile ? 22 : 44;
      const scaleReduction = isMobile ? 0.02 : 0.03;

      const currentBlur = (progress * maxBlur).toFixed(2);
      const currentScale = (1 - (progress * scaleReduction)).toFixed(4);
      const currentY = -(progress * maxShift).toFixed(1);

      videoMedia.style.transform = `translate3d(0, ${currentY}px, 0) scale(${currentScale})`;
      videoMedia.style.filter = progress > 0.005 ? `blur(${currentBlur}px)` : 'none';
    };

    const onScroll = () => {
      lastScrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (!ticking) {
        window.requestAnimationFrame(updateTransform);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      updateMeasurements();
      onScroll();
    }, { passive: true });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        updateMeasurements();
        onScroll();
      }, 120);
    }, { passive: true });

    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', () => {
        if (reducedMotionQuery.matches) {
          videoMedia.style.transform = '';
          videoMedia.style.filter = '';
        } else {
          onScroll();
        }
      });
    }

    // Initial measurements and calculation
    updateMeasurements();
    updateTransform();
  }
});
