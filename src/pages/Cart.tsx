import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Offer } from '../types/database';
import { getAssetUrl, formatPrice } from '../lib/utils';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Tag, 
  ShieldCheck, 
  Truck, 
  Check, 
  X,
  Sparkles
} from 'lucide-react';

export const Cart: React.FC = () => {
  const { 
    items, 
    updateQuantity, 
    removeFromCart, 
    clearCart, 
    subtotal, 
    discount, 
    appliedOffer, 
    applyCoupon, 
    removeCoupon, 
    shipping, 
    total 
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [availableOffers, setAvailableOffers] = useState<Offer[]>([]);

  useEffect(() => {
    async function loadOffers() {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase.from('offers').select('*').eq('is_active', true);
          if (data) setAvailableOffers(data);
        } catch (e) {
          console.warn('Could not load offers:', e);
        }
      } else {
        setAvailableOffers([
          { id: 1, code: 'OFFER20', title: '20% Off Sunglasses', description: 'Min ₹2500', discount_type: 'percentage', discount_value: 20, min_order_amount: 2500, start_date: null, end_date: null, is_active: true },
          { id: 2, code: 'FESTIVE10', title: '10% Inaugural Privilege', description: 'Min ₹1500', discount_type: 'percentage', discount_value: 10, min_order_amount: 1500, start_date: null, end_date: null, is_active: true }
        ]);
      }
    }
    loadOffers();
  }, []);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput, availableOffers);
    if (res.success) {
      setCouponMessage({ type: 'success', text: res.message });
      setCouponInput('');
    } else {
      setCouponMessage({ type: 'error', text: res.message });
    }
  };

  if (items.length === 0) {
    return (
      <div className="bg-ivory min-h-screen py-24">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-6" data-scroll-reveal="zoom">
          <div className="w-20 h-20 bg-burgundy/5 rounded-full flex items-center justify-center mx-auto text-burgundy">
            <ShoppingBag className="w-10 h-10 opacity-40" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">Your Atelier Bag is Empty</h1>
          <p className="text-xs sm:text-sm text-charcoal-light max-w-md mx-auto">
            You haven't selected any luxury frames or sunglasses yet. Explore our handcrafted designer collections in Bilimora.
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-burgundy hover:bg-burgundy-light text-white px-8 py-3.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-luxury transition-all"
            >
              Explore Collections <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const freeShippingThreshold = 1500;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="bg-ivory min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="mb-8" data-scroll-reveal="up">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">Shopping Bag</h1>
          <p className="text-xs text-charcoal-muted mt-1">Review your selected eyewear frames and privileges</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          
          {/* Items List (Left Column) */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Free Shipping Alert Bar */}
            <div className="bg-white rounded-2xl p-4 border border-ivory-border shadow-sm" data-scroll-reveal="left">
              {subtotal >= freeShippingThreshold ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                  <Truck className="w-4 h-4 text-emerald-700" />
                  <span>You've unlocked Complimentary Express Delivery in India!</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-charcoal">
                    <span>Add <strong>{formatPrice(freeShippingThreshold - subtotal)}</strong> more for Free Delivery</span>
                    <span className="font-semibold text-burgundy">{progressPercent}%</span>
                  </div>
                  <div className="w-full bg-ivory h-2 rounded-full overflow-hidden">
                    <div className="bg-champagne h-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                  </div>
                </div>
              )}
            </div>

            {/* Cart Items Table / Cards */}
            <div className="bg-white rounded-3xl border border-ivory-border shadow-sm overflow-hidden divide-y divide-ivory-border" data-scroll-reveal="left" data-reveal-stagger>
              {items.map((item) => {
                const price = item.product.discount_price ?? item.product.price;
                const lineTotal = price * item.quantity;
                return (
                  <div key={item.product_id} className="p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-6" data-scroll-reveal="up">
                    <img
                      src={getAssetUrl(item.product.primary_image)}
                      alt={item.product.name}
                      className="w-24 h-24 object-contain bg-ivory/40 rounded-2xl p-2 shrink-0 border border-ivory-border/50"
                    />

                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <div className="text-[10px] text-charcoal-muted uppercase tracking-wider font-semibold">
                        {item.product.brand?.name || 'Eyewear House'}
                      </div>
                      <Link to={`/product/${item.product.slug || item.product.id}`}>
                        <h3 className="font-serif text-lg font-bold text-charcoal hover:text-burgundy transition-colors truncate">
                          {item.product.name}
                        </h3>
                      </Link>
                      <p className="text-xs text-charcoal-muted">SKU: {item.product.sku}</p>
                      
                      <div className="mt-2 text-xs font-semibold text-burgundy sm:hidden">
                        {formatPrice(price)} × {item.quantity} = {formatPrice(lineTotal)}
                      </div>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center border border-ivory-border rounded-xl bg-ivory-light px-2 py-1 shadow-sm">
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="p-1 hover:text-burgundy text-charcoal"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-bold text-charcoal">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        className="p-1 hover:text-burgundy text-charcoal"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Item Total (Desktop) */}
                    <div className="hidden sm:block text-right min-w-[90px]">
                      <span className="text-sm font-bold text-burgundy block">{formatPrice(lineTotal)}</span>
                      {item.product.discount_price && (
                        <span className="text-[11px] text-charcoal-muted line-through">
                          {formatPrice(item.product.price * item.quantity)}
                        </span>
                      )}
                    </div>

                    {/* Remove Action */}
                    <button
                      onClick={() => removeFromCart(item.product_id)}
                      className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove frame"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Clear Bag / Continue Shopping actions */}
            <div className="flex justify-between items-center pt-2 text-xs">
              <Link to="/shop" className="text-burgundy font-semibold hover:underline flex items-center gap-1">
                ← Continue Browsing Atelier
              </Link>
              <button onClick={clearCart} className="text-charcoal-muted hover:text-red-600 underline">
                Clear Shopping Bag
              </button>
            </div>

          </div>

          {/* Right Column: Coupon & Order Summary */}
          <div className="lg:col-span-4 space-y-6" data-scroll-reveal="right">
            
            {/* Promo Code Box */}
            <div className="bg-white rounded-3xl p-6 border border-ivory-border shadow-sm space-y-4" data-scroll-reveal="right">
              <h3 className="font-serif text-lg font-bold text-burgundy flex items-center gap-2">
                <Tag className="w-4 h-4 text-champagne-dark" />
                Atelier Privilege Code
              </h3>

              {appliedOffer ? (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
                  <div className="text-xs">
                    <span className="font-mono font-bold text-emerald-900 block">{appliedOffer.code}</span>
                    <span className="text-emerald-700">{appliedOffer.title}</span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="p-1 text-emerald-800 hover:text-red-700"
                    title="Remove coupon"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. OFFER20"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      className="flex-1 px-3 py-2 bg-ivory rounded-xl text-xs border border-ivory-border focus:outline-none focus:border-burgundy font-mono uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-burgundy hover:bg-burgundy-light text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                    >
                      Apply
                    </button>
                  </div>

                  {couponMessage && (
                    <p className={`text-[11px] ${couponMessage.type === 'success' ? 'text-emerald-700' : 'text-red-600'}`}>
                      {couponMessage.text}
                    </p>
                  )}

                  {/* Available codes prompt */}
                  {availableOffers.length > 0 && (
                    <div className="pt-2 text-[11px] text-charcoal-muted">
                      <span>Available: </span>
                      {availableOffers.map((o) => (
                        <button
                          key={o.code}
                          type="button"
                          onClick={() => {
                            setCouponInput(o.code);
                            applyCoupon(o.code, availableOffers);
                          }}
                          className="font-mono text-burgundy underline mr-2 font-semibold"
                        >
                          {o.code}
                        </button>
                      ))}
                    </div>
                  )}
                </form>
              )}
            </div>

            {/* Order Cost Breakdown */}
            <div className="bg-white rounded-3xl p-6 border border-ivory-border shadow-sm space-y-4" data-scroll-reveal="right">
              <h3 className="font-serif text-lg font-bold text-burgundy">Order Summary</h3>

              <div className="space-y-2.5 text-xs text-charcoal-light">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-charcoal">{formatPrice(subtotal)}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Privilege Discount</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Insured Shipping</span>
                  <span>{shipping === 0 ? <strong className="text-emerald-700">FREE</strong> : formatPrice(shipping)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Estimated GST (Inclusive)</span>
                  <span>12% Included</span>
                </div>

                <div className="pt-3 border-t border-ivory-border flex justify-between items-baseline text-sm font-bold text-burgundy">
                  <span>Total Amount</span>
                  <span className="text-xl font-sans">{formatPrice(total)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="w-full py-3.5 bg-burgundy hover:bg-burgundy-light text-white font-semibold text-xs uppercase tracking-wider rounded-full shadow-luxury flex items-center justify-center gap-2 transition-all"
              >
                Proceed To Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Trust Assurances */}
            <div className="p-4 bg-ivory-light rounded-2xl border border-ivory-border text-xs text-charcoal-muted space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-champagne-dark shrink-0" />
                <span>Encrypted 256-Bit SSL Checkout</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-champagne-dark shrink-0" />
                <span>Dispatched Directly from Bilimora Atelier</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
