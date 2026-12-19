/**
 * Rangparia Vision — Product Detail Page Interactive Module
 * Gallery Zoom, Lightbox, Quantity Stepper, Pincode Checker, and Mobile Bar
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const mainViewport = document.getElementById('pdpMainViewport');
  const mainImg = document.getElementById('pdpMainImg');
  const thumbItems = Array.from(document.querySelectorAll('.pdp-thumb-item'));
  const expandBtn = document.getElementById('pdpExpandBtn');
  
  // Lightbox elements
  const lightbox = document.getElementById('pdpLightbox');
  const lightboxImg = document.getElementById('pdpLightboxImg');
  const lightboxClose = document.getElementById('pdpLightboxClose');
  const lightboxPrev = document.getElementById('pdpLightboxPrev');
  const lightboxNext = document.getElementById('pdpLightboxNext');
  const lightboxCaption = document.getElementById('pdpLightboxCaption');
  
  // Quantity elements
  const qtyInput = document.getElementById('productQuantity');
  const qtyMinus = document.getElementById('qtyMinusBtn');
  const qtyPlus = document.getElementById('qtyPlusBtn');
  const maxStock = qtyInput ? parseInt(qtyInput.getAttribute('max') || '1', 10) : 1;

  // Pincode elements
  const pincodeInput = document.getElementById('pdpPincodeInput');
  const pincodeBtn = document.getElementById('pdpPincodeBtn');
  const pincodeResult = document.getElementById('pdpPincodeResult');

  // Mobile Sticky Bar
  const mobileBar = document.getElementById('pdpMobileBar');
  const buyBox = document.getElementById('pdpBuyBox');

  // All gallery images data
  let currentImageIndex = 0;
  const galleryImages = thumbItems.map(item => ({
    src: item.dataset.fullSrc || item.querySelector('img')?.src || '',
    alt: item.dataset.altText || item.querySelector('img')?.alt || 'Eyewear View'
  }));

  // Fallback if only main image exists without thumbs
  if (galleryImages.length === 0 && mainImg) {
    galleryImages.push({
      src: mainImg.src,
      alt: mainImg.alt || 'Eyewear View'
    });
  }

  // ------------------------------------------------------------
  // 1. THUMBNAIL GALLERY SWITCHER
  // ------------------------------------------------------------
  function switchImage(index) {
    if (!galleryImages[index] || !mainImg) return;
    currentImageIndex = index;

    // Smooth transition
    mainImg.style.opacity = '0.4';
    mainImg.src = galleryImages[index].src;
    mainImg.alt = galleryImages[index].alt;

    setTimeout(() => {
      mainImg.style.opacity = '1';
    }, 120);

    thumbItems.forEach((btn, idx) => {
      const isActive = idx === index;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
  }

  thumbItems.forEach((thumb, idx) => {
    // Click switch
    thumb.addEventListener('click', (e) => {
      e.preventDefault();
      switchImage(idx);
    });

    // Hover switch for seamless desktop browsing
    thumb.addEventListener('mouseenter', () => {
      if (window.innerWidth > 860) {
        switchImage(idx);
      }
    });

    // Keyboard accessibility
    thumb.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        switchImage(idx);
      }
    });
  });

  // ------------------------------------------------------------
  // 2. DESKTOP HOVER ZOOM (High-Precision Pan Zoom)
  // ------------------------------------------------------------
  if (mainViewport && mainImg) {
    mainViewport.addEventListener('mouseenter', () => {
      if (window.innerWidth > 860) {
        mainViewport.classList.add('is-zooming');
      }
    });

    mainViewport.addEventListener('mousemove', (e) => {
      if (window.innerWidth <= 860) return;
      const rect = mainViewport.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      mainImg.style.transformOrigin = `${x}% ${y}%`;
    });

    mainViewport.addEventListener('mouseleave', () => {
      mainViewport.classList.remove('is-zooming');
      mainImg.style.transformOrigin = 'center center';
    });
  }

  // ------------------------------------------------------------
  // 3. LIGHTBOX MODAL (Click-to-Enlarge & Fullscreen View)
  // ------------------------------------------------------------
  function openLightbox(index) {
    if (!lightbox || !galleryImages.length) return;
    currentImageIndex = index;
    updateLightbox();
    lightbox.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function updateLightbox() {
    if (!galleryImages[currentImageIndex]) return;
    const item = galleryImages[currentImageIndex];
    if (lightboxImg) {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = `${item.alt} (${currentImageIndex + 1} of ${galleryImages.length})`;
    }
  }

  function nextLightbox() {
    currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
    updateLightbox();
  }

  function prevLightbox() {
    currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
    updateLightbox();
  }

  if (expandBtn) {
    expandBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openLightbox(currentImageIndex);
    });
  }

  if (mainViewport) {
    mainViewport.addEventListener('click', () => {
      // Open lightbox on mobile tap or desktop click
      openLightbox(currentImageIndex);
    });
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxNext) lightboxNext.addEventListener('click', nextLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', prevLightbox);

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('pdp-lightbox-inner')) {
        closeLightbox();
      }
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
      if (e.key === 'ArrowLeft') prevLightbox();
    });
  }

  // ------------------------------------------------------------
  // 4. QUANTITY STEPPER (Server-Validated Bounds)
  // ------------------------------------------------------------
  function updateQty(newVal) {
    if (!qtyInput) return;
    const clamped = Math.max(1, Math.min(newVal, maxStock));
    qtyInput.value = clamped;

    if (qtyMinus) qtyMinus.disabled = (clamped <= 1);
    if (qtyPlus) qtyPlus.disabled = (clamped >= maxStock);
  }

  if (qtyMinus) {
    qtyMinus.addEventListener('click', () => {
      const current = parseInt(qtyInput.value, 10) || 1;
      updateQty(current - 1);
    });
  }

  if (qtyPlus) {
    qtyPlus.addEventListener('click', () => {
      const current = parseInt(qtyInput.value, 10) || 1;
      updateQty(current + 1);
    });
  }

  if (qtyInput) {
    qtyInput.addEventListener('change', () => {
      const current = parseInt(qtyInput.value, 10) || 1;
      updateQty(current);
    });
  }

  // ------------------------------------------------------------
  // 5. PINCODE & DELIVERY ESTIMATOR
  // ------------------------------------------------------------
  function calculateDeliveryDate(daysToAdd) {
    const d = new Date();
    d.setDate(d.getDate() + daysToAdd);
    // If Sunday, add another day
    if (d.getDay() === 0) {
      d.setDate(d.getDate() + 1);
    }
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return d.toLocaleDateString('en-IN', options);
  }

  function checkPincode(code) {
    if (!pincodeResult) return;
    const trimmed = (code || '').trim();
    const pinRegex = /^[1-9][0-9]{5}$/;

    if (!pinRegex.test(trimmed)) {
      pincodeResult.className = 'pdp-pincode-result is-invalid';
      pincodeResult.innerHTML = '<strong>Invalid PIN code.</strong> Please enter a valid 6-digit Indian postal code.';
      return;
    }

    // Save to localStorage for convenience
    try {
      localStorage.setItem('rangparia_saved_pincode', trimmed);
    } catch (e) {}

    const isGujarat = trimmed.startsWith('38') || trimmed.startsWith('39');
    if (isGujarat) {
      const dateStr = calculateDeliveryDate(2);
      pincodeResult.className = 'pdp-pincode-result is-valid';
      pincodeResult.innerHTML = `
        <strong>Express Delivery to ${trimmed} by ${dateStr}</strong><br>
        Direct dispatch from Bilimora Atelier • Free fitting assistance available in-store.
      `;
    } else {
      const dateStr = calculateDeliveryDate(4);
      pincodeResult.className = 'pdp-pincode-result is-valid';
      pincodeResult.innerHTML = `
        <strong>Standard Insured Delivery to ${trimmed} by ${dateStr}</strong><br>
        Dispatched via express courier • 7-day hassle-free return guarantee.
      `;
    }
  }

  if (pincodeBtn && pincodeInput) {
    pincodeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      checkPincode(pincodeInput.value);
    });

    pincodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        checkPincode(pincodeInput.value);
      }
    });

    // Auto-fill saved pincode if available
    try {
      const savedPin = localStorage.getItem('rangparia_saved_pincode');
      if (savedPin && !pincodeInput.value) {
        pincodeInput.value = savedPin;
        checkPincode(savedPin);
      }
    } catch (e) {}
  }

  // ------------------------------------------------------------
  // 6. MOBILE STICKY BOTTOM BAR (Appears on Scroll)
  // ------------------------------------------------------------
  if (mobileBar && buyBox) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        // When buy box is NOT intersecting (scrolled out of view) and screen is mobile
        if (!entry.isIntersecting && window.innerWidth <= 860) {
          mobileBar.classList.add('is-visible');
        } else {
          mobileBar.classList.remove('is-visible');
        }
      });
    }, {
      root: null,
      threshold: 0.1
    });

    observer.observe(buyBox);
  }

  // ------------------------------------------------------------
  // 7. SYNC BUY NOW BUTTON QUANTITY
  // ------------------------------------------------------------
  // Ensure "Buy Now" sends the live selected quantity
  const buyNowBtns = document.querySelectorAll('.btn-buy-now');
  buyNowBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Handled in cart.js with live productQuantity
    });
  });
});
