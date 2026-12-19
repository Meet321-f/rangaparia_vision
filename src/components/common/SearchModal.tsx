import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Glasses } from 'lucide-react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
      onClose();
    }
  };

  const popularSearches = [
    'Ray-Ban Aviator',
    'Clubmaster',
    'Titanium Eyeglasses',
    'Round Polarized',
    'ZEISS BlueProtect',
    'Cat-Eye Frames',
    'Men Sunglasses'
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20">
      <div 
        className="fixed inset-0 bg-burgundy-dark/70 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      <div className="relative max-w-2xl mx-auto bg-ivory-light rounded-2xl shadow-luxury border border-champagne/30 overflow-hidden animate-slide-up">
        
        {/* Search Bar Input */}
        <form onSubmit={handleSearch} className="relative border-b border-ivory-border">
          <Search className="absolute left-5 top-5 w-6 h-6 text-burgundy" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search frames, sunglasses, models (e.g. Ray-Ban, Aviator)..."
            className="w-full pl-14 pr-12 py-5 bg-transparent text-charcoal placeholder-charcoal-muted focus:outline-none text-base sm:text-lg font-medium"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 p-2 text-charcoal-muted hover:text-burgundy rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        {/* Quick Links & Suggestions */}
        <div className="p-6 space-y-4">
          <div>
            <h4 className="text-xs font-bold text-burgundy uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <Glasses className="w-3.5 h-3.5 text-champagne-dark" />
              Popular Atelier Searches
            </h4>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    navigate(`/shop?q=${encodeURIComponent(item)}`);
                    onClose();
                  }}
                  className="text-xs bg-ivory hover:bg-burgundy/10 text-charcoal hover:text-burgundy px-3.5 py-1.5 rounded-full border border-ivory-border transition-colors flex items-center gap-1"
                >
                  {item}
                  <ArrowRight className="w-3 h-3 opacity-40" />
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-ivory-border flex justify-between items-center text-xs text-charcoal-muted">
            <span>Press Enter to view all matching atelier frames</span>
            <button 
              onClick={() => { navigate('/shop'); onClose(); }}
              className="text-burgundy font-semibold hover:underline"
            >
              Browse Full Catalog
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
