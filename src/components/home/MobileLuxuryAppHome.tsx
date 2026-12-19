import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Product } from '../../types/database';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice, getAssetUrl } from '../../lib/utils';
import {
  Search,
  Sparkles,
  Heart,
  ShoppingBag,
  ArrowRight,
  Eye,
  X,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

interface MobileLuxuryAppHomeProps {
  products: Product[];
}

interface StoryCircleItem {
  id: string;
  label: string;
  subtitle: string;
  tagline: string;
  image: string;
  link: string;
  badge: string;
}

const STORY_CIRCLES: StoryCircleItem[] = [
  {
    id: 'aviator',
    label: 'Aviator',
    subtitle: 'Iconic Pilot Silhouette',
    tagline: 'Precision double-bridge titanium & polarized sun lenses crafted for timeless distinction.',
    image: '/assets/images/shep/Aviator.jpg',
    link: '/shop?shape=Aviator',
    badge: 'Bestseller'
  },
  {
    id: 'cat-eye',
    label: 'Cat-Eye',
    subtitle: 'Couture Feminine Lift',
    tagline: 'Sculpted upswept temple geometry from Vogue, Gucci & Prada.',
    image: '/assets/images/shep/Cat%20Eye.jpg',
    link: '/shop?shape=Cat-Eye',
    badge: 'Trending'
  },
  {
    id: 'rectangle',
    label: 'Rectangle',
    subtitle: 'Executive Architectural Fit',
    tagline: 'Sharp, featherlight rectangular frames engineered for all-day office & digital clarity.',
    image: '/assets/images/shep/Rectangle.jpg',
    link: '/shop?shape=Rectangular',
    badge: 'Executive'
  },
  {
    id: 'round',
    label: 'Round',
    subtitle: 'Vintage Intellectual',
    tagline: 'Heritage circular silhouettes in Japanese acetate and brushed champagne gold.',
    image: '/assets/images/shep/Round.jpg',
    link: '/shop?shape=Round',
    badge: 'Heritage'
  },
  {
    id: 'square',
    label: 'Square',
    subtitle: 'Bold Statement Profile',
    tagline: 'Commanding proportion and balanced weight distribution for oval and round faces.',
    image: '/assets/images/shep/Square.jpg',
    link: '/shop?shape=Square',
    badge: 'Signature'
  },
  {
    id: 'clubmaster',
    label: 'Browline',
    subtitle: 'Retro-Modern Prestige',
    tagline: 'Upper acetate brow bar paired with fine gold-rimmed lower lenses.',
    image: '/assets/images/shep/Clubmaster.jpg',
    link: '/shop?shape=Browline',
    badge: 'Atelier Pick'
  },
  {
    id: 'geometric',
    label: 'Geometric',
    subtitle: 'Avant-Garde Hexagonal',
    tagline: 'Faceted rim profiles for patrons who appreciate contemporary optical artistry.',
    image: '/assets/images/shep/Geometric.jpg',
    link: '/shop?shape=Geometric',
    badge: 'Limited'
  }
];

export const MobileLuxuryAppHome: React.FC<MobileLuxuryAppHomeProps> = ({ products }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist, wishlistCount } = useWishlist();

  const [searchText, setSearchText] = useState('');
  const [selectedGender, setSelectedGender] = useState<'All' | 'Men' | 'Women' | 'Kids'>('All');
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [addedToastId, setAddedToastId] = useState<number | null>(null);

  // Auto-advance Instagram-style story modal after 5 seconds
  useEffect(() => {
    if (activeStoryIndex === null) return;
    const timer = setTimeout(() => {
      if (activeStoryIndex < STORY_CIRCLES.length - 1) {
        setActiveStoryIndex(activeStoryIndex + 1);
      } else {
        setActiveStoryIndex(null);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [activeStoryIndex]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchText.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchText.trim())}`);
    } else {
      navigate('/shop');
    }
  };

  // Filter mobile trending products by active gender pill
  const mobileTrendingProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    const filtered = products.filter((p) => {
      if (selectedGender === 'All') return true;
      if (selectedGender === 'Men') return p.gender === 'Men' || p.gender === 'Unisex';
      if (selectedGender === 'Women') return p.gender === 'Women' || p.gender === 'Unisex';
      return p.gender === selectedGender;
    });
    return filtered.slice(0, 6);
  }, [products, selectedGender]);

  const handleQuickAdd = (product: Product) => {
    addToCart(product, 1);
    setAddedToastId(product.id);
    setTimeout(() => setAddedToastId(null), 1600);
  };

  const activeStory = activeStoryIndex !== null ? STORY_CIRCLES[activeStoryIndex] : null;

  return (
    <section className="md:hidden bg-[#FAF7F2] border-b border-ivory-border">
      {/* 1. LUXURY APP TOP COMMAND BAR (Burgundy Gradient + Instant Search + Gender Switcher) */}
      <div className="bg-gradient-to-br from-burgundy-deep via-burgundy to-burgundy-dark text-white px-4 pt-3.5 pb-4 space-y-3 shadow-luxury">
        {/* Top Row: Atelier Location & Quick Badges */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-champagne" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-champagne-light">
                Bilimora Flagship App
              </span>
            </div>
            <h2 className="font-serif text-base font-bold text-white leading-tight mt-0.5">
              Rangparia Vision Privé
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/wishlist"
              className="px-2.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-[11px] font-semibold text-white flex items-center gap-1"
            >
              <Heart className="w-3.5 h-3.5 text-champagne fill-champagne" />
              <span>{wishlistCount}</span>
            </Link>
            <Link
              to="/profile"
              className="px-2.5 py-1.5 rounded-full bg-champagne/20 border border-champagne/40 text-[11px] font-bold text-champagne-light flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Rx Vault</span>
            </Link>
          </div>
        </div>

        {/* Instant Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-4 h-4 text-burgundy absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search Ray-Ban, Cat-Eye, ZEISS lenses..."
            className="w-full pl-10 pr-20 py-2.5 bg-white text-charcoal rounded-xl text-xs font-medium placeholder:text-charcoal-muted focus:outline-none shadow-sm"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-burgundy text-white text-[10px] font-bold uppercase tracking-wider"
          >
            Search
          </button>
        </form>

        {/* 1-Tap Gender Switcher Pills (All | Men | Women | Kids) */}
        <div className="grid grid-cols-4 gap-1.5 bg-black/25 p-1 rounded-xl border border-white/10">
          {(['All', 'Men', 'Women', 'Kids'] as const).map((g) => {
            const active = selectedGender === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGender(g)}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-champagne to-champagne-light text-burgundy-deep shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. INSTAGRAM-STYLE GOLD RING STORY CIRCLES (Shop By Silhouette) */}
      <div className="px-4 pt-4 pb-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-burgundy">
            ✦ Tap Silhouette Stories
          </span>
          <Link
            to="/shop"
            className="text-[11px] font-bold text-burgundy flex items-center gap-0.5"
          >
            <span>Explore All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="flex items-center gap-3.5 overflow-x-auto pb-1 scrollbar-none">
          {STORY_CIRCLES.map((story, idx) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setActiveStoryIndex(idx)}
              className="flex flex-col items-center shrink-0 group focus:outline-none"
            >
              {/* Double Gold Gradient Story Ring */}
              <div className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-burgundy via-champagne-dark to-champagne shadow-md group-active:scale-95 transition-transform">
                <div className="w-full h-full rounded-full bg-white p-1 flex items-center justify-center overflow-hidden">
                  <img
                    src={story.image}
                    alt={story.label}
                    className="w-full h-full object-contain rounded-full"
                    loading="lazy"
                  />
                </div>
              </div>
              <span className="text-[11px] font-bold text-charcoal mt-1 tracking-tight">
                {story.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. QUICK DEPARTMENT PILLS (4-Chip Horizontal Ribbon) */}
      <div className="px-4 pb-3 flex items-center gap-2 overflow-x-auto scrollbar-none">
        {[
          { label: '👓 Eyeglasses', to: '/shop?type=Eyeglasses' },
          { label: '🕶️ Sunglasses', to: '/shop?type=Sunglasses' },
          { label: '💎 ZEISS Lenses', to: '/shop?type=Optical+Lenses' },
          { label: '💧 Contact Lenses', to: '/shop?type=Contact+Lenses' }
        ].map((dept) => (
          <Link
            key={dept.label}
            to={dept.to}
            className="px-3.5 py-2 rounded-xl bg-white border border-ivory-border shadow-sm text-xs font-bold text-burgundy whitespace-nowrap active:scale-95 transition-transform"
          >
            {dept.label}
          </Link>
        ))}
      </div>

      {/* 4. MOBILE APP 2-COLUMN TRENDING FRAMES GRID */}
      {mobileTrendingProducts.length > 0 && (
        <div className="px-4 pt-2 pb-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-champagne-dark block">
                Curated For {selectedGender === 'All' ? 'Every Patron' : selectedGender}
              </span>
              <h3 className="font-serif text-lg font-bold text-burgundy">
                Trending in Atelier
              </h3>
            </div>
            <Link
              to={selectedGender === 'All' ? '/shop' : `/shop?gender=${selectedGender}`}
              className="px-3 py-1.5 rounded-full bg-burgundy/10 text-burgundy text-xs font-bold flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {mobileTrendingProducts.map((product) => {
              const wished = isInWishlist(product.id);
              const effectivePrice = product.discount_price ?? product.price;
              const hasDisc = Boolean(product.discount_price && product.discount_price < product.price);
              const isJustAdded = addedToastId === product.id;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl p-2.5 border border-ivory-border shadow-sm flex flex-col justify-between relative overflow-hidden"
                >
                  {/* Wishlist Button */}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label="Save to Wishlist"
                    className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-white/90 border border-ivory-border flex items-center justify-center shadow-sm"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        wished ? 'text-burgundy fill-burgundy' : 'text-charcoal-muted'
                      }`}
                    />
                  </button>

                  {/* Product Image */}
                  <Link
                    to={`/product/${product.slug || product.id}`}
                    className="h-28 rounded-xl bg-[#FAF7F2] flex items-center justify-center p-2 mb-2"
                  >
                    <img
                      src={getAssetUrl(product.primary_image)}
                      alt={product.name}
                      className="max-h-full max-w-full object-contain transition-transform duration-300 hover:scale-105"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/images/placeholders/frame_placeholder.svg';
                      }}
                    />
                  </Link>

                  {/* Brand & Name */}
                  <div className="space-y-0.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-champagne-dark truncate">
                      {product.brand?.name || product.frame_shape || 'Atelier Edition'}
                    </div>
                    <Link
                      to={`/product/${product.slug || product.id}`}
                      className="text-xs font-bold text-charcoal line-clamp-1 block"
                    >
                      {product.name}
                    </Link>
                  </div>

                  {/* Price & 1-Tap Bag Button */}
                  <div className="pt-2 mt-1.5 border-t border-ivory-border/70 flex items-center justify-between gap-1">
                    <div>
                      <span className="text-xs font-bold text-burgundy block leading-none">
                        {formatPrice(effectivePrice)}
                      </span>
                      {hasDisc && (
                        <span className="text-[10px] text-charcoal-muted line-through">
                          {formatPrice(product.price)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product)}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all ${
                        isJustAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-burgundy text-white active:scale-95'
                      }`}
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>{isJustAdded ? 'Added' : '+ Bag'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ====================================================================
          INSTAGRAM-STYLE FULLSCREEN STORY VIEWER MODAL (WHEN STORY TAPPED)
         ==================================================================== */}
      {activeStory && activeStoryIndex !== null && (
        <div
          className="fixed inset-0 z-[100] bg-[#14080B]/95 backdrop-blur-xl text-white flex flex-col justify-between p-5 animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          {/* Story Progress Bars */}
          <div className="space-y-3">
            <div className="grid grid-cols-7 gap-1.5">
              {STORY_CIRCLES.map((s, idx) => (
                <div key={s.id} className="h-1 rounded-full bg-white/20 overflow-hidden">
                  <div
                    className={`h-full bg-champagne transition-all duration-300 ${
                      idx < activeStoryIndex
                        ? 'w-full'
                        : idx === activeStoryIndex
                        ? 'w-full animate-pulse'
                        : 'w-0'
                    }`}
                  />
                </div>
              ))}
            </div>

            {/* Story Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full p-0.5 bg-gradient-to-tr from-champagne to-burgundy">
                  <img
                    src={activeStory.image}
                    alt={activeStory.label}
                    className="w-full h-full object-contain bg-white rounded-full p-0.5"
                  />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>{activeStory.label} Silhouette</span>
                    <span className="px-2 py-0.5 rounded-full bg-champagne/20 text-champagne text-[10px]">
                      {activeStory.badge}
                    </span>
                  </div>
                  <div className="text-[10px] text-white/60">Rangparia Vision Atelier • Bilimora</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveStoryIndex(null)}
                className="p-2 rounded-full bg-white/10 text-white"
                aria-label="Close Story"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Story Center Showcase Card */}
          <div
            className="my-auto bg-white rounded-3xl p-6 text-charcoal text-center space-y-4 shadow-2xl border-2 border-champagne/50"
            onClick={() =>
              setActiveStoryIndex(
                activeStoryIndex < STORY_CIRCLES.length - 1 ? activeStoryIndex + 1 : 0
              )
            }
          >
            <span className="inline-block px-3 py-1 rounded-full bg-burgundy/10 text-burgundy text-[10px] font-bold uppercase tracking-widest">
              {activeStory.subtitle}
            </span>
            <div className="h-44 flex items-center justify-center p-2">
              <img
                src={activeStory.image}
                alt={activeStory.label}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            <h3 className="font-serif text-2xl font-bold text-burgundy">
              The {activeStory.label} Edit
            </h3>
            <p className="text-xs text-charcoal-light leading-relaxed">
              {activeStory.tagline}
            </p>
            <div className="text-[10px] text-charcoal-muted flex items-center justify-center gap-1 pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Includes Complimentary Zero-Power or ZEISS Rx Fitting</span>
            </div>
          </div>

          {/* Story Bottom CTA */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                const target = activeStory.link;
                setActiveStoryIndex(null);
                navigate(target);
              }}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-champagne to-champagne-light text-burgundy-deep font-bold text-xs uppercase tracking-wider shadow-luxury-lg flex items-center justify-center gap-2"
            >
              <span>Shop {activeStory.label} Frames</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

