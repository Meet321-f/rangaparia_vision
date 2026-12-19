import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Product } from '../types/database';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { getAssetUrl, formatPrice, calculateDiscount } from '../lib/utils';
import { 
  Heart, 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Eye, 
  Calendar, 
  Check, 
  Star,
  Plus, 
  Minus,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { ProductCard } from '../components/product/ProductCard';

export const ProductDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedLensOption, setSelectedLensOption] = useState<string>('frame_only');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      setError(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (!isSupabaseConfigured) {
        setError('Supabase connection requires VITE_SUPABASE_ANON_KEY in .env.');
        setLoading(false);
        return;
      }

      try {
        // Query product by slug or id
        let query = supabase
          .from('products')
          .select(`
            *,
            brand:brands (*),
            category:categories (*),
            product_images:product_images (*)
          `);

        const isNumeric = slug && /^[0-9]+$/.test(slug);
        if (isNumeric) {
          query = query.eq('id', Number(slug));
        } else {
          query = query.eq('slug', slug);
        }

        const { data, error: fetchErr } = await query.single();
        if (fetchErr) throw fetchErr;

        if (data) {
          setProduct(data);
          setSelectedImage(data.primary_image || '');

          // Fetch related frames from same brand or category
          const { data: related } = await supabase
            .from('products')
            .select('*, brand:brands(*)')
            .eq('is_active', true)
            .neq('id', data.id)
            .limit(4);

          if (related) setRelatedProducts(related);
        }
      } catch (err: any) {
        console.error('Failed to load product detail:', err);
        setError(err.message || 'Product not found.');
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
          <div className="pt-[80%] bg-white rounded-2xl border border-ivory-border" />
          <div className="space-y-4">
            <div className="h-8 bg-ivory-border rounded w-3/4" />
            <div className="h-4 bg-ivory-border rounded w-1/2" />
            <div className="h-6 bg-ivory-border rounded w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="font-serif text-3xl font-bold text-burgundy">Eyewear Design Not Found</h2>
        <p className="text-xs text-charcoal-muted">{error || 'This frame may be sold out or unavailable.'}</p>
        <Link
          to="/shop"
          className="inline-block px-8 py-3 bg-burgundy text-white text-xs font-semibold rounded-full hover:bg-burgundy-light shadow-md"
        >
          Browse Full Catalog
        </Link>
      </div>
    );
  }

  const isWished = isInWishlist(product.id);
  const displayPrice = product.discount_price ?? product.price;
  const discountPercent = calculateDiscount(product.price, product.discount_price);

  // Gallery images collection
  const allImages = [
    product.primary_image,
    product.hover_image,
    ...(product.product_images?.map((img) => img.image_path) || [])
  ].filter(Boolean) as string[];

  return (
    <div className="bg-ivory min-h-screen py-5 sm:py-10 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        

        {/* Product Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14">
          
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-4" data-scroll-reveal="left">
            {/* Main Stage Image */}
            <div className="relative bg-white rounded-2xl sm:rounded-3xl border border-ivory-border p-4 sm:p-8 shadow-sm overflow-hidden flex items-center justify-center min-h-[250px] sm:min-h-[480px]">
              
              {/* Badges */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
                {discountPercent > 0 && (
                  <span className="bg-burgundy text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                    {discountPercent}% OFF
                  </span>
                )}
                {product.is_bestseller && (
                  <span className="bg-champagne-dark text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                    Bestseller
                  </span>
                )}
              </div>

              {/* Wishlist Button */}
              <button
                onClick={() => toggleWishlist(product)}
                className={`absolute top-4 right-4 z-10 p-3 rounded-full transition-all ${
                  isWished 
                    ? 'bg-burgundy text-white shadow-md' 
                    : 'bg-ivory hover:bg-white text-burgundy shadow-sm'
                }`}
              >
                <Heart className={`w-5 h-5 ${isWished ? 'fill-current' : ''}`} />
              </button>

              <img
                src={getAssetUrl(selectedImage || product.primary_image)}
                alt={product.name}
                className="max-h-[380px] w-auto max-w-full object-contain transition-transform duration-500 hover:scale-105"
              />
            </div>

            {/* Thumbnails row */}
            {allImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(img)}
                    className={`w-20 h-20 rounded-2xl bg-white border p-2 shrink-0 transition-all ${
                      selectedImage === img 
                        ? 'border-burgundy ring-2 ring-burgundy/20 shadow-md' 
                        : 'border-ivory-border hover:border-burgundy/40 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={getAssetUrl(img)} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Information, Pricing & Prescription Options */}
          <div className="lg:col-span-5 space-y-6" data-scroll-reveal="right">
            
            <div>
              {/* Brand & SKU */}
              <div className="flex items-center justify-between text-xs text-charcoal-muted uppercase tracking-wider mb-1.5">
                <span className="font-bold text-burgundy">{product.brand?.name || 'Luxury House'}</span>
                <span>SKU: {product.sku}</span>
              </div>

              <h1 className="font-serif text-2xl sm:text-4xl font-bold text-charcoal leading-tight">
                {product.name}
              </h1>

              {product.model_number && (
                <p className="text-xs text-charcoal-muted mt-1">
                  Model No: <span className="font-mono text-charcoal">{product.model_number}</span>
                </p>
              )}
            </div>

            {/* Pricing Section */}
            <div className="p-4 bg-white rounded-2xl border border-ivory-border shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] text-charcoal-muted block">ATELIER PRICE (INCL. TAXES)</span>
                <div className="flex items-baseline gap-3">
                  <span className="font-sans text-2xl sm:text-3xl font-bold text-burgundy">
                    {formatPrice(displayPrice)}
                  </span>
                  {product.discount_price && (
                    <span className="text-sm text-charcoal-muted line-through">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                  <Check className="w-3.5 h-3.5" /> In Stock & Ready
                </span>
                <p className="text-[11px] text-charcoal-muted mt-1">Dispatches in 24 Hours</p>
              </div>
            </div>

            {/* Lens Option Guidance */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-charcoal uppercase tracking-wider block">
                Select Lens / Service Package
              </label>
              <div className="grid grid-cols-1 gap-2 text-xs">
                {[
                  { id: 'frame_only', label: 'Frame Only (With demo lenses)', sub: 'Ready to wear or fit at our Bilimora store' },
                  { id: 'blue_light', label: 'ZEISS / Essilor BlueProtect (+₹1,200)', sub: 'Zero power screen protection for digital strain' },
                  { id: 'prescription', label: 'Custom Prescription In-Clinic (+Consult)', sub: 'Bring your Rx or take a certified exam at our store' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedLensOption(opt.id)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      selectedLensOption === opt.id
                        ? 'border-burgundy bg-burgundy/5 ring-1 ring-burgundy'
                        : 'border-ivory-border bg-white hover:border-burgundy/40'
                    }`}
                  >
                    <span className="font-semibold text-charcoal block">{opt.label}</span>
                    <span className="text-[11px] text-charcoal-muted">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Add to Cart Controls */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-ivory-border rounded-xl bg-white px-3 py-2 shadow-sm">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-1 hover:text-burgundy"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 font-bold text-sm text-charcoal">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-1 hover:text-burgundy"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => addToCart(product, quantity)}
                  className="flex-1 py-3.5 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-xl shadow-luxury flex items-center justify-center gap-2 transition-all"
                >
                  <ShoppingBag className="w-4 h-4 text-champagne" />
                  Add To Atelier Bag
                </button>
              </div>

              <Link
                to="/appointment"
                className="w-full py-2.5 bg-transparent border border-champagne hover:bg-champagne hover:text-burgundy-dark text-burgundy font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <Calendar className="w-4 h-4" />
                Book In-Store Fitting & Trial in Bilimora
              </Link>
            </div>

            {/* Specifications Accordion / Table */}
            <div className="bg-white rounded-2xl border border-ivory-border p-5 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-burgundy uppercase tracking-wider border-b border-ivory-border pb-2">
                Frame Specifications
              </h4>
              <div className="grid grid-cols-2 gap-y-2 text-xs">
                <div className="text-charcoal-muted">Shape:</div>
                <div className="font-semibold text-charcoal">{product.frame_shape || 'Classic'}</div>

                <div className="text-charcoal-muted">Material:</div>
                <div className="font-semibold text-charcoal">{product.frame_material || 'Acetate / Metal'}</div>

                <div className="text-charcoal-muted">Frame Color:</div>
                <div className="font-semibold text-charcoal">{product.frame_color || 'Polished'}</div>

                <div className="text-charcoal-muted">Gender:</div>
                <div className="font-semibold text-charcoal">{product.gender || 'Unisex'}</div>

                <div className="text-charcoal-muted">Size:</div>
                <div className="font-semibold text-charcoal">{product.size || 'Standard'}</div>

                {product.product_weight && (
                  <>
                    <div className="text-charcoal-muted">Weight:</div>
                    <div className="font-semibold text-charcoal">{product.product_weight}g</div>
                  </>
                )}
              </div>
            </div>

            {/* Assurance Guarantees */}
            <div className="grid grid-cols-2 gap-3 text-xs text-charcoal-light pt-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-champagne-dark shrink-0" />
                <span>100% Genuine with Warranty</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-champagne-dark shrink-0" />
                <span>Free Insured Delivery in India</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-champagne-dark shrink-0" />
                <span>Lifetime Free Adjustments</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-champagne-dark shrink-0" />
                <span>Certified Optometry Fit</span>
              </div>
            </div>

          </div>

        </div>

        {/* Product Description */}
        {product.description && (
          <div className="mt-16 bg-white rounded-3xl p-8 border border-ivory-border shadow-sm space-y-4" data-scroll-reveal="up">
            <h3 className="font-serif text-2xl font-bold text-burgundy">Curator's Notes</h3>
            <div className="text-xs sm:text-sm text-charcoal-light leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          </div>
        )}

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 space-y-8">
            <div className="flex justify-between items-end" data-scroll-reveal="up">
              <div>
                <span className="text-xs uppercase tracking-wider text-burgundy font-bold">Similar Aesthetics</span>
                <h3 className="font-serif text-3xl font-bold text-charcoal">Recommended Eyewear</h3>
              </div>
              <Link to="/shop" className="text-xs font-semibold text-burgundy hover:underline flex items-center gap-1">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6" data-reveal-stagger>
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
