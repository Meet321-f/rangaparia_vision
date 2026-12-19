/**
 * Rangparia Vision - Brand Logo Marquee Controller
 * Smooth continuous infinite ticker with duplicate node cloning and hover pause.
 */

document.addEventListener('DOMContentLoaded', () => {
  const marqueeTrack = document.getElementById('brandMarqueeTrack');
  if (!marqueeTrack) return;

  // Duplicate items to guarantee seamless looping without gaps
  const items = Array.from(marqueeTrack.children);
  if (items.length > 0) {
    items.forEach(item => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      marqueeTrack.appendChild(clone);
    });
  }

  // Check user prefers-reduced-motion
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mediaQuery.matches) {
    marqueeTrack.style.animation = 'none';
  }
});
