/**
 * Converts stored image paths (e.g. "assets/images/..." or "uploads/banners/..." or remote URLs)
 * into a fully valid URL path for the Vite frontend.
 */
export function getAssetUrl(path: string | null | undefined): string {
  if (!path) {
    return '/assets/images/placeholders/frame_placeholder.svg';
  }
  
  const trimmed = path.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  
  return '/' + trimmed;
}

export function formatPrice(amount: number | null | undefined): string {
  if (amount == null) return '₹0';
  return '₹' + Number(amount).toLocaleString('en-IN', {
    maximumFractionDigits: 0
  });
}

export function calculateDiscount(price: number, discountPrice: number | null | undefined): number {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}
