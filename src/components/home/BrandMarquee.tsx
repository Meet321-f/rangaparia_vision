import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Brand } from "../../types/database";
import { getBrandLogoUrl, BrandItem } from "../../lib/brandLogos";

interface BrandMarqueeProps {
  brands?: Brand[];
}

export const BrandMarquee: React.FC<BrandMarqueeProps> = () => {
  const [isPaused, setIsPaused] = useState(false);

  // Exactly 19 Frame Brands + 5 Lens Brands as requested
  const allAtelierBrands: BrandItem[] = [
    // 19 Frame Brands
    { id: 1, name: "Ray-Ban", slug: "ray-ban", is_lens_brand: false },
    { id: 2, name: "Vogue", slug: "vogue", is_lens_brand: false },
    {
      id: 3,
      name: "Royal Enfield",
      slug: "royal-enfield",
      is_lens_brand: false,
    },
    { id: 4, name: "Stepper", slug: "stepper", is_lens_brand: false },
    { id: 5, name: "Puma", slug: "puma", is_lens_brand: false },
    { id: 6, name: "Esprit", slug: "esprit", is_lens_brand: false },
    {
      id: 7,
      name: "Armani Exchange",
      slug: "armani-exchange",
      is_lens_brand: false,
    },
    {
      id: 8,
      name: "Emporio Armani",
      slug: "emporio-armani",
      is_lens_brand: false,
    },
    { id: 9, name: "Carrera", slug: "carrera", is_lens_brand: false },
    { id: 10, name: "Opium", slug: "opium", is_lens_brand: false },
    {
      id: 11,
      name: "Calvin Klein",
      slug: "calvin-klein",
      is_lens_brand: false,
    },
    { id: 12, name: "Fastrack", slug: "fastrack", is_lens_brand: false },
    { id: 13, name: "Titan", slug: "titan", is_lens_brand: false },
    { id: 14, name: "David Jones", slug: "david-jones", is_lens_brand: false },
    {
      id: 15,
      name: "Henry Jullien",
      slug: "henry-jullien",
      is_lens_brand: false,
    },
    { id: 16, name: "Laurel Dale", slug: "laurel-dale", is_lens_brand: false },
    { id: 17, name: "K&D", slug: "k-and-d", is_lens_brand: false },
    { id: 18, name: "Page 4", slug: "page-4", is_lens_brand: false },
    { id: 19, name: "Kynams", slug: "kynams", is_lens_brand: false },

    // 5 Premier Lens Brands
    { id: 20, name: "ZEISS", slug: "zeiss", is_lens_brand: true },
    { id: 21, name: "HOYA", slug: "hoya", is_lens_brand: true },
    { id: 22, name: "Essilor", slug: "essilor", is_lens_brand: true },
    {
      id: 23,
      name: "The Lens Theory",
      slug: "the-lens-theory",
      is_lens_brand: true,
    },
    { id: 24, name: "NOVA", slug: "nova", is_lens_brand: true },
  ];

  // Duplicate list twice for seamless, jitter-free infinite loop
  const loopList = [...allAtelierBrands, ...allAtelierBrands];

  return (
    <section
      className="brand-marquee-section bg-white border-y border-ivory-border py-8 overflow-hidden select-none"
      data-scroll-reveal="fade"
      aria-label="19 Iconic Frames & 5 Precision Optical Lenses"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="marquee-container w-full overflow-hidden flex">
        <div
          className="marquee-track flex items-center whitespace-nowrap will-change-transform"
          id="brandMarqueeTrack"
          style={{
            animationPlayState: isPaused ? "paused" : "running",
            cursor: "pointer",
          }}
        >
          {loopList.map((brand, idx) => {
            const logoUrl = getBrandLogoUrl(brand);

            return (
              <div
                key={`${brand.slug}-${idx}`}
                className="marquee-item inline-flex items-center justify-center px-9 transition-transform hover:scale-105"
              >
                <Link
                  to={
                    brand.is_lens_brand
                      ? `/shop?type=Optical+Lenses`
                      : `/shop?brand=${encodeURIComponent(brand.slug)}`
                  }
                  title={`${brand.name} - ${brand.is_lens_brand ? "Precision Lens" : "Designer Eyewear"}`}
                  className="flex items-center gap-2 group"
                >
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={brand.name}
                      className="marquee-brand-img h-11 w-auto object-contain transition-all duration-300 opacity-80 group-hover:opacity-100"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const fallback =
                          e.currentTarget.parentElement?.querySelector(
                            ".marquee-brand-text",
                          );
                        if (fallback)
                          (fallback as HTMLElement).style.display =
                            "inline-block";
                      }}
                    />
                  ) : null}
                  <span
                    className="marquee-brand-text font-serif text-lg font-bold tracking-widest text-burgundy uppercase transition-colors group-hover:text-champagne-dark"
                    style={{ display: logoUrl ? "none" : "inline-block" }}
                  >
                    {brand.name}
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
