import React from "react";
import { Link } from "react-router-dom";

export const FrameShapeSection: React.FC = () => {
  const frameShapes = [
    {
      id: "rectangular",
      name: "Rectangular",
      filter: "Rectangle",
      image: "assets/images/shep/Rectangular.jpg",
    },
    {
      id: "square",
      name: "Square",
      filter: "Square",
      image: "assets/images/shep/Square.jpg",
    },
    {
      id: "round",
      name: "Round",
      filter: "Round",
      image: "assets/images/shep/Round.jpg",
    },
    {
      id: "oval",
      name: "Oval",
      filter: "Oval",
      image: "assets/images/shep/Oval.jpg",
    },
    {
      id: "cat-eye",
      name: "Cat-Eye",
      filter: "Cat Eye",
      image: "assets/images/shep/cat-eye.jpg",
    },
    {
      id: "aviator",
      name: "Aviator",
      filter: "Aviator",
      image: "assets/images/shep/Aviator.jpg",
    },
    {
      id: "browline",
      name: "Browline / Clubmaster",
      filter: "Browline",
      image: "assets/images/shep/browline-clubmaster.jpg",
    },
    {
      id: "geometric",
      name: "Geometric / Hexagonal",
      filter: "Geometric",
      image: "assets/images/shep/geometric-hexagonal.jpg",
    },
  ];

  return (
    <section
      className="frame-shape-section"
      id="frameShapeSection"
      aria-label="Find Your Frame Shape"
    >
      {/* Top-Right Organic Curved Burgundy Ribbon with Champagne Gold Accent */}
      <div className="shape-bg-top-curve-wrap" aria-hidden="true">
        <svg
          className="shape-bg-top-curve"
          viewBox="0 0 520 380"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient
              id="shapeTopGrad1"
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#4A1827" />
              <stop offset="55%" stopColor="#38101C" />
              <stop offset="100%" stopColor="#240710" />
            </linearGradient>
            <linearGradient
              id="shapeTopGrad2"
              x1="100%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#310D17" />
              <stop offset="100%" stopColor="#4A1827" />
            </linearGradient>
          </defs>
          {/* Background folded wave layer */}
          <path
            d="M120 0 C240 60 380 130 520 220 L520 0 Z"
            fill="url(#shapeTopGrad2)"
            opacity="0.6"
          />
          {/* Foreground sweep */}
          <path
            d="M180 0 C270 80 390 180 520 320 L520 0 Z"
            fill="url(#shapeTopGrad1)"
          />
          {/* Champagne gold contour lines */}
          <path
            d="M180 0 C270 80 390 180 520 320"
            stroke="#C7A98A"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M120 0 C240 60 380 130 520 220"
            stroke="#C7A98A"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.45"
          />
        </svg>
      </div>

      <div className="container shape-section-container">
        {/* Section Header (Centered) */}
        <div className="shape-section-header" data-scroll-reveal="up">
          <div className="shape-eyebrow-container">
            <span className="shape-eyebrow-line"></span>
            <span className="shape-eyebrow">Discover your perfect look</span>
            <span className="shape-eyebrow-line"></span>
          </div>
          <h2 className="shape-main-title">Find Your Frame Shape</h2>
          <p className="shape-main-subtitle">
            Different faces, different styles. Explore frame shapes that match
            your personality and bring out your best look.
          </p>
        </div>

        {/* 8 3D Shape Cards Grid (4 columns x 2 rows) */}
        <div className="shape-cards-grid" data-reveal-stagger>
          {frameShapes.map((shape) => (
            <Link
              key={shape.id}
              to={`/shop?shape=${encodeURIComponent(shape.filter)}`}
              className="shape-card-3d"
              data-scroll-reveal="3d"
              aria-label={`Explore ${shape.name} frames`}
            >
              <div className="shape-card-surface">
                <div className="shape-card-media-wrap">
                  <img
                    src={`/${shape.image}`}
                    alt={`${shape.name} Eyewear Shape`}
                    className="shape-card-img"
                    loading="lazy"
                  />
                </div>
                <div className="shape-card-bottom-bar">
                  <span className="shape-card-name">{shape.name}</span>
                  <span className="shape-card-arrow-circle" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      width="13"
                      height="13"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                    >
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Centered CTA Button */}
        <div className="shape-cta-wrapper" data-scroll-reveal="zoom">
          <Link
            to="/shop"
            className="shape-cta-btn"
            data-magnetic
            aria-label="View all frame shapes in shop"
          >
            <span>View all shapes</span>
            <svg
              viewBox="0 0 24 24"
              width="15"
              height="15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              aria-hidden="true"
            >
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </Link>
        </div>
      </div>

      {/* Bottom Flowing Burgundy Wave with Champagne Gold Crest */}
      <div className="shape-bg-bottom-wave-wrap" aria-hidden="true">
        <svg
          className="shape-bg-bottom-wave"
          viewBox="0 0 1440 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient
              id="shapeBottomGrad1"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#4A1827" />
              <stop offset="35%" stopColor="#551C2D" />
              <stop offset="75%" stopColor="#3A101C" />
              <stop offset="100%" stopColor="#240710" />
            </linearGradient>
            <linearGradient
              id="shapeBottomGrad2"
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#2A0A13" />
              <stop offset="60%" stopColor="#3D121F" />
              <stop offset="100%" stopColor="#4A1827" />
            </linearGradient>
          </defs>
          {/* Deep folded shadow curve */}
          <path
            d="M0 140 C280 65 600 190 980 110 C1180 65 1340 90 1440 120 L1440 240 L0 240 Z"
            fill="url(#shapeBottomGrad2)"
            opacity="0.65"
          />
          {/* Main flowing ribbon curve */}
          <path
            d="M0 160 C240 75 540 180 920 100 C1140 52 1320 75 1440 92 L1440 240 L0 240 Z"
            fill="url(#shapeBottomGrad1)"
          />
          {/* Champagne gold contour lines */}
          <path
            d="M0 160 C240 75 540 180 920 100 C1140 52 1320 75 1440 92"
            stroke="#C7A98A"
            strokeWidth="2.2"
            opacity="0.85"
          />
          <path
            d="M0 180 C280 115 560 195 940 125 C1160 85 1340 100 1440 112"
            stroke="#C7A98A"
            strokeWidth="1"
            strokeDasharray="8 6"
            opacity="0.35"
          />
        </svg>
      </div>
    </section>
  );
};
