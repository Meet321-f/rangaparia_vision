import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Product, Brand } from '../types/database';
import { ProductCard } from '../components/product/ProductCard';
import { formatPrice } from '../lib/utils';
import {
  Filter,
  X,
  SlidersHorizontal,
  Search,
  Check,
  RefreshCw,
  AlertCircle,
  Sparkles,
  LayoutGrid,
  Columns2,
  Calendar,
  ArrowUpRight,
  Glasses,
  Sun,
  Eye,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';

const SHAPE_OPTIONS = [
  { id: 'Rectangular', label: 'Rectangular', filter: 'Rectang', image: '/assets/images/shep/Rectangular.jpg' },
  { id: 'Square', label: 'Square', filter: 'Square', image: '/assets/images/shep/Square.jpg' },
  { id: 'Round', label: 'Round', filter: 'Round', image: '/assets/images/shep/Round.jpg' },
  { id: 'Oval', label: 'Oval', filter: 'Oval', image: '/assets/images/shep/Oval.jpg' },
  { id: 'Cat-Eye', label: 'Cat-Eye', filter: 'Cat', image: '/assets/images/shep/cat-eye.jpg' },
  { id: 'Aviator', label: 'Aviator', filter: 'Aviator', image: '/assets/images/shep/Aviator.jpg' },
  { id: 'Browline', label: 'Browline', filter: 'Browline', image: '/assets/images/shep/browline-clubmaster.jpg' },
  { id: 'Geometric', label: 'Geometric', filter: 'Geometric', image: '/assets/images/shep/geometric-hexagonal.jpg' },
];

const COLLECTION_TABS = [
  { id: 'all', label: 'All Collections', subtitle: 'Complete Archive' },
  { id: 'Eyeglasses', label: 'Optical Frames', subtitle: 'Prescription Ready' },
  { id: 'Sunglasses', label: 'Sunwear', subtitle: 'UV400 Polarized' },
  { id: 'Contact Lenses', label: 'Contact Lenses', subtitle: 'Hydrogel Comfort' },
  { id: 'Accessories', label: 'Care & Cases', subtitle: 'Atelier Essentials' },
];

const PRICE_PRESETS = [
  { label: 'Under ₹2,500', max: 2500 },
  { label: 'Under ₹5,000', max: 5000 },
  { label: 'Under ₹10,000', max: 10000 },
  { label: 'All Prices', max: 35000 },
];

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Mobile filter drawer & grid density state
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [gridColumns, setGridColumns] = useState<2 | 3>(3);
  const [brandSearch, setBrandSearch] = useState('');

  // URL Query Parameters
  const initialType = searchParams.get('type') || 'all';
  const initialGender = searchParams.get('gender') || 'all';
  const initialBrand = searchParams.get('brand') || 'all';
  const initialShape = searchParams.get('shape') || 'all';
  const searchQuery = searchParams.get('q') || '';

  // Local filter states
  const [selectedType, setSelectedType] = useState<string>(initialType);
  const [selectedGender, setSelectedGender] = useState<string>(initialGender);
  const [selectedBrand, setSelectedBrand] = useState<string>(initialBrand);
  const [selectedShape, setSelectedShape] = useState<string>(initialShape);
  const [priceMax, setPriceMax] = useState<number>(35000);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [searchTerm, setSearchTerm] = useState<string>(searchQuery);

  useEffect(() => {
    setSelectedType(searchParams.get('type') || 'all');
    setSelectedGender(searchParams.get('gender') || 'all');
    setSelectedBrand(searchParams.get('brand') || 'all');
    setSelectedShape(searchParams.get('shape') || 'all');
    setSearchTerm(searchParams.get('q') || '');
  }, [searchParams]);

  const fetchShopData = async () => {
    setLoading(true);
    setError(null);

    if (!isSupabaseConfigured) {
      setError('Supabase connection requires VITE_SUPABASE_ANON_KEY in .env.');
      setLoading(false);
      return;
    }

    try {
      const [prodRes, brandRes] = await Promise.all([
        supabase
          .from('products')
          .select(`
            *,
            brand:brands (*),
            category:categories (*),
            product_images (*)
          `)
          .eq('is_active', true),
        supabase
          .from('brands')
          .select('*')
          .eq('is_active', true)
          .order('name'),
      ]);

      if (prodRes.error) throw prodRes.error;
      if (brandRes.error) throw brandRes.error;

      if (prodRes.data) setProducts(prodRes.data);
      if (brandRes.data) setBrands(brandRes.data);
    } catch (err: any) {
      console.error('Failed to load shop items:', err);
      setError(err.message || 'Error connecting to database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShopData();
  }, []);

  // Normalize shape matching so "Cat Eye" and "Cat-Eye" or "Rectangle" and "Rectangular" both match
  const matchesShapeFilter = (productShape: string | null | undefined, filterShape: string) => {
    if (filterShape === 'all') return true;
    if (!productShape) return false;
    const normProd = productShape.toLowerCase().replace(/[-_\s]+/g, '');
    const normFilter = filterShape.toLowerCase().replace(/[-_\s]+/g, '');
    if (normFilter.startsWith('rectang')) return normProd.includes('rectang');
    return normProd.includes(normFilter) || normFilter.includes(normProd);
  };

  // Normalize type matching
  const matchesTypeFilter = (productType: string | null | undefined, filterType: string) => {
    if (filterType === 'all') return true;
    if (!productType) return false;
    if (filterType.toLowerCase().includes('lens') && productType.toLowerCase().includes('lens')) {
      return true;
    }
    return productType.toLowerCase() === filterType.toLowerCase();
  };

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (searchTerm.trim()) {
          const term = searchTerm.toLowerCase();
          const matchesName = p.name.toLowerCase().includes(term);
          const matchesSku = p.sku.toLowerCase().includes(term);
          const matchesBrand = p.brand?.name.toLowerCase().includes(term);
          const matchesShape = p.frame_shape?.toLowerCase().includes(term);
          const matchesMaterial = p.frame_material?.toLowerCase().includes(term);
          if (!matchesName && !matchesSku && !matchesBrand && !matchesShape && !matchesMaterial) {
            return false;
          }
        }

        if (!matchesTypeFilter(p.product_type, selectedType)) {
          return false;
        }

        if (selectedGender !== 'all' && p.gender !== selectedGender && p.gender !== 'Unisex') {
          return false;
        }

        if (selectedBrand !== 'all') {
          const brandSlug = p.brand?.slug?.toLowerCase();
          const targetBrand = selectedBrand.toLowerCase();
          if (brandSlug !== targetBrand && String(p.brand_id) !== selectedBrand) {
            return false;
          }
        }

        if (!matchesShapeFilter(p.frame_shape, selectedShape)) {
          return false;
        }

        const effectivePrice = p.discount_price ?? p.price;
        if (effectivePrice > priceMax) return false;

        return true;
      })
      .sort((a, b) => {
        const priceA = a.discount_price ?? a.price;
        const priceB = b.discount_price ?? b.price;
        if (sortBy === 'price-low') return priceA - priceB;
        if (sortBy === 'price-high') return priceB - priceA;
        if (sortBy === 'newest') return (b.is_new_arrival ? 1 : 0) - (a.is_new_arrival ? 1 : 0);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
      });
  }, [products, searchTerm, selectedType, selectedGender, selectedBrand, selectedShape, priceMax, sortBy]);

  // Count per collection type
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    COLLECTION_TABS.forEach((t) => {
      if (t.id !== 'all') {
        counts[t.id] = products.filter((p) => matchesTypeFilter(p.product_type, t.id)).length;
      }
    });
    return counts;
  }, [products]);

  const activeBrandObj = useMemo(() => {
    if (selectedBrand === 'all') return null;
    return brands.find(
      (b) => b.slug?.toLowerCase() === selectedBrand.toLowerCase() || String(b.id) === selectedBrand
    );
  }, [brands, selectedBrand]);

  const filteredBrandsList = useMemo(() => {
    if (!brandSearch.trim()) return brands;
    const q = brandSearch.toLowerCase();
    return brands.filter((b) => b.name.toLowerCase().includes(q));
  }, [brands, brandSearch]);

  const hasActiveFilters =
    selectedType !== 'all' ||
    selectedGender !== 'all' ||
    selectedBrand !== 'all' ||
    selectedShape !== 'all' ||
    priceMax < 35000 ||
    searchTerm.trim() !== '';

  const clearAllFilters = () => {
    setSelectedType('all');
    setSelectedGender('all');
    setSelectedBrand('all');
    setSelectedShape('all');
    setPriceMax(35000);
    setSearchTerm('');
    setSearchParams({});
  };

  // Dynamic editorial title based on active filter
  const heroHeading = useMemo(() => {
    if (activeBrandObj) return `${activeBrandObj.name} Atelier`;
    if (selectedShape !== 'all') return `${selectedShape} Silhouettes`;
    if (selectedType !== 'all') return `Curated ${selectedType}`;
    if (selectedGender !== 'all') return `${selectedGender}'s Optical Couture`;
    return 'The Eyewear Archive';
  }, [activeBrandObj, selectedShape, selectedType, selectedGender]);

  return (
    <div className="bg-ivory min-h-screen pb-20">
      {/* ============================================================
          1. LUXURY EDITORIAL HERO BANNER
          ============================================================ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-burgundy-deep via-burgundy to-burgundy-dark text-ivory pt-10 pb-12 sm:pt-14 sm:pb-16 border-b border-champagne/30">
        {/* Architectural Decorative Rings & Glows */}
        <div
          className="absolute -top-28 -right-24 w-96 h-96 rounded-full border border-champagne/15 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-12 right-16 w-64 h-64 rounded-full border border-champagne/10 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -left-20 w-80 h-80 rounded-full bg-champagne/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8" data-scroll-reveal="up">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-champagne/35 backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-champagne" />
                <span className="text-[11px] uppercase tracking-[0.22em] text-champagne-light font-bold">
                  Rangparia Vision • Certified Dispensary
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-[1.08]">
                {heroHeading}
              </h1>

              <p className="text-xs sm:text-sm text-ivory/80 leading-relaxed max-w-xl">
                {activeBrandObj?.description ||
                  'Handpicked luxury frames, architectural titanium silhouettes, and precision ZEISS & Essilor sunwear curated at our Bilimora atelier.'}
              </p>
            </div>

            {/* Right Stats / Atelier Guarantee Badges */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-center">
                <span className="block font-serif text-xl sm:text-2xl font-bold text-champagne-light">
                  {filteredProducts.length}
                </span>
                <span className="text-[10px] uppercase tracking-widest text-ivory/70">
                  Curated Styles
                </span>
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-center">
                <span className="block font-serif text-xl sm:text-2xl font-bold text-champagne-light">
                  100%
                </span>
                <span className="text-[10px] uppercase tracking-widest text-ivory/70">
                  Authentic Rx
                </span>
              </div>
              <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-center">
                <span className="block font-serif text-xl sm:text-2xl font-bold text-champagne-light">
                  ZEISS
                </span>
                <span className="text-[10px] uppercase tracking-widest text-ivory/70">
                  Partner Clinic
                </span>
              </div>
            </div>
          </div>

          {/* Collection Quick-Switch Ribbon inside Hero */}
          <div
            className="mt-8 pt-6 border-t border-white/10 flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none"
            data-scroll-reveal="fade"
          >
            {COLLECTION_TABS.map((tab) => {
              const isActive =
                selectedType.toLowerCase() === tab.id.toLowerCase() ||
                (tab.id === 'all' && selectedType === 'all');
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedType(tab.id)}
                  className={`group flex items-center gap-2.5 px-4 py-2.5 rounded-full text-xs transition-all shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-champagne text-burgundy-deep font-bold border-champagne shadow-gold-glow'
                      : 'bg-white/5 hover:bg-white/12 text-ivory/90 border-white/15'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      isActive
                        ? 'bg-burgundy-deep/15 text-burgundy-deep'
                        : 'bg-white/10 text-champagne-light'
                    }`}
                  >
                    {typeCounts[tab.id] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          2. VISUAL SILHOUETTE (FRAME SHAPE) SELECTOR RIBBON
          ============================================================ */}
      <section className="border-b border-ivory-border bg-[#FAF6F0]/90 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-3" data-scroll-reveal="fade">
            <span className="text-[11px] uppercase tracking-[0.2em] font-bold text-burgundy flex items-center gap-2">
              <Glasses className="w-3.5 h-3.5 text-champagne-dark" />
              Browse By Silhouette
            </span>
            {selectedShape !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedShape('all')}
                className="text-[11px] font-semibold text-burgundy hover:underline flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" /> Clear Silhouette
              </button>
            )}
          </div>

          <div
            className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none"
            data-scroll-reveal="up"
          >
            <button
              type="button"
              onClick={() => setSelectedShape('all')}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                selectedShape === 'all'
                  ? 'bg-burgundy text-white border-burgundy shadow-luxury-sm'
                  : 'bg-white text-charcoal border-ivory-border hover:border-champagne'
              }`}
            >
              <span>All Shapes</span>
            </button>

            {SHAPE_OPTIONS.map((shape) => {
              const isSelected = matchesShapeFilter(shape.id, selectedShape) && selectedShape !== 'all';
              return (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => setSelectedShape(isSelected ? 'all' : shape.id)}
                  className={`group flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-2xl border text-xs transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-burgundy text-white border-burgundy shadow-luxury'
                      : 'bg-white text-charcoal border-ivory-border hover:border-champagne hover:-translate-y-0.5'
                  }`}
                >
                  <div className="w-9 h-7 rounded-xl overflow-hidden bg-ivory-light border border-ivory-border/60 shrink-0 flex items-center justify-center">
                    <img
                      src={shape.image}
                      alt={shape.label}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <span className="font-semibold whitespace-nowrap">{shape.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          3. MAIN SHOP CONTAINER: SIDEBAR + REFINED TOOLBAR + GRID
          ============================================================ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Database notice when Supabase Anon Key is missing */}
        {!isSupabaseConfigured && (
          <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              Configure <code>VITE_SUPABASE_ANON_KEY</code> in <code>.env</code> to stream live catalog products directly from your Supabase database.
            </span>
            <button
              onClick={() => fetchShopData()}
              className="px-3 py-1 bg-amber-200 rounded font-semibold text-xs flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ============================================================
              LEFT SIDEBAR: SCULPTED ATELIER FILTER CONSOLE (Desktop)
              ============================================================ */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 space-y-6">
            <div
              className="bg-[#FFFDF9] rounded-3xl p-6 border border-ivory-border shadow-luxury space-y-6"
              data-scroll-reveal="left"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-ivory-border">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-burgundy/10 text-burgundy flex items-center justify-center">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-serif text-lg font-bold text-burgundy block leading-none">
                      Refine Atelier
                    </span>
                    <span className="text-[10px] uppercase tracking-widest text-champagne-dark font-semibold">
                      Bespoke Filters
                    </span>
                  </div>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-[11px] font-semibold text-burgundy hover:text-burgundy-light inline-flex items-center gap-1 bg-burgundy/5 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>

              {/* Search Input */}
              <div>
                <label className="block text-[10px] font-bold text-charcoal-muted uppercase tracking-[0.16em] mb-2">
                  Search Archive
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-muted" />
                  <input
                    type="text"
                    placeholder="Frame name, SKU, Titanium..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-8 py-2.5 bg-ivory rounded-2xl text-xs border border-ivory-border focus:outline-none focus:border-burgundy focus:bg-white transition-all"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-burgundy p-0.5 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Gender Filter */}
              <div>
                <h4 className="text-[10px] font-bold text-charcoal-muted uppercase tracking-[0.16em] mb-2.5">
                  Patron Styling
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'all', label: 'All Patrons' },
                    { id: 'Men', label: 'Gentlemen' },
                    { id: 'Women', label: 'Ladies' },
                    { id: 'Kids', label: 'Junior' },
                  ].map((g) => {
                    const active = selectedGender === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedGender(g.id)}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold text-center border transition-all cursor-pointer ${
                          active
                            ? 'bg-burgundy text-white border-burgundy shadow-sm'
                            : 'bg-ivory/60 text-charcoal border-ivory-border hover:border-champagne hover:bg-white'
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Eyewear Category */}
              <div>
                <h4 className="text-[10px] font-bold text-charcoal-muted uppercase tracking-[0.16em] mb-2.5">
                  Department
                </h4>
                <div className="space-y-1">
                  {COLLECTION_TABS.map((tab) => {
                    const active = selectedType.toLowerCase() === tab.id.toLowerCase();
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedType(tab.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                          active
                            ? 'bg-burgundy text-white font-semibold shadow-sm'
                            : 'text-charcoal hover:bg-ivory'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full ${
                            active ? 'bg-white/20 text-white' : 'bg-ivory text-charcoal-muted'
                          }`}
                        >
                          {typeCounts[tab.id] ?? 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range Filter with Presets */}
              <div className="pt-2 border-t border-ivory-border">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-bold text-charcoal-muted uppercase tracking-[0.16em]">
                    Price Ceiling
                  </span>
                  <span className="text-xs font-bold text-burgundy bg-burgundy/10 px-2.5 py-0.5 rounded-full">
                    Up to {formatPrice(priceMax)}
                  </span>
                </div>

                <input
                  type="range"
                  min="1000"
                  max="35000"
                  step="500"
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="w-full accent-burgundy cursor-pointer my-1"
                />

                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {PRICE_PRESETS.map((preset) => (
                    <button
                      key={preset.max}
                      type="button"
                      onClick={() => setPriceMax(preset.max)}
                      className={`text-[11px] py-1.5 px-2 rounded-lg border transition-all cursor-pointer ${
                        priceMax === preset.max
                          ? 'bg-champagne/25 border-champagne-dark text-burgundy font-bold'
                          : 'bg-ivory/50 border-ivory-border text-charcoal-light hover:border-champagne'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Designer Brands List with Mini Search */}
              <div className="pt-2 border-t border-ivory-border">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-[10px] font-bold text-charcoal-muted uppercase tracking-[0.16em]">
                    Luxury Houses ({brands.length})
                  </h4>
                  {selectedBrand !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setSelectedBrand('all')}
                      className="text-[10px] text-burgundy underline cursor-pointer"
                    >
                      All
                    </button>
                  )}
                </div>

                {brands.length > 6 && (
                  <input
                    type="text"
                    placeholder="Filter brands..."
                    value={brandSearch}
                    onChange={(e) => setBrandSearch(e.target.value)}
                    className="w-full px-3 py-1.5 mb-2 bg-ivory rounded-xl text-[11px] border border-ivory-border focus:outline-none focus:border-burgundy"
                  />
                )}

                <div className="max-h-52 overflow-y-auto space-y-1 pr-1 scrollbar-thin">
                  <button
                    type="button"
                    onClick={() => setSelectedBrand('all')}
                    className={`w-full flex items-center justify-between text-left px-3 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                      selectedBrand === 'all'
                        ? 'font-bold text-burgundy bg-burgundy/10'
                        : 'text-charcoal hover:bg-ivory'
                    }`}
                  >
                    <span>All Certified Houses</span>
                    {selectedBrand === 'all' && <Check className="w-3.5 h-3.5 text-burgundy" />}
                  </button>
                  {filteredBrandsList.map((b) => {
                    const isSelected = selectedBrand.toLowerCase() === b.slug?.toLowerCase();
                    return (
                      <button
                        key={b.slug}
                        type="button"
                        onClick={() => setSelectedBrand(b.slug)}
                        className={`w-full flex items-center justify-between text-left px-3 py-1.5 rounded-xl text-xs transition-colors truncate cursor-pointer ${
                          isSelected
                            ? 'font-bold text-burgundy bg-burgundy/10'
                            : 'text-charcoal hover:bg-ivory'
                        }`}
                      >
                        <span className="truncate">{b.name}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-burgundy shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Atelier Concierge Promo Card in Sidebar */}
            <div
              className="rounded-3xl bg-gradient-to-br from-burgundy-dark to-burgundy p-6 text-ivory border border-champagne/30 shadow-luxury space-y-3"
              data-scroll-reveal="left"
            >
              <span className="text-[10px] uppercase tracking-[0.2em] text-champagne font-bold block">
                Bilimora Clinic
              </span>
              <h4 className="font-serif text-xl font-bold text-white leading-snug">
                Need Precision Rx Lens Fitting?
              </h4>
              <p className="text-xs text-ivory/80 leading-relaxed">
                Book a comprehensive ZEISS computerized eye check-up and try your favorite frames in person.
              </p>
              <Link
                to="/appointment"
                className="inline-flex items-center gap-2 text-xs font-bold text-burgundy-deep bg-champagne hover:bg-champagne-light px-4 py-2.5 rounded-full transition-all shadow-sm"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book Eye Exam</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>

          {/* ============================================================
              RIGHT MAIN COLUMN: REFINED TOOLBAR + ACTIVE CHIPS + PRODUCT GRID
              ============================================================ */}
          <div className="lg:col-span-9 space-y-6">
            {/* Floating Editorial Control Bar */}
            <div
              className="bg-[#FFFDF9] rounded-2xl p-4 border border-ivory-border shadow-luxury-sm flex flex-wrap items-center justify-between gap-4"
              data-scroll-reveal="up"
            >
              {/* Left: Result Summary & Mobile Filter Trigger */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden px-4 py-2 bg-burgundy text-white rounded-full text-xs font-semibold flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filters</span>
                  {hasActiveFilters && (
                    <span className="w-2 h-2 rounded-full bg-champagne" />
                  )}
                </button>

                <div className="text-xs text-charcoal-light">
                  Showing{' '}
                  <strong className="font-bold text-burgundy">{filteredProducts.length}</strong>{' '}
                  {filteredProducts.length === 1 ? 'masterpiece' : 'curated pieces'}
                </div>
              </div>

              {/* Right: Grid Density Toggle & Sort Dropdown */}
              <div className="flex items-center gap-3 ml-auto">
                {/* Desktop Column Switcher (2 Large Editorial vs 3 Boutique) */}
                <div
                  className="hidden xl:flex items-center bg-ivory rounded-full p-1 border border-ivory-border"
                  role="group"
                  aria-label="Grid density"
                >
                  <button
                    type="button"
                    onClick={() => setGridColumns(2)}
                    title="2-Column Editorial Gallery"
                    className={`p-1.5 rounded-full transition-all cursor-pointer ${
                      gridColumns === 2
                        ? 'bg-burgundy text-white shadow-sm'
                        : 'text-charcoal-muted hover:text-burgundy'
                    }`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridColumns(3)}
                    title="3-Column Boutique Grid"
                    className={`p-1.5 rounded-full transition-all cursor-pointer ${
                      gridColumns === 3
                        ? 'bg-burgundy text-white shadow-sm'
                        : 'text-charcoal-muted hover:text-burgundy'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Sort Selector */}
                <div className="flex items-center gap-2 bg-ivory/80 px-3.5 py-2 rounded-full border border-ivory-border text-xs">
                  <span className="text-charcoal-muted hidden sm:inline">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent text-burgundy font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="featured">Curator's Featured</option>
                    <option value="newest">Newest Arrivals</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name">Alphabetical (A–Z)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filter Pills Bar */}
            {hasActiveFilters && (
              <div
                className="flex flex-wrap items-center gap-2 px-1"
                data-scroll-reveal="fade"
              >
                <span className="text-[11px] uppercase tracking-wider text-charcoal-muted font-semibold mr-1">
                  Active Refinements:
                </span>

                {selectedType !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedType('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 border border-burgundy/20 text-burgundy text-xs font-semibold hover:bg-burgundy hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Category: {selectedType}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {selectedGender !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedGender('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 border border-burgundy/20 text-burgundy text-xs font-semibold hover:bg-burgundy hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Gender: {selectedGender}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {selectedShape !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedShape('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 border border-burgundy/20 text-burgundy text-xs font-semibold hover:bg-burgundy hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Shape: {selectedShape}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {selectedBrand !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedBrand('all')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 border border-burgundy/20 text-burgundy text-xs font-semibold hover:bg-burgundy hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Brand: {activeBrandObj?.name || selectedBrand}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {priceMax < 35000 && (
                  <button
                    type="button"
                    onClick={() => setPriceMax(35000)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 border border-burgundy/20 text-burgundy text-xs font-semibold hover:bg-burgundy hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Max: {formatPrice(priceMax)}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                {searchTerm.trim() !== '' && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-burgundy/10 border border-burgundy/20 text-burgundy text-xs font-semibold hover:bg-burgundy hover:text-white transition-colors cursor-pointer"
                  >
                    <span>Search: "{searchTerm}"</span>
                    <X className="w-3 h-3" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-burgundy underline ml-2 hover:text-burgundy-light cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Product Listing Grid */}
            {loading ? (
              <div
                className={`grid grid-cols-2 sm:grid-cols-2 ${
                  gridColumns === 2 ? 'xl:grid-cols-2' : 'xl:grid-cols-3'
                } gap-3 sm:gap-6`}
              >
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="bg-white rounded-3xl p-5 border border-ivory-border animate-pulse space-y-4 shadow-luxury-sm"
                  >
                    <div className="w-full pt-[82%] bg-ivory rounded-2xl" />
                    <div className="h-3 bg-ivory rounded w-1/3 mx-auto" />
                    <div className="h-5 bg-ivory rounded w-3/4 mx-auto" />
                    <div className="h-4 bg-ivory rounded w-1/2 mx-auto" />
                    <div className="h-10 bg-ivory rounded-full w-full" />
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div
                className="bg-[#FFFDF9] rounded-3xl p-12 sm:p-16 text-center border border-ivory-border shadow-luxury space-y-5"
                data-scroll-reveal="zoom"
              >
                <div className="w-20 h-20 bg-burgundy/5 border border-champagne/40 rounded-full flex items-center justify-center mx-auto text-burgundy">
                  <Glasses className="w-9 h-9 opacity-60" />
                </div>
                <div className="space-y-2 max-w-md mx-auto">
                  <span className="text-[10px] uppercase tracking-[0.22em] text-champagne-dark font-bold">
                    Bespoke Archive Search
                  </span>
                  <h3 className="font-serif text-3xl font-bold text-burgundy">
                    No Matching Eyewear Found
                  </h3>
                  <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                    We couldn't find any frames matching your current combination of filters. Reset your refinements to explore our complete designer collection.
                  </p>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-7 py-3 bg-burgundy text-white text-xs font-bold uppercase tracking-wider rounded-full hover:bg-burgundy-light shadow-luxury transition-all cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                  <Link
                    to="/appointment"
                    className="px-7 py-3 bg-white text-burgundy border border-burgundy/30 text-xs font-bold uppercase tracking-wider rounded-full hover:bg-ivory transition-all"
                  >
                    Inquire In-Store
                  </Link>
                </div>
              </div>
            ) : (
              <div
                className={`grid grid-cols-2 sm:grid-cols-2 ${
                  gridColumns === 2 ? 'xl:grid-cols-2 gap-3 sm:gap-8' : 'xl:grid-cols-3 gap-3 sm:gap-6'
                }`}
                data-reveal-stagger
              >
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Bottom Atelier Craftsmanship Guarantee Banner */}
            <div
              className="mt-12 rounded-3xl bg-[#FFFDF9] border border-ivory-border p-6 sm:p-8 shadow-luxury-sm grid grid-cols-1 md:grid-cols-3 gap-6"
              data-scroll-reveal="up"
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-burgundy/10 text-burgundy flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold text-burgundy">
                    100% Certified Provenance
                  </h4>
                  <p className="text-xs text-charcoal-muted mt-0.5 leading-relaxed">
                    Every frame comes with original house packaging, serial authenticity card, and warranty.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-burgundy/10 text-burgundy flex items-center justify-center shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold text-burgundy">
                    ZEISS & Essilor Precision
                  </h4>
                  <p className="text-xs text-charcoal-muted mt-0.5 leading-relaxed">
                    Custom digital progressive, BlueProtect, and high-index lenses fitted to 0.01mm accuracy.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-burgundy/10 text-burgundy flex items-center justify-center shrink-0">
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold text-burgundy">
                    Complimentary Tune-Ups
                  </h4>
                  <p className="text-xs text-charcoal-muted mt-0.5 leading-relaxed">
                    Enjoy lifetime ultrasonic cleaning and ergonomic nose-pad adjustments at our Bilimora store.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          MOBILE FILTERS SLIDE-OVER DRAWER
          ============================================================ */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden lg:hidden">
          <div
            className="absolute inset-0 bg-burgundy-deep/65 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-sm bg-[#FFFDF9] shadow-2xl p-6 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-ivory-border">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-champagne-dark font-bold block">
                      Rangparia Atelier
                    </span>
                    <h3 className="font-serif text-xl font-bold text-burgundy">
                      Refine Eyewear
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-2 rounded-full bg-ivory text-charcoal hover:text-burgundy"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Search */}
                <div>
                  <h4 className="text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
                    Search
                  </h4>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-muted" />
                    <input
                      type="text"
                      placeholder="Search model, brand, SKU..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-ivory rounded-xl text-xs border border-ivory-border"
                    />
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <h4 className="text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
                    Collection
                  </h4>
                  <div className="space-y-1">
                    {COLLECTION_TABS.map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setSelectedType(type.id)}
                        className={`w-full flex items-center justify-between text-left text-xs py-2 px-3 rounded-xl ${
                          selectedType === type.id
                            ? 'bg-burgundy text-white font-semibold'
                            : 'text-charcoal hover:bg-ivory'
                        }`}
                      >
                        <span>{type.label}</span>
                        <span className="text-[10px] opacity-80">{typeCounts[type.id] ?? 0}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Gender */}
                <div>
                  <h4 className="text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
                    Gender
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {['all', 'Men', 'Women', 'Kids'].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setSelectedGender(g)}
                        className={`py-2 px-3 border rounded-xl font-semibold ${
                          selectedGender === g
                            ? 'bg-burgundy text-white border-burgundy'
                            : 'bg-ivory border-ivory-border text-charcoal'
                        }`}
                      >
                        {g === 'all' ? 'Everyone' : g}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frame Shape */}
                <div>
                  <h4 className="text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
                    Silhouette
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedShape('all')}
                      className={`text-xs px-3 py-1.5 rounded-full border ${
                        selectedShape === 'all'
                          ? 'bg-burgundy text-white border-burgundy font-semibold'
                          : 'bg-ivory border-ivory-border text-charcoal'
                      }`}
                    >
                      All
                    </button>
                    {SHAPE_OPTIONS.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelectedShape(s.id)}
                        className={`text-xs px-3 py-1.5 rounded-full border ${
                          matchesShapeFilter(s.id, selectedShape) && selectedShape !== 'all'
                            ? 'bg-burgundy text-white border-burgundy font-semibold'
                            : 'bg-ivory border-ivory-border text-charcoal'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Brands */}
                <div>
                  <h4 className="text-xs font-bold text-charcoal uppercase tracking-wider mb-2">
                    Brand House
                  </h4>
                  <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                    <button
                      type="button"
                      onClick={() => setSelectedBrand('all')}
                      className={`w-full text-left text-xs py-1.5 px-2.5 rounded-lg ${
                        selectedBrand === 'all' ? 'bg-burgundy/10 text-burgundy font-bold' : 'text-charcoal'
                      }`}
                    >
                      All Brands
                    </button>
                    {brands.map((b) => (
                      <button
                        key={b.slug}
                        type="button"
                        onClick={() => setSelectedBrand(b.slug)}
                        className={`w-full text-left text-xs py-1.5 px-2.5 rounded-lg truncate ${
                          selectedBrand.toLowerCase() === b.slug?.toLowerCase()
                            ? 'bg-burgundy/10 text-burgundy font-bold'
                            : 'text-charcoal'
                        }`}
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold uppercase tracking-wider">Max Price</span>
                    <span className="font-bold text-burgundy">{formatPrice(priceMax)}</span>
                  </div>
                  <input
                    type="range"
                    min="1000"
                    max="35000"
                    step="500"
                    value={priceMax}
                    onChange={(e) => setPriceMax(Number(e.target.value))}
                    className="w-full accent-burgundy"
                  />
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-ivory-border flex gap-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="flex-1 py-3 text-xs font-bold text-charcoal border border-ivory-border rounded-full"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 py-3 text-xs font-bold bg-burgundy text-white rounded-full shadow-luxury"
                >
                  View {filteredProducts.length} Styles
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
