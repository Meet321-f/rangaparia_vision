import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { ProductCard } from '../components/product/ProductCard';
import { Heart, ArrowRight } from 'lucide-react';

export const Wishlist: React.FC = () => {
  const { items, clearWishlist } = useWishlist();

  return (
    <div className="bg-ivory min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4" data-scroll-reveal="up">
          <div>
            <span className="text-xs uppercase tracking-wider text-champagne-dark font-bold">Curated Selection</span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">Your Atelier Wishlist</h1>
            <p className="text-xs text-charcoal-muted mt-1">{items.length} saved eyewear frames</p>
          </div>

          {items.length > 0 && (
            <button
              onClick={clearWishlist}
              className="text-xs text-charcoal-muted hover:text-red-700 underline"
            >
              Clear Entire Wishlist
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-ivory-border space-y-4 max-w-lg mx-auto" data-scroll-reveal="zoom">
            <div className="w-16 h-16 bg-burgundy/5 rounded-full flex items-center justify-center mx-auto text-burgundy">
              <Heart className="w-8 h-8 opacity-40" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-burgundy">No Saved Eyewear Yet</h3>
            <p className="text-xs text-charcoal-muted">
              Tap the heart icon on any frame in our catalog to save it to your personal fitting shortlist.
            </p>
            <div className="pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-burgundy text-white rounded-full text-xs font-semibold hover:bg-burgundy-light shadow-md"
              >
                Browse Eyewear <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6" data-reveal-stagger>
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
