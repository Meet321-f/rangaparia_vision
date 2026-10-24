/**
 * Rangparia Vision - Hero Image Slider
 * Image-only carousel with auto-rotation, smooth right-to-left transition,
 * touch gestures, pagination, and accessible pause-on-hover.
 */

document.addEventListener('DOMContentLoaded', () => {
  const sliderTrack = document.getElementById('heroSliderTrack');
  const slides = document.querySelectorAll('.hero-slide');
  const prevBtn = document.getElementById('heroPrevBtn');
  const nextBtn = document.getElementById('heroNextBtn');
  const dots = document.querySelectorAll('.slider-pagination .pagination-dot');

  if (!sliderTrack || slides.length <= 1) return;

  let currentIndex = 0;
  const totalSlides = slides.length;
  // Use the configured interval, with a comfortable 4-second default.
  const requestedInterval = parseInt(sliderTrack.dataset.interval || '4000', 10);
  const intervalTime = Number.isFinite(requestedInterval) ? Math.max(2500, Math.min(requestedInterval, 8000)) : 4000;
  let autoSlideTimer = null;
  let isHovered = false;

  // Touch gesture variables
  let touchStartX = 0;
  let touchEndX = 0;

  function updateSlider(index) {
    if (index < 0) {
      currentIndex = totalSlides - 1;
    } else if (index >= totalSlides) {
      currentIndex = 0;
    } else {
      currentIndex = index;
    }

    sliderTrack.style.transform = `translateX(-${currentIndex * 100}%)`;

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentIndex);
      dot.setAttribute('aria-selected', idx === currentIndex ? 'true' : 'false');
    });
  }

  function nextSlide() {
    updateSlider(currentIndex + 1);
  }

  function prevSlide() {
    updateSlider(currentIndex - 1);
  }

  function startAutoSlide() {
    stopAutoSlide();
    autoSlideTimer = setInterval(() => {
      if (!isHovered) {
        nextSlide();
      }
    }, intervalTime);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  }

  // Event Listeners for Manual Controls
  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      nextSlide();
      startAutoSlide();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      prevSlide();
      startAutoSlide();
    });
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const targetIndex = parseInt(dot.dataset.slideIndex, 10);
      updateSlider(targetIndex);
      startAutoSlide();
    });
  });

  // Pause on hover
  const sliderContainer = document.getElementById('heroSliderSection');
  if (sliderContainer) {
    sliderContainer.addEventListener('mouseenter', () => {
      isHovered = true;
    });
    sliderContainer.addEventListener('mouseleave', () => {
      isHovered = false;
    });

    // Touch Swipe Support for Android & iOS
    sliderContainer.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    sliderContainer.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });
  }

  // Restart the rotation after returning to a browser tab.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoSlide();
    else startAutoSlide();
  });

  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        // Swiped Left -> Next slide
        nextSlide();
      } else {
        // Swiped Right -> Prev slide
        prevSlide();
      }
      startAutoSlide();
    }
  }

  // Initial Launch
  updateSlider(0);
  startAutoSlide();
});
