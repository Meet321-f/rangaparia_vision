/**
 * Rangparia Vision - Cart & Wishlist AJAX Manager
 */

document.addEventListener('DOMContentLoaded', () => {
  const cartCounter = document.getElementById('cartCounter');
  const wishlistCounter = document.getElementById('wishlistCounter');

  // Add to Bag Buttons (Product cards & detail pages)
  document.body.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.btn-add-cart');
    if (!addBtn) return;

    e.preventDefault();
    const productId = addBtn.dataset.productId;
    const qtyInput = document.getElementById('productQuantity');
    const quantity = qtyInput ? parseInt(qtyInput.value, 10) : 1;

    addBtn.disabled = true;
    const originalText = addBtn.innerHTML;
    addBtn.classList.remove('is-added');
    addBtn.innerHTML = '<span>Adding...</span>';

    const formData = new FormData();
    formData.append('product_id', productId);
    formData.append('quantity', quantity);
    formData.append('csrf_token', window.RANGPARIA.csrfToken);

    fetch(`${window.RANGPARIA.baseUrl}actions/cart-add.php`, {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        addBtn.disabled = false;
        addBtn.innerHTML = originalText;

        if (data.success) {
          if (cartCounter) cartCounter.textContent = data.cartCount;
          addBtn.classList.add('is-added');
          addBtn.innerHTML = '<span>Added to Cart</span>';
          window.setTimeout(() => {
            addBtn.classList.remove('is-added');
            addBtn.innerHTML = originalText;
          }, 1300);
          window.showToast(data.message || 'Frame added to your bag', 'success');
        } else {
          window.showToast(data.error || 'Could not add to bag', 'danger');
        }
      })
      .catch(err => {
        addBtn.disabled = false;
        addBtn.innerHTML = originalText;
        window.showToast('Network error while updating bag', 'danger');
      });
  });

  // Wishlist Toggle Buttons
  document.body.addEventListener('click', (e) => {
    const wishBtn = e.target.closest('.btn-wishlist-toggle');
    if (!wishBtn) return;

    e.preventDefault();
    const productId = wishBtn.dataset.productId;

    const formData = new FormData();
    formData.append('product_id', productId);
    formData.append('csrf_token', window.RANGPARIA.csrfToken);

    fetch(`${window.RANGPARIA.baseUrl}actions/wishlist-toggle.php`, {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          if (wishlistCounter) wishlistCounter.textContent = data.wishlistCount;
          if (data.added) {
            wishBtn.classList.add('active');
            wishBtn.setAttribute('aria-pressed', 'true');
            wishBtn.querySelector('svg')?.setAttribute('fill', 'var(--color-danger)');
            window.showToast('Saved to your wishlist', 'success');
          } else {
            wishBtn.classList.remove('active');
            wishBtn.setAttribute('aria-pressed', 'false');
            wishBtn.querySelector('svg')?.setAttribute('fill', 'none');
            window.showToast('Removed from wishlist', 'info');
          }
        } else {
          window.showToast(data.error || 'Wishlist update failed', 'warning');
        }
      })
      .catch(err => {
        window.showToast('Error updating wishlist', 'danger');
      });
  });

  // Buy Now Buttons
  document.body.addEventListener('click', (e) => {
    const buyBtn = e.target.closest('.btn-buy-now');
    if (!buyBtn) return;

    e.preventDefault();
    const productId = buyBtn.dataset.productId;
    buyBtn.disabled = true;
    const originalText = buyBtn.innerHTML;
    buyBtn.innerHTML = '<span>Processing...</span>';

    const qtyInput = document.getElementById('productQuantity');
    const quantity = qtyInput ? Math.max(1, parseInt(qtyInput.value, 10) || 1) : 1;

    const formData = new FormData();
    formData.append('product_id', productId);
    formData.append('quantity', quantity);
    formData.append('csrf_token', window.RANGPARIA.csrfToken);

    fetch(`${window.RANGPARIA.baseUrl}actions/cart-add.php`, {
      method: 'POST',
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          window.location.href = `${window.RANGPARIA.baseUrl}checkout.php`;
        } else {
          buyBtn.disabled = false;
          buyBtn.innerHTML = originalText;
          window.showToast(data.error || 'Could not proceed to checkout', 'danger');
        }
      })
      .catch(err => {
        buyBtn.disabled = false;
        buyBtn.innerHTML = originalText;
        window.showToast('Network error, please try again', 'danger');
      });
  });

  // Thumbnail Gallery Click/Hover Swapper on Product Cards
  document.body.addEventListener('click', (e) => {
    const thumbBtn = e.target.closest('.thumb-btn');
    if (!thumbBtn) return;

    const card = thumbBtn.closest('.product-card');
    if (!card) return;

    const mainImg = card.querySelector('.product-main-view-img');
    const newSrc = thumbBtn.dataset.imgSrc;

    if (mainImg && newSrc) {
      mainImg.style.opacity = '0.5';
      mainImg.src = newSrc;
      window.setTimeout(() => {
        mainImg.style.opacity = '1';
      }, 120);
    }

    card.querySelectorAll('.thumb-btn').forEach(btn => btn.classList.remove('active'));
    thumbBtn.classList.add('active');
  });

  // Color Swatch Selector on Product Cards
  document.body.addEventListener('click', (e) => {
    const swatch = e.target.closest('.swatch-circle');
    if (!swatch) return;

    const card = swatch.closest('.product-card');
    if (!card) return;

    const colorName = swatch.dataset.colorName;
    const nameLabel = card.querySelector('.active-color-name');
    if (nameLabel && colorName) {
      nameLabel.textContent = colorName;
    }

    card.querySelectorAll('.swatch-circle').forEach(s => s.classList.remove('active'));
    swatch.classList.add('active');
  });
});

