import React from "react";
import { Link } from "react-router-dom";
import { Brand } from "../../types/database";
import {
  getBrandLogoUrl,
  ROW_1_PREMIUM_EYEWEAR,
  ROW_2_QUALITY_LENS,
  ROW_3_EXPLORE_MORE,
  BrandItem,
} from "../../lib/brandLogos";

interface AnimatedBrandTierProps {
  brands: Brand[];
}

export const AnimatedBrandTier: React.FC<AnimatedBrandTierProps> = ({
  brands,
}) => {
  const brandsBySlug = React.useMemo(() => {
    const map = new Map<string, Brand>();
    brands.forEach((b) => {
      if (b.slug) map.set(b.slug.toLowerCase(), b);
    });
    return map;
  }, [brands]);

  // Combine database data with our curated list
  const resolveTierBrands = (defaults: BrandItem[]): BrandItem[] => {
    return defaults.map((item) => {
      const dbBrand = brandsBySlug.get(item.slug.toLowerCase());
      return {
        ...item,
        name: dbBrand?.name || item.name,
        logo: dbBrand?.logo || item.logo || null,
        description: dbBrand?.description || item.description || null,
      };
    });
  };

  const row1Brands = resolveTierBrands(ROW_1_PREMIUM_EYEWEAR);
  const row2Brands = resolveTierBrands(ROW_2_QUALITY_LENS);
  const row3Brands = resolveTierBrands(ROW_3_EXPLORE_MORE);

  // Multiply cards to guarantee seamless infinite loop across large screens
  const buildLoopSequence = (items: BrandItem[]): BrandItem[] => {
    let loop = [...items];
    while (loop.length < 10 && items.length > 0) {
      loop = loop.concat(items);
    }
    return loop;
  };

  const renderTier = (
    tierBrands: BrandItem[],
    tierClass: string,
    tiltClass: string,
    moveClass: string,
    pillTitle: string,
    isLens = false,
  ) => {
    const sequence = buildLoopSequence(tierBrands);

    const revealDir = moveClass.includes("brands-move-left") ? "right" : "left";

    return (
      <div className={`brands-tier-block ${tierClass}`} data-scroll-reveal={revealDir}>
        <div className="brands-tier-label-wrap">
          <span className="brands-tier-pill">
            <svg
              viewBox="0 0 24 24"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
            {pillTitle}
          </span>
        </div>

        <div className={`brands-tilt-strip ${tiltClass}`}>
          <div
            className="brands-marquee-viewport"
            tabIndex={0}
            aria-label={`${pillTitle} Carousel`}
          >
            <div className={`brands-marquee-track ${moveClass}`}>
              {/* Sequence Set 1 */}
              <div className="brands-marquee-group">
                {sequence.map((brand, idx) => {
                  const logoUrl = getBrandLogoUrl(brand);
                  const targetUrl = isLens
                    ? `/shop?type=${encodeURIComponent("Contact Lenses")}`
                    : `/shop?brand=${encodeURIComponent(brand.slug)}`;

                  return (
                    <Link
                      key={`tier1-${brand.slug}-${idx}`}
                      to={targetUrl}
                      className="brand-logo-card"
                      title={`Explore ${brand.name} at Rangparia Vision`}
                      aria-label={`Explore ${brand.name}`}
                    >
                      <div className="brand-card-inner">
                        {logoUrl ? (
                          <img
                            src={logoUrl}
                            alt={`${brand.name} Logo`}
                            loading="lazy"
                            className="brand-card-logo"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              const fallback =
                                e.currentTarget.parentElement?.querySelector(
                                  ".brand-card-text-fallback",
                                );
                              if (fallback)
                                (fallback as HTMLElement).style.display =
                                  "block";
                            }}
                          />
                        ) : null}
                        <span
                          className="brand-card-text-fallback"
                          style={{
                            display: logoUrl ? "none" : "block",
                            fontFamily: "var(--font-serif)",
                            fontSize: "1.05rem",
                            fontWeight: 700,
                            color: "var(--color-burgundy)",
                            letterSpacing: "0.04em",
                            textAlign: "center",
                            textTransform: "uppercase",
                          }}
                        >
                          {brand.name}
                        </span>
                      </div>
                      <span className="brand-card-hover-hint">
                        {isLens ? "Explore Lenses â†’" : "Explore Frames â†’"}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Sequence Set 2 (Identical Duplicate for Seamless Infinite Loop) */}
              <div className="brands-marquee-group" aria-hidden="true">
                {sequence.map((brand, idx) => {
                  const logoUrl = getBrandLogoUrl(brand);
                  const targetUrl = isLens
                    ? `/shop?type=${encodeURIComponent("Contact Lenses")}`
                    : `/shop?brand=${encodeURIComponent(brand.slug)}`;

                  return (
                    <Link
                      key={`tier2-${brand.slug}-${idx}`}
                      to={targetUrl}
                      className="brand-logo-card"
                      tabIndex={-1}
                    >
                      <div className="brand-card-inner">
                        {logoUrl ? (
                          <img
                            src={logoUrl}
                            alt=""
                            loading="lazy"
                            className="brand-card-logo"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                              const fallback =
                                e.currentTarget.parentElement?.querySelector(
                                  ".brand-card-text-fallback",
                                );
                              if (fallback)
                                (fallback as HTMLElement).style.display =
                                  "block";
                            }}
                          />
                        ) : null}
                        <span
                          className="brand-card-text-fallback"
                          style={{
                            display: logoUrl ? "none" : "block",
                            fontFamily: "var(--font-serif)",
                            fontSize: "1.05rem",
                            fontWeight: 700,
                            color: "var(--color-burgundy)",
                            letterSpacing: "0.04em",
                            textAlign: "center",
                            textTransform: "uppercase",
                          }}
                        >
                          {brand.name}
                        </span>
                      </div>
                      <span className="brand-card-hover-hint">
                        {isLens ? "Explore Lenses â†’" : "Explore Frames â†’"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      className="animated-brands-section"
      id="animatedBrandsSection"
      aria-label="Curated Eyewear & Lens Brands"
    >
      <div className="container">
        <div className="animated-brands-header" data-scroll-reveal="up">
          <span className="section-tag dark">WORLD-CLASS OPTICAL PARTNERS</span>
          <h2 className="animated-brands-title">
            Our Certified Brand Portfolio
          </h2>
          <p className="animated-brands-subtitle">
            From French and Italian luxury eyewear ateliers to German precision
            ophthalmic lens laboratories, explore our curated global brand
            portfolio.
          </p>
        </div>
      </div>

      <div className="brands-multi-tier-container">
        {renderTier(
          row1Brands,
          "brands-tier-1",
          "brands-tilt-neg",
          "brands-move-right",
          "Premium Eyewear Brands",
        )}
        {renderTier(
          row2Brands,
          "brands-tier-2",
          "brands-tilt-pos",
          "brands-move-left",
          "Quality Lens Brands",
          true,
        )}
        {renderTier(
          row3Brands,
          "brands-tier-3",
          "brands-tilt-neg-subtle",
          "brands-move-right brands-speed-alt",
          "Explore More Brands",
        )}
      </div>

      <div
        className="brands-footer-cta container text-center"
        data-scroll-reveal="zoom"
        style={{ marginTop: "2.5rem", textAlign: "center" }}
      >
        <Link to="/shop" className="btn btn-burgundy-outline" data-magnetic>
          <span>View Complete Brand Directory &rarr;</span>
        </Link>
      </div>
    </section>
  );
};
