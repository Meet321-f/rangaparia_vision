import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Glasses, Eye, ShoppingBag, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { itemCount } = useCart();
  const { user } = useAuth();

  const pathname = location.pathname;

  // Hide on admin terminal or standalone auth screens
  if (
    pathname.startsWith('/admin') ||
    ['/login', '/signup', '/register', '/forgot-password', '/reset-password'].includes(pathname)
  ) {
    return null;
  }

  const isHome = pathname === '/';
  const isShop = pathname.startsWith('/shop') || pathname.startsWith('/product');
  const isAppointment = pathname.startsWith('/appointment');
  const isCart = pathname.startsWith('/cart') || pathname.startsWith('/checkout');
  const isProfile = pathname.startsWith('/profile') || pathname.startsWith('/orders') || pathname.startsWith('/wishlist');

  return (
    <nav
      aria-label="Mobile Bottom App Navigation"
      className="fixed bottom-0 inset-x-0 z-50 md:hidden bg-white/95 backdrop-blur-xl border-t border-ivory-border shadow-[0_-8px_30px_rgba(74,14,23,0.12)] px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-16 max-w-md mx-auto">
        {/* 1. Home */}
        <Link
          to="/"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            isHome ? 'text-burgundy font-bold' : 'text-charcoal-muted hover:text-burgundy'
          }`}
        >
          <Home className={`w-5 h-5 ${isHome ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
          <span className="text-[10px] tracking-tight">Home</span>
          {isHome && <span className="w-1 h-1 rounded-full bg-burgundy mt-0.5" />}
        </Link>

        {/* 2. Shop Catalog */}
        <Link
          to="/shop"
          className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            isShop ? 'text-burgundy font-bold' : 'text-charcoal-muted hover:text-burgundy'
          }`}
        >
          <Glasses className={`w-5 h-5 ${isShop ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
          <span className="text-[10px] tracking-tight">Shop</span>
          {isShop && <span className="w-1 h-1 rounded-full bg-burgundy mt-0.5" />}
        </Link>

        {/* 3. Center Elevated Button: Book Eye Test */}
        <div className="flex flex-col items-center justify-center -mt-6">
          <Link
            to="/appointment"
            aria-label="Book Certified Eye Test"
            className={`w-12 h-12 rounded-full flex items-center justify-center shadow-luxury-lg border-2 transition-transform active:scale-95 ${
              isAppointment
                ? 'bg-champagne text-burgundy-deep border-burgundy'
                : 'bg-gradient-to-tr from-burgundy-deep via-burgundy to-burgundy-light text-champagne-light border-champagne'
            }`}
          >
            <Eye className="w-5 h-5 stroke-[2.2]" />
          </Link>
          <span
            className={`text-[10px] mt-0.5 tracking-tight ${
              isAppointment ? 'text-burgundy font-bold' : 'text-burgundy font-semibold'
            }`}
          >
            Eye Test
          </span>
        </div>

        {/* 4. Shopping Bag with Live Badge */}
        <Link
          to="/cart"
          className={`relative flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            isCart ? 'text-burgundy font-bold' : 'text-charcoal-muted hover:text-burgundy'
          }`}
        >
          <div className="relative">
            <ShoppingBag className={`w-5 h-5 ${isCart ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-burgundy text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                {itemCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">Bag</span>
          {isCart && <span className="w-1 h-1 rounded-full bg-burgundy mt-0.5" />}
        </Link>

        {/* 5. Client Dossier / Profile */}
        <Link
          to={user ? '/profile' : '/login'}
          className={`flex flex-col items-center justify-center gap-0.5 py-1 transition-colors ${
            isProfile ? 'text-burgundy font-bold' : 'text-charcoal-muted hover:text-burgundy'
          }`}
        >
          <User className={`w-5 h-5 ${isProfile ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
          <span className="text-[10px] tracking-tight">{user ? 'Profile' : 'Sign In'}</span>
          {isProfile && <span className="w-1 h-1 rounded-full bg-burgundy mt-0.5" />}
        </Link>
      </div>
    </nav>
  );
};

