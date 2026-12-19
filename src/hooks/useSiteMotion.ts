import { useEffect } from 'react';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const finePointerQuery = '(hover: hover) and (pointer: fine)';

export function useMagneticHover() {
  useEffect(() => {
    if (!window.matchMedia(finePointerQuery).matches || window.matchMedia(reducedMotionQuery).matches) return;

    const cleanups = new Map<HTMLElement, () => void>();
    const bind = (element: HTMLElement) => {
      if (cleanups.has(element)) return;
      element.classList.add('magnetic-button');
      const handleMove = (event: PointerEvent) => {
        const bounds = element.getBoundingClientRect();
        element.style.setProperty('--magnetic-x', `${((event.clientX - bounds.left - bounds.width / 2) * 0.22).toFixed(2)}px`);
        element.style.setProperty('--magnetic-y', `${((event.clientY - bounds.top - bounds.height / 2) * 0.22).toFixed(2)}px`);
      };
      const handleLeave = () => {
        element.style.setProperty('--magnetic-x', '0px');
        element.style.setProperty('--magnetic-y', '0px');
      };
      element.addEventListener('pointermove', handleMove);
      element.addEventListener('pointerleave', handleLeave);
      cleanups.set(element, () => {
        element.removeEventListener('pointermove', handleMove);
        element.removeEventListener('pointerleave', handleLeave);
        element.classList.remove('magnetic-button');
        element.style.removeProperty('--magnetic-x');
        element.style.removeProperty('--magnetic-y');
      });
    };
    const scan = () => document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach(bind);
    scan();
    const mutationObserver = new MutationObserver(scan);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);
}

export function useScrollReveal() {
  useEffect(() => {
    // On mobile viewports or reduced motion, skip heavy scroll-reveal transforms
    // so content is immediately visible, never shifts horizontally, and scrolls at 60fps
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (isMobile || window.matchMedia(reducedMotionQuery).matches) {
      document.documentElement.classList.remove('js-reveal-active');
      return;
    }

    document.documentElement.classList.add('js-reveal-active');

    const observedElements = new Set<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.classList.add('is-revealed');
            el.classList.remove('is-reversing');
            observer.unobserve(el);
          }
        });
      },
      {
        threshold: 0.06,
        rootMargin: '0px 0px -24px 0px',
      }
    );

    const selector = [
      '[data-scroll-reveal]',
      '.product-card',
      '.shape-card-3d',
      '.trust-item',
      '.offer-card',
      '.brands-tier-block',
      '.section-header',
      '.featured-header',
      '.shape-section-header',
      '.animated-brands-header',
      '.appointment-content',
      '.appointment-image-wrap',
      '.appointment-feature-item',
      '.footer-col',
      '.footer-bottom',
      '.stat-card',
      '.card-box',
    ].join(', ');

    const staggerParentClasses = [
      'product-grid',
      'shape-cards-grid',
      'trust-grid',
      'offers-grid',
      'footer-top-grid',
      'appointment-features-list',
      'stats-grid',
    ];

    const bindElements = () => {
      const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
      elements.forEach((element) => {
        if (!observedElements.has(element)) {
          observedElements.add(element);
          element.classList.add('scroll-reveal');

          const parent = element.parentElement;
          if (
            parent &&
            (staggerParentClasses.some((cls) => parent.classList.contains(cls)) ||
              parent.hasAttribute('data-reveal-stagger'))
          ) {
            const siblings = Array.from(parent.children);
            const index = siblings.indexOf(element);
            if (index >= 0) {
              const delay = (index % 4) * 0.05;
              element.style.setProperty('--reveal-delay', `${delay.toFixed(3)}s`);
            }
          }

          const rect = element.getBoundingClientRect();
          if (rect.top < window.innerHeight) {
            element.classList.add('is-revealed');
          } else {
            observer.observe(element);
          }
        }
      });
    };

    bindElements();

    const mutationObserver = new MutationObserver(() => {
      bindElements();
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      observedElements.clear();
    };
  }, []);
}
