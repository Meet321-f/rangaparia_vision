import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface BackButtonProps {
  label?: string;
  fallbackPath?: string;
  className?: string;
  variant?: 'light' | 'dark' | 'floating' | 'subtle';
}

export const BackButton: React.FC<BackButtonProps> = ({
  label = 'Back',
  fallbackPath = '/',
  className = '',
  variant = 'subtle'
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Do not show back button on homepage
  if (location.pathname === '/') {
    return null;
  }

  const handleBack = () => {
    // If there is browser history within this session, go back; otherwise go to fallbackPath
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallbackPath);
    }
  };

  const variantStyles = {
    subtle: 'bg-white/80 hover:bg-white text-charcoal border border-ivory-border shadow-luxury-sm hover:shadow-luxury backdrop-blur-md',
    light: 'bg-ivory hover:bg-ivory-warm text-burgundy border border-ivory-border shadow-sm',
    dark: 'bg-[#2D0F18] hover:bg-[#4A1827] text-champagne border border-champagne/30 shadow-lg',
    floating: 'fixed top-24 left-6 z-40 bg-white/90 hover:bg-white text-burgundy border border-ivory-border shadow-luxury hover:scale-105 backdrop-blur-md'
  };

  return (
    <button
      onClick={handleBack}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-200 cursor-pointer group ${variantStyles[variant]} ${className}`}
      aria-label="Navigate back"
      title="Return to previous screen"
    >
      <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1 text-burgundy shrink-0" />
      <span>{label}</span>
    </button>
  );
};
