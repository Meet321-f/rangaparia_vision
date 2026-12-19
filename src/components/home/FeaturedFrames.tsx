import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../../types/database';
import { ProductCard } from '../product/ProductCard';

interface FeaturedFramesProps {
  products: Product[];
}

export const FeaturedFrames: React.FC<FeaturedFramesProps> = ({ products }) => {
  const featured = products.slice(0, 8);

  return (
    <section className="featured-frames-section" id="featuredFramesSection" aria-label="Featured Frames">
      <div className="container">
        <div className="featured-header" data-scroll-reveal="up">
          <div className="featured-header-content">
            <span className="featured-eyebrow">CURATED COLLECTION</span>
            <h2 className="featured-title">Featured Frames</h2>
            <p className="featured-subtitle">Discover eyewear designed for your style.</p>
          </div>
        </div>

        {featured.length > 0 ? (
          <>
            <div className="product-grid featured-product-grid" data-reveal-stagger>
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>

            <div className="featured-cta-wrapper" data-scroll-reveal="zoom">
              <Link
                to="/shop"
                className="featured-view-all-btn"
                data-magnetic
                aria-label="View All Products in Catalog"
              >
                <span>View All Products</span>
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </>
        ) : (
          <div className="featured-empty-state">
            <h3>No Featured Frames Currently Available</h3>
            <p>Our artisans are curating new silhouettes. Explore our complete catalog to discover iconic eyewear.</p>
            <Link to="/shop" className="btn btn-burgundy-outline" data-magnetic>View All Products</Link>
          </div>
        )}
      </div>
    </section>
  );
};

