import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, Offer } from '../types/database';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  discount: number;
  appliedOffer: Offer | null;
  applyCoupon: (code: string, availableOffers: Offer[]) => { success: boolean; message: string };
  removeCoupon: () => void;
  shipping: number;
  total: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('rangparia_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(() => {
    try {
      const saved = localStorage.getItem('rangparia_applied_offer');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('rangparia_cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (appliedOffer) {
      localStorage.setItem('rangparia_applied_offer', JSON.stringify(appliedOffer));
    } else {
      localStorage.removeItem('rangparia_applied_offer');
    }
  }, [appliedOffer]);

  const addToCart = (product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product_id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product_id: product.id, product, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: number) => {
    setItems((prev) => prev.filter((item) => item.product_id !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedOffer(null);
  };

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce((sum, item) => {
    const itemPrice = item.product.discount_price ?? item.product.price;
    return sum + Number(itemPrice) * item.quantity;
  }, 0);

  let discount = 0;
  if (appliedOffer && subtotal >= appliedOffer.min_order_amount) {
    if (appliedOffer.discount_type === 'percentage') {
      discount = (subtotal * appliedOffer.discount_value) / 100;
    } else {
      discount = appliedOffer.discount_value;
    }
  }

  // Free shipping on orders over ₹1500, else ₹150
  const shipping = subtotal > 1500 || items.length === 0 ? 0 : 150;
  const total = Math.max(0, subtotal - discount + shipping);

  const applyCoupon = (code: string, availableOffers: Offer[]) => {
    const cleanCode = code.trim().toUpperCase();
    const offer = availableOffers.find(
      (o) => o.code.toUpperCase() === cleanCode && o.is_active
    );
    if (!offer) {
      return { success: false, message: 'Invalid or expired promotional code.' };
    }
    if (subtotal < offer.min_order_amount) {
      return {
        success: false,
        message: `Requires minimum cart value of ₹${offer.min_order_amount}.`,
      };
    }
    setAppliedOffer(offer);
    return { success: true, message: `Coupon '${offer.code}' applied successfully!` };
  };

  const removeCoupon = () => {
    setAppliedOffer(null);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
        discount,
        appliedOffer,
        applyCoupon,
        removeCoupon,
        shipping,
        total,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
