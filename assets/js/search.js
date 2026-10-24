/**
 * Rangparia Vision - Live Search Autocomplete
 * Real database-backed suggestions for Products, Brands, Categories, and SKUs.
 */

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('globalSearchInput');
  const dropdown = document.getElementById('searchResultsDropdown');
  if (!searchInput || !dropdown) return;

  let debounceTimer = null;

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();

    clearTimeout(debounceTimer);
    if (query.length < 2) {
      dropdown.innerHTML = '';
      dropdown.classList.remove('active');
      return;
    }

    debounceTimer = setTimeout(() => {
      fetch(`${window.RANGPARIA.baseUrl}actions/search.php?q=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.results && data.results.length > 0) {
            let html = '';
            data.results.forEach(item => {
              html += `
                <a href="${item.url}" class="search-suggestion-item">
                  <img src="${item.image}" alt="${item.name}" class="search-item-thumb">
                  <div class="search-item-meta">
                    <h4>${item.name}</h4>
                    <p>${item.brand} • ${item.price}</p>
                  </div>
                </a>
              `;
            });
            html += `
              <div style="padding: 0.75rem 1rem; text-align: center; background: var(--color-ivory);">
                <a href="${window.RANGPARIA.baseUrl}search.php?q=${encodeURIComponent(query)}" style="font-size:0.8rem; font-weight:600; color:var(--color-burgundy);">
                  View all results for "${query}" &rarr;
                </a>
              </div>
            `;
            dropdown.innerHTML = html;
            dropdown.classList.add('active');
          } else {
            dropdown.innerHTML = `
              <div style="padding: 1rem; text-align: center; color: var(--color-charcoal-light); font-size: 0.85rem;">
                No matching frames or lenses found for "${query}"
              </div>
            `;
            dropdown.classList.add('active');
          }
        })
        .catch(err => {
          dropdown.classList.remove('active');
        });
    }, 280);
  });

  // Hide dropdown on outside click
  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.remove('active');
    }
  });

  // Re-open on focus if query present
  searchInput.addEventListener('focus', () => {
    if (searchInput.value.trim().length >= 2 && dropdown.children.length > 0) {
      dropdown.classList.add('active');
    }
  });
});
