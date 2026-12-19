import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Banner } from "../../types/database";
import { getAssetUrl } from "../../lib/utils";

interface HeroSliderProps {
  banners: Banner[];
  isMobileView?: boolean;
  onSwitchToVideo?: () => void;
}

interface SlideItem {
  id: number | string;
  title: string;
  subtitle?: string | null;
  image_path: string;
  image_url?: string | null;
  target_url?: string | null;
  link_url?: string | null;
  button_text?: string | null;
  is_signature_welcome?: boolean;
}

export const HeroSlider: React.FC<HeroSliderProps> = ({
  banners,
  isMobileView = false,
  onSwitchToVideo,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const signatureMobileSlide: SlideItem = {
    id: "welcome-atelier",
    subtitle: "WELCOME TO",
    title: "RANGPARIA VISION",
    image_path: "/assets/images/products/product_1_main.jpg",
    target_url: "/shop",
    button_text: "EXPLORE COLLECTION",
    is_signature_welcome: true,
  };

  const defaultSlides: SlideItem[] = isMobileView
    ? [
        signatureMobileSlide,
        {
          id: "default-2",
          subtitle: "RANGPARIA VISION",
          title: "See the World in Style",
          image_path: "/uploads/banners/rp_6acf59a9e279c1.15679377.png",
          target_url: "/shop",
          button_text: "EXPLORE COLLECTION",
        },
        {
          id: "default-3",
          subtitle: "CERTIFIED OPTOMETRY",
          title: "Your Vision Deserves the Best Care",
          image_path: "/uploads/banners/rp_6acf5a45367355.42539716.png",
          target_url: "/appointment",
          button_text: "BOOK EYE CHECK-UP",
        },
      ]
    : [
        {
          id: 1,
          title: "Rangparia Vision Atelier",
          image_path: "assets/images/banners/hero_slide_1.svg",
          target_url: "/shop",
        },
        {
          id: 2,
          title: "Curated Designer Eyewear",
          image_path: "assets/images/banners/hero_slide_2.svg",
          target_url: "/shop",
        },
      ];

  const slides: SlideItem[] =
    banners.length > 0
      ? isMobileView
        ? [signatureMobileSlide, ...banners.slice(0, 2)]
        : banners
      : defaultSlides;

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [slides.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        setCurrentIndex((prev) => (prev + 1) % slides.length);
      } else {
        setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
      }
    }
    touchStartX.current = null;
  };

  return (
    <section
      className={`hero-slider-section ${isMobileView ? "mobile-hero-banner-mode" : ""}`}
      id="heroSliderSection"
      aria-label="Featured Collections Carousel"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="hero-slider-track"
        id="heroSliderTrack"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {slides.map((banner, index) => {
          const imgUrl = getAssetUrl(banner.image_url || banner.image_path);
          const rawTarget = banner.target_url || banner.link_url || "/shop";
          const targetUrl = rawTarget.startsWith("/")
            ? rawTarget
            : `/${rawTarget.replace(".php", "")}`;

          if (banner.is_signature_welcome) {
            return (
              <div
                key={banner.id}
                className="hero-slide hero-slide-signature-luxury"
                data-slide-index={index}
              >
                <div className="hero-signature-bg" aria-hidden="true">
                  {/* Subtle sculpted luxury eyeglasses visual in deep burgundy studio light */}
                  <svg
                    className="hero-signature-glasses-svg"
                    viewBox="0 0 800 420"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <radialGradient id="WarmSpotlight" cx="50%" cy="48%" r="52%">
                        <stop offset="0%" stopColor="#9E5B48" stopOpacity="0.55" />
                        <stop offset="45%" stopColor="#581C26" stopOpacity="0.38" />
                        <stop offset="100%" stopColor="#1B0409" stopOpacity="0" />
                      </radialGradient>
                      <linearGradient id="TortoiseRim" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#B8866B" />
                        <stop offset="35%" stopColor="#5D2B22" />
                        <stop offset="70%" stopColor="#8E5640" />
                        <stop offset="100%" stopColor="#2A0E0C" />
                      </linearGradient>
                      <linearGradient id="LensSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FCEAD8" stopOpacity="0.38" />
                        <stop offset="45%" stopColor="#C78E70" stopOpacity="0.18" />
                        <stop offset="100%" stopColor="#2A0810" stopOpacity="0.25" />
                      </linearGradient>
                    </defs>
                    <ellipse cx="400" cy="200" rx="370" ry="185" fill="url(#WarmSpotlight)" />
                    {/* Left Temple */}
                    <path
                      d="M125 140 L215 95"
                      stroke="url(#TortoiseRim)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                    {/* Right Temple */}
                    <path
                      d="M675 95 L560 155"
                      stroke="url(#TortoiseRim)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      opacity="0.7"
                    />
                    {/* Eyeglasses Frame Group */}
                    <g transform="rotate(-7 400 185)">
                      {/* Left Lens */}
                      <rect
                        x="130"
                        y="95"
                        width="235"
                        height="175"
                        rx="58"
                        fill="url(#LensSheen)"
                        stroke="url(#TortoiseRim)"
                        strokeWidth="16"
                      />
                      {/* Right Lens */}
                      <rect
                        x="435"
                        y="95"
                        width="235"
                        height="175"
                        rx="58"
                        fill="url(#LensSheen)"
                        stroke="url(#TortoiseRim)"
                        strokeWidth="16"
                      />
                      {/* Bridge */}
                      <path
                        d="M365 152 Q400 128 435 152"
                        stroke="url(#TortoiseRim)"
                        strokeWidth="15"
                        strokeLinecap="round"
                        fill="none"
                      />
                      {/* Hinge pins */}
                      <ellipse cx="148" cy="128" rx="9" ry="4" fill="#E5C3A6" />
                      <ellipse cx="652" cy="128" rx="9" ry="4" fill="#E5C3A6" />
                      {/* Ray-Ban style subtle script signature on left lens */}
                      <text
                        x="172"
                        y="148"
                        fill="#F5E1CE"
                        opacity="0.75"
                        fontFamily="Georgia, serif"
                        fontStyle="italic"
                        fontSize="20"
                        transform="rotate(-12 172 148)"
                      >
                        Ray-Ban
                      </text>
                      {/* Diagonal light reflection */}
                      <path
                        d="M180 250 L290 110 M485 250 L595 110"
                        stroke="#FFF5EB"
                        strokeWidth="22"
                        strokeLinecap="round"
                        opacity="0.16"
                      />
                    </g>
                  </svg>
                </div>

                <div className="hero-signature-overlay">
                  <span className="hero-signature-eyebrow">
                    {banner.subtitle || "WELCOME TO"}
                  </span>
                  <h2 className="hero-signature-title">
                    {banner.title || "RANGPARIA VISION"}
                  </h2>
                  <Link to={targetUrl} className="hero-signature-cta">
                    <span>{banner.button_text || "EXPLORE COLLECTION"}</span>
                    <svg
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    >
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </div>
              </div>
            );
          }

          return (
            <div
              key={banner.id}
              className="hero-slide"
              data-slide-index={index}
            >
              <Link
                to={targetUrl}
                className="hero-slide-link"
                aria-label={banner.title}
              >
                <img
                  src={imgUrl}
                  alt={banner.title}
                  className="hero-slide-img"
                  loading={index === 0 ? "eager" : "lazy"}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      "/assets/images/banners/hero_slide_1.svg";
                  }}
                />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Manual Accessible Navigation Arrows */}
      <button
        type="button"
        className="slider-arrow prev"
        id="heroPrevBtn"
        aria-label="Previous Slide"
        onClick={() =>
          setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)
        }
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
      </button>

      <button
        type="button"
        className="slider-arrow next"
        id="heroNextBtn"
        aria-label="Next Slide"
        onClick={() => setCurrentIndex((prev) => (prev + 1) % slides.length)}
      >
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
      </button>

      {/* Small Pagination Indicators */}
      <div
        className="slider-pagination"
        role="tablist"
        aria-label="Slide Selection"
      >
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            className={`pagination-dot ${index === currentIndex ? "active" : ""}`}
            data-slide-index={index}
            role="tab"
            aria-selected={index === currentIndex}
            aria-label={`Slide ${index + 1}`}
            onClick={() => setCurrentIndex(index)}
          />
        ))}
      </div>

      {/* Video switch button */}
      {onSwitchToVideo && (
        <button
          onClick={onSwitchToVideo}
          style={{
            position: "absolute",
            bottom: "1rem",
            right: "1.5rem",
            zIndex: 10,
            padding: "0.45rem 1rem",
            backgroundColor: "rgba(74, 24, 39, 0.85)",
            border: "1px solid var(--color-champagne)",
            color: "var(--color-champagne)",
            borderRadius: "9999px",
            fontSize: "0.75rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Cinematic Video Mode
        </button>
      )}
    </section>
  );
};
