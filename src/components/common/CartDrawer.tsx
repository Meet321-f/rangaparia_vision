import React from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getAssetUrl, formatPrice } from '../../lib/utils';

export const CartDrawer: React.FC = () => {
  const { 
    items, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart, 
    subtotal, 
    discount, 
    shipping, 
    total 
  } = useCart();

  if (!isCartOpen) return null;

  const freeShippingThreshold = 1500;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-burgundy-dark/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-ivory-light shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="px-6 py-5 bg-burgundy text-ivory-light flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-champagne" />
              <h2 className="font-serif text-xl font-bold tracking-wide">Your Eyewear Atelier Bag</h2>
            </div>
            <button 
              onClick={() => setIsCartOpen(false)}
              className="p-1 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="bg-ivory px-6 py-3 border-b border-ivory-border">
            {subtotal >= freeShippingThreshold ? (
              <p className="text-xs font-semibold text-emerald-800">
                🎉 Congratulations! You have unlocked Free Insured Delivery!
              </p>
            ) : (
              <div>
                <p className="text-xs text-charcoal mb-1">
                  Add <span className="font-semibold text-burgundy">{formatPrice(freeShippingThreshold - subtotal)}</span> more for Free Delivery
                </p>
                <div className="w-full bg-ivory-border h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-champagne h-full transition-all duration-300" 
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 bg-burgundy/5 rounded-full flex items-center justify-center mx-auto text-burgundy">
                  <ShoppingBag className="w-8 h-8 opacity-40" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-charcoal">Your bag is currently empty</h3>
                <p className="text-xs text-charcoal-muted max-w-xs mx-auto">
                  Explore our curated luxury sunglasses and optical frames from Ray-Ban, Stepper, and Vogue.
                </p>
                <Link
                  to="/shop"
                  onClick={() => setIsCartOpen(false)}
                  className="inline-block bg-burgundy text-ivory-light px-6 py-2.5 rounded-full text-xs font-semibold hover:bg-burgundy-light transition-all shadow-md"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              items.map((item) => {
                const price = item.product.discount_price ?? item.product.price;
                return (
                  <div 
                    key={item.product_id}
                    className="flex gap-4 p-3 bg-white rounded-xl border border-ivory-border shadow-sm hover:shadow-md transition-shadow"
                  >
                    <img 
                      src={getAssetUrl(item.product.primary_image)} 
                      alt={item.product.name}
                      className="w-20 h-20 object-contain bg-ivory/50 rounded-lg p-1 shrink-0" 
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-burgundy truncate">{item.product.name}</h4>
                      <p className="text-[11px] text-charcoal-muted">SKU: {item.product.sku}</p>
                      <div className="text-xs font-bold text-charcoal mt-1">
                        {formatPrice(price)}
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border border-ivory-border rounded-lg bg-ivory-light">
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                            className="p-1 hover:bg-burgundy/10 text-burgundy transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-charcoal">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                            className="p-1 hover:bg-burgundy/10 text-burgundy transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.product_id)}
                          className="text-red-500 hover:text-red-700 p-1 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Drawer Footer with Calculations & Checkout */}
          {items.length > 0 && (
            <div className="p-6 bg-ivory border-t border-ivory-border space-y-3">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-charcoal-light">
                  <span>Subtotal</span>
                  <span className="font-semibold text-charcoal">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Discount Applied</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-charcoal-light">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? <span className="text-emerald-700 font-semibold">FREE</span> : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-burgundy pt-2 border-t border-ivory-border">
                  <span>Estimated Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  to="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full text-center py-2.5 border border-burgundy text-burgundy font-semibold text-xs rounded-full hover:bg-burgundy hover:text-white transition-all"
                >
                  View Full Bag
                </Link>
                <Link
                  to="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full text-center py-2.5 bg-burgundy text-ivory font-semibold text-xs rounded-full hover:bg-burgundy-light flex items-center justify-center gap-1.5 shadow-md transition-all"
                >
                  Checkout <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
