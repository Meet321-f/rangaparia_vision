/**
 * Rangparia Vision - Core Main Scripts
 * Bilimora, Gujarat
 */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Nav Drawer Toggle
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileClose = document.getElementById('mobileNavClose');
  const secondaryNav = document.getElementById('secondaryNav');

  if (mobileToggle && secondaryNav) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      secondaryNav.classList.add('mobile-active');
      document.body.style.overflow = 'hidden';
    });
  }

  if (mobileClose && secondaryNav) {
    mobileClose.addEventListener('click', () => {
      secondaryNav.classList.remove('mobile-active');
      document.body.style.overflow = '';
    });
  }

  // Close drawer on tap/click outside drawer
  document.addEventListener('click', (event) => {
    if (secondaryNav && secondaryNav.classList.contains('mobile-active')) {
      if (!secondaryNav.contains(event.target) && (!mobileToggle || !mobileToggle.contains(event.target))) {
        secondaryNav.classList.remove('mobile-active');
        document.body.style.overflow = '';
      }
    }
  });

  // Desktop hover and keyboard/mobile toggles for catalog dropdown menus.
  document.querySelectorAll('.nav-menu-item').forEach(menuItem => {
    const trigger = menuItem.querySelector('.nav-menu-trigger');
    const menu = menuItem.querySelector('.mega-menu');
    if (!trigger || !menu) return;

    const setMenuState = (open) => {
      if (open) {
        document.querySelectorAll('.nav-menu-item.menu-open').forEach(openItem => {
          if (openItem !== menuItem) {
            openItem.classList.remove('menu-open');
            openItem.querySelector('.nav-menu-trigger')?.setAttribute('aria-expanded', 'false');
          }
        });
      }
      trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuItem.classList.toggle('menu-open', open);
    };

    menuItem.addEventListener('mouseenter', () => {
      if (window.matchMedia('(min-width: 992px)').matches) setMenuState(true);
    });
    menuItem.addEventListener('mouseleave', () => {
      if (window.matchMedia('(min-width: 992px)').matches) setMenuState(false);
    });
    trigger.addEventListener('click', () => {
      setMenuState(trigger.getAttribute('aria-expanded') !== 'true');
    });
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setMenuState(true);
        menu.querySelector('a')?.focus();
      } else if (event.key === 'Escape') {
        setMenuState(false);
        trigger.focus();
      }
    });
    menu.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMenuState(false);
        trigger.focus();
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (event.target.closest('.nav-menu-item')) return;
    document.querySelectorAll('.nav-menu-item.menu-open').forEach(menuItem => {
      menuItem.classList.remove('menu-open');
      menuItem.querySelector('.nav-menu-trigger')?.setAttribute('aria-expanded', 'false');
    });
  });

  // Toast Auto-dismiss
  const toasts = document.querySelectorAll('.toast');
  toasts.forEach(toast => {
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 400);
    }, 4500);
  });

  // Global Toast Trigger helper
  window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 400);
    }, 4500);
  };

  // -------------------------------------------------------------------------
  // Coordinated Scroll-Reveal & True Reverse-Reveal System
  // Observes discrete visual units: product cards, section headers, promo cards.
  // Smoothly reveals on scroll down, smoothly reverses on scroll up when leaving
  // the viewport downwards, and re-reveals when scrolling down again.
  // -------------------------------------------------------------------------
  const initScrollReveal = () => {
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Discrete visual units to animate (never parent section containers or navbars)
    const targetSelectors = [
      '.section-header',
      '.featured-header',
      '.shape-section-header',
      '.shape-cta-wrapper',
      '.appointment-content',
      '.appointment-image-wrap',
      '.product-card',
      '.shape-card-3d',
      '.lens-brand-card',
      '.offer-card',
      '.trust-item',
      '.brands-page-grid > a',
      '.reveal-item'
    ].join(', ');

    const revealElements = Array.from(document.querySelectorAll(targetSelectors)).filter(el => {
      // Exclude elements inside hero video, navigation or modals
      return !el.closest('#heroVideoSection, #heroMediaSection, #primaryHeader, #secondaryNav, .modal');
    });

    if (!revealElements.length) return;

    // Ensure all target elements have the .reveal-item class
    revealElements.forEach(el => {
      el.classList.add('reveal-item');
    });

    // Helper: Immediate static visibility (fallback / reduced-motion)
    const applyStaticVisible = () => {
      document.documentElement.classList.remove('js-reveal-active');
      revealElements.forEach(el => {
        el.classList.add('is-revealed');
        el.style.transitionDelay = '0ms';
      });
    };

    if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
      applyStaticVisible();
      return;
    }

    // Calculate row stagger delays for grid items (0ms, 45ms, 90ms, 135ms)
    revealElements.forEach(el => {
      const parentGrid = el.closest('.product-grid, .shape-cards-grid, .lens-brands-grid, .offers-grid, .trust-grid, .brands-page-grid');
      if (parentGrid) {
        const siblings = Array.from(parentGrid.children).filter(child => 
          child.classList.contains('reveal-item') || 
          child.classList.contains('product-card') || 
          child.classList.contains('shape-card-3d') || 
          child.tagName === 'A'
        );
        const index = siblings.indexOf(el);
        const colIndex = index >= 0 ? (index % 4) : 0;
        const stagger = `${colIndex * 45}ms`;
        el.dataset.staggerDelay = stagger;
      } else {
        el.dataset.staggerDelay = '0ms';
      }
    });

    // Step 1: Pre-reveal elements already visible in or above initial viewport fold
    // This eliminates any initial page load flicker.
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    revealElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportHeight - 20 && rect.bottom > 0) {
        el.classList.add('is-revealed');
      }
    });

    // Step 2: Activate progressive disclosure styles now that initial elements are protected
    document.documentElement.classList.add('js-reveal-active');

    // Step 3: IntersectionObserver for entering (reveal) and exiting (reverse-reveal)
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const el = entry.target;
        if (entry.isIntersecting) {
          // Entering viewport: apply subtle row stagger and reveal
          const delay = el.dataset.staggerDelay || '0ms';
          el.style.transitionDelay = delay;
          el.classList.add('is-revealed');
        } else {
          // Exiting viewport:
          // When scrolling up and element leaves through the bottom of the viewport,
          // smoothly reverse back to unrevealed state without delay.
          if (entry.boundingClientRect.top > 0) {
            el.style.transitionDelay = '0ms';
            el.classList.remove('is-revealed');
          }
        }
      });
    }, {
      threshold: 0.05,
      rootMargin: '0px 0px -25px 0px'
    });

    revealElements.forEach(el => observer.observe(el));

    // Step 4: Scroll-to-top safeguard: when returning to top of page (scrollY <= 15),
    // reset elements that are completely below the viewport so they re-reveal cleanly.
    let scrollDebounce;
    window.addEventListener('scroll', () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (scrollY <= 15) {
        clearTimeout(scrollDebounce);
        scrollDebounce = setTimeout(() => {
          const currentScroll = window.pageYOffset || document.documentElement.scrollTop || 0;
          if (currentScroll <= 15) {
            const vh = window.innerHeight || document.documentElement.clientHeight;
            revealElements.forEach(el => {
              const rect = el.getBoundingClientRect();
              if (rect.top >= vh) {
                el.style.transitionDelay = '0ms';
                el.classList.remove('is-revealed');
              }
            });
          }
        }, 60);
      }
    }, { passive: true });

    // Step 5: Accessibility change listener
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', () => {
        if (reducedMotionQuery.matches) {
          applyStaticVisible();
        } else {
          document.documentElement.classList.add('js-reveal-active');
        }
      });
    }
  };

  initScrollReveal();

  // Product Section Tab Switching
  const tabBtns = document.querySelectorAll('.product-tabs-nav .tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetFilter = btn.dataset.filter;
      const cards = document.querySelectorAll('.product-grid .product-card-wrapper');

      cards.forEach(card => {
        if (targetFilter === 'all' || card.dataset.category === targetFilter || card.dataset[targetFilter] === '1') {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Quick View Modal
  const quickViewModal = document.getElementById('quickViewModal');
  const quickViewClose = document.getElementById('quickViewClose');
  const quickViewContent = document.getElementById('quickViewContent');

  document.querySelectorAll('.btn-quick-view').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const productId = btn.dataset.productId;
      if (!productId) return;

      quickViewContent.innerHTML = '<div style="text-align:center; padding:3rem;"><p>Loading atelier frame specifications...</p></div>';
      quickViewModal.classList.add('active');

      fetch(`${window.RANGPARIA.baseUrl}actions/quickview.php?id=${productId}`)
        .then(res => res.text())
        .then(html => {
          quickViewContent.innerHTML = html;
        })
        .catch(err => {
          quickViewContent.innerHTML = '<p style="color:var(--color-danger); text-align:center;">Failed to load product details.</p>';
        });
    });
  });

  if (quickViewClose && quickViewModal) {
    quickViewClose.addEventListener('click', () => {
      quickViewModal.classList.remove('active');
    });

    quickViewModal.addEventListener('click', (e) => {
      if (e.target === quickViewModal) {
        quickViewModal.classList.remove('active');
      }
    });
  }

  // First eligible storefront visit: a small, non-blocking welcome card.
  const welcomeCard = document.getElementById('welcomeCard');
  if (welcomeCard) {
    const welcomeSessionKey = 'rangpariaWelcomeCardSeen';
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(welcomeSessionKey) === '1';
    } catch (error) {
      // If session storage is unavailable, the card remains functional for this page view.
    }

    const dismissWelcomeCard = () => {
      welcomeCard.classList.remove('is-visible');
      window.setTimeout(() => { welcomeCard.hidden = true; }, 180);
      try { sessionStorage.setItem(welcomeSessionKey, '1'); } catch (error) { /* unavailable */ }
    };

    if (!alreadySeen) {
      welcomeCard.hidden = false;
      window.requestAnimationFrame(() => welcomeCard.classList.add('is-visible'));
      // Mark on first display so it is not repeated on navigation within this browser session.
      try { sessionStorage.setItem(welcomeSessionKey, '1'); } catch (error) { /* unavailable */ }
    }

    document.getElementById('welcomeCardClose')?.addEventListener('click', dismissWelcomeCard);
    document.getElementById('welcomeCardDismiss')?.addEventListener('click', dismissWelcomeCard);
  }


});
