import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Product } from "../../types/database";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { getAssetUrl, formatPrice, calculateDiscount } from "../../lib/utils";

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const isWished = isInWishlist(product.id);
  const price = Number(product.price);
  const discPrice = product.discount_price
    ? Number(product.discount_price)
    : null;
  const hasDiscount = Boolean(discPrice && discPrice < price);
  const discountPercent = calculateDiscount(price, discPrice);

  const primaryImg = getAssetUrl(product.primary_image);
  const hoverImg = product.hover_image
    ? getAssetUrl(product.hover_image)
    : null;
  const [activeImg, setActiveImg] = useState(primaryImg);

  const productUrl = `/product/${product.slug || product.id}`;
  const placeholderUrl = "/assets/images/placeholders/frame_placeholder.svg";

  const brandName = product.brand?.name || "ARMANI EXCHANGE";
  const mat = product.frame_material || "Acetate";
  const type = product.product_type || "Eyewear";
  const feature = type.toLowerCase().includes("sunglass")
    ? "UV Protection"
    : "Anti-Reflective";
  const specsText = `${mat} | ${feature}`.toUpperCase();

  // Thumbnails
  const thumbnails = [primaryImg];
  if (hoverImg && hoverImg !== primaryImg) thumbnails.push(hoverImg);
  if (product.product_images) {
    product.product_images.forEach((g) => {
      const url = getAssetUrl(g.image_path);
      if (!thumbnails.includes(url) && thumbnails.length < 4)
        thumbnails.push(url);
    });
  }

  return (
    <article
      className={`product-card product-card-editorial ${hoverImg && hoverImg !== primaryImg ? "has-hover-image" : ""}`}
      data-product-id={product.id}
    >
      {/* Top Architectural Media Area with Sculpted Pedestal */}
      <div className="product-media-container">
        {hasDiscount ? (
          <span className="card-discount-badge">{discountPercent}% OFF</span>
        ) : product.is_new_arrival ? (
          <span className="card-discount-badge card-new-badge">NEW</span>
        ) : null}

        <button
          type="button"
          className={`btn-wishlist-toggle card-wishlist-btn ${isWished ? "active" : ""}`}
          title="Save to Wishlist"
          aria-label={`Save ${product.name} to Wishlist`}
          aria-pressed={isWished}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill={isWished ? "var(--color-burgundy)" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>

        <Link
          to={productUrl}
          className="product-main-media-link"
          aria-label={`View ${product.name}`}
        >
          <img
            src={activeImg}
            alt={product.name}
            className="product-main-view-img"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = placeholderUrl;
            }}
          />
          {hoverImg && hoverImg !== primaryImg ? (
            <img
              src={hoverImg}
              alt=""
              aria-hidden="true"
              className="product-hover-view-img"
              loading="lazy"
            />
          ) : null}
        </Link>
      </div>

      {/* Thumbnails Gallery Row */}
      {thumbnails.length > 1 ? (
        <div className="product-thumbs-grid" aria-label="Product angles">
          {thumbnails.map((tImg, idx) => (
            <button
              key={idx}
              type="button"
              className={`thumb-btn ${activeImg === tImg ? "active" : ""}`}
              aria-label={`View angle ${idx + 1}`}
              onClick={() => setActiveImg(tImg)}
            >
              <img
                src={tImg}
                alt={`Angle ${idx + 1}`}
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = placeholderUrl;
                }}
              />
            </button>
          ))}
        </div>
      ) : (
        <div className="product-thumbs-spacer"></div>
      )}

      {/* Content Area: Editorial Minimalist */}
      <div className="product-details-body editorial-details-body">
        <div className="editorial-atelier-emblem" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2.5" y="9" width="7.5" height="6" rx="2.5" />
            <rect x="14" y="9" width="7.5" height="6" rx="2.5" />
            <path d="M10 11.5h4" />
            <path d="M2.5 11L4.5 7.5" />
            <path d="M21.5 11L19.5 7.5" />
          </svg>
        </div>

        <span className="editorial-collection-tag">
          {brandName.toUpperCase()} &amp;CO ATELIER
        </span>

        <h3 className="product-title editorial-title">
          <Link to={productUrl}>{product.name}</Link>
        </h3>

        {/* Price Row */}
        <div className="product-price-section editorial-price-section">
          {hasDiscount ? (
            <>
              <span className="price-discounted">{formatPrice(discPrice)}</span>
              <span className="price-original">{formatPrice(price)}</span>
              <span className="price-off-badge">{discountPercent}% OFF</span>
            </>
          ) : (
            <span className="price-discounted">{formatPrice(price)}</span>
          )}
        </div>

        {/* Architectural Specs Capsule */}
        <div className="editorial-specs-capsule" title={specsText}>
          <span>{specsText}</span>
        </div>

        {/* Action Buttons: Sleek Editorial Pill */}
        <div className="product-actions-grid editorial-actions-grid">
          <button
            type="button"
            className="btn-card-action btn-add-cart editorial-btn-add"
            data-magnetic
            aria-label={`Add ${product.name} to cart`}
            onClick={() => addToCart(product, 1)}
          >
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  );
};
