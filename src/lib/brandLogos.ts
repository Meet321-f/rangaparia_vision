/**
 * Brand Logo Mapping and Definitions for Rangparia Vision
 * Resolves authentic brand SVGs from /assets/images/brands/
 */

export const BRAND_SVG_MAP: Record<string, string> = {
  'armani-exchange': '/assets/images/brands/armani-exchange.svg',
  'calvin-klein': '/assets/images/brands/calvin-klein.svg',
  'carrera': '/assets/images/brands/carrera.svg',
  'david-jones': '/assets/images/brands/david-jones.svg',
  'emporio-armani': '/assets/images/brands/emporio-armani.svg',
  'esprit': '/assets/images/brands/esprit.svg',
  'essilor': '/assets/images/brands/essilor.svg',
  'fastrack': '/assets/images/brands/fastrack.svg',
  'henry-jullien': '/assets/images/brands/henry-jullien.svg',
  'hoya': '/assets/images/brands/hoya.svg',
  'k-and-d': '/assets/images/brands/k-and-d.svg',
  'kynams': '/assets/images/brands/kynams.svg',
  'laurel-dale': '/assets/images/brands/laurel-dale.svg',
  'nova': '/assets/images/brands/nova.svg',
  'opium': '/assets/images/brands/opium.svg',
  'page-4': '/assets/images/brands/page-4.svg',
  'puma': '/assets/images/brands/puma.svg',
  'ray-ban': '/assets/images/brands/ray-ban.svg',
  'rodenstock': '/assets/images/brands/rodenstock.svg',
  'royal-enfield': '/assets/images/brands/royal-enfield.svg',
  'stepper': '/assets/images/brands/stepper.svg',
  'the-lens-theory': '/assets/images/brands/the-lens-theory.svg',
  'titan': '/assets/images/brands/titan.svg',
  'vogue': '/assets/images/brands/vogue.svg',
  'zeiss': '/assets/images/brands/zeiss.svg',
};

export interface BrandItem {
  id: number;
  name: string;
  slug: string;
  logo?: string | null;
  is_lens_brand?: boolean;
  description?: string | null;
}

/**
 * Returns the verified logo path for a brand.
 * 1. Checks if custom logo is already a valid image/svg URL (non-placeholder).
 * 2. Matches against known SVG assets in /assets/images/brands/${slug}.svg.
 * 3. Returns null if no authentic asset exists (to trigger clean typography display).
 */
export function getBrandLogoUrl(brand: { slug?: string; logo?: string | null; name?: string }): string | null {
  if (brand.logo) {
    const trimmed = brand.logo.trim();
    if (trimmed && !trimmed.includes('placeholder') && !trimmed.includes('frame_placeholder')) {
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
        return trimmed;
      }
      return '/' + trimmed;
    }
  }

  const slug = (brand.slug || '').toLowerCase().trim();
  if (slug && BRAND_SVG_MAP[slug]) {
    return BRAND_SVG_MAP[slug];
  }

  // Also check name normalized as slug
  const normalizedName = (brand.name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (normalizedName && BRAND_SVG_MAP[normalizedName]) {
    return BRAND_SVG_MAP[normalizedName];
  }

  return null;
}

// 1. Premium Eyewear Brands
export const ROW_1_PREMIUM_EYEWEAR: BrandItem[] = [
  { id: 1, name: 'Ray-Ban', slug: 'ray-ban', is_lens_brand: false },
  { id: 7, name: 'Armani Exchange', slug: 'armani-exchange', is_lens_brand: false },
  { id: 8, name: 'Emporio Armani', slug: 'emporio-armani', is_lens_brand: false },
  { id: 4, name: 'Stepper', slug: 'stepper', is_lens_brand: false },
  { id: 11, name: 'Henry Jullien', slug: 'henry-jullien', is_lens_brand: false },
  { id: 5, name: 'Puma', slug: 'puma', is_lens_brand: false },
  { id: 10, name: 'Opium', slug: 'opium', is_lens_brand: false },
  { id: 12, name: 'David Jones', slug: 'david-jones', is_lens_brand: false },
];

// 2. Quality Lens Brands
export const ROW_2_QUALITY_LENS: BrandItem[] = [
  { id: 13, name: 'ZEISS', slug: 'zeiss', is_lens_brand: true },
  { id: 14, name: 'HOYA', slug: 'hoya', is_lens_brand: true },
  { id: 15, name: 'Essilor', slug: 'essilor', is_lens_brand: true },
  { id: 16, name: 'The Lens Theory', slug: 'the-lens-theory', is_lens_brand: true },
  { id: 17, name: 'NOVA', slug: 'nova', is_lens_brand: true },
  { id: 18, name: 'Rodenstock', slug: 'rodenstock', is_lens_brand: true },
];

// 3. Explore More Brands
export const ROW_3_EXPLORE_MORE: BrandItem[] = [
  { id: 2, name: 'Vogue', slug: 'vogue', is_lens_brand: false },
  { id: 9, name: 'Carrera', slug: 'carrera', is_lens_brand: false },
  { id: 19, name: 'Calvin Klein', slug: 'calvin-klein', is_lens_brand: false },
  { id: 3, name: 'Royal Enfield', slug: 'royal-enfield', is_lens_brand: false },
  { id: 20, name: 'Fastrack', slug: 'fastrack', is_lens_brand: false },
  { id: 21, name: 'Titan', slug: 'titan', is_lens_brand: false },
  { id: 6, name: 'Esprit', slug: 'esprit', is_lens_brand: false },
  { id: 22, name: 'K&D', slug: 'k-and-d', is_lens_brand: false },
  { id: 23, name: 'Laurel Dale', slug: 'laurel-dale', is_lens_brand: false },
  { id: 24, name: 'Page 4', slug: 'page-4', is_lens_brand: false },
  { id: 25, name: 'Kynams', slug: 'kynams', is_lens_brand: false },
];
