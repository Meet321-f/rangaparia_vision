import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";

interface HeaderProps {
  hasVideoHero?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ hasVideoHero = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, isAdmin, isCustomer, signOut } = useAuth();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [brandsMenuOpen, setBrandsMenuOpen] = useState(false);
  const [lensMenuOpen, setLensMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);

  const isHome = location.pathname === "/";
  const isVideoPage = isHome && hasVideoHero;

  // Close menus on route change
  useEffect(() => {
    setMobileNavOpen(false);
    setMobileSearchOpen(false);
    setBrandsMenuOpen(false);
    setLensMenuOpen(false);
    setAccountDropdownOpen(false);
  }, [location.pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const brandMenuItems = [
    { name: "Ray-Ban", slug: "ray-ban" },
    { name: "Vogue", slug: "vogue" },
    { name: "Royal Enfield", slug: "royal-enfield" },
    { name: "Stepper", slug: "stepper" },
    { name: "Puma", slug: "puma" },
    { name: "Esprit", slug: "esprit" },
    { name: "Armani Exchange", slug: "armani-exchange" },
    { name: "Emporio Armani", slug: "emporio-armani" },
    { name: "Carrera", slug: "carrera" },
    { name: "Optium", slug: "opium" },
    { name: "Calvin Klein", slug: "calvin-klein" },
    { name: "Fastrack", slug: "fastrack" },
    { name: "Titan", slug: "titan" },
    { name: "David Jones", slug: "david-jones" },
    { name: "Henry Jullien", slug: "henry-jullien" },
    { name: "Laurent Dale", slug: "laurel-dale" },
    { name: "K&D", slug: "k-and-d" },
    { name: "Page 4", slug: "page-4" },
    { name: "Kyans", slug: "kynams" },
  ];

  const lensMenuItems = [
    { name: "ZEISS", slug: "zeiss" },
    { name: "HOYA", slug: "hoya" },
    { name: "Essilor", slug: "essilor" },
    { name: "The Lens Theory", slug: "the-lens-theory" },
    { name: "Nova", slug: "nova" },
    { name: "Rodenstock", slug: "rodenstock" },
  ];

  return (
    <header
      className={`main-header ${isVideoPage ? "is-video-hero-header" : ""}`}
      id="mainHeader"
    >
      <div className="header-inner">
        {/* Mobile Menu Toggle Button (Left on Mobile) */}
        <button
          className="mobile-menu-toggle"
          id="mobileMenuToggle"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
        >
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
          >
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>

        {/* LEFT: Rangparia Vision Logo & Typography */}
        <Link
          to="/"
          className="header-brand"
          aria-label="Rangparia Vision Homepage"
        >
          <img
            src="/assets/images/logo/logo.svg"
            alt="Rangparia Opticals Logo"
            className="brand-logo-img"
          />
          <div className="brand-text-block">
            <span className="brand-name">RANGPARIA</span>
            <span className="brand-subtitle">VISION ATELIER</span>
          </div>
        </Link>

        {/* PRIMARY NAVIGATION */}
        <nav
          className={`secondary-nav ${mobileNavOpen ? "mobile-open mobile-active" : ""}`}
          id="secondaryNav"
          aria-label="Catalog Navigation"
        >
          <div className="nav-inner">
            {/* Close button for mobile drawer */}
            <div
              className="mobile-nav-close"
              id="mobileNavClose"
              aria-label="Close menu"
              onClick={() => setMobileNavOpen(false)}
            >
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </div>

            <ul className="nav-links-list">
              <li>
                <Link
                  to="/"
                  className={`nav-link-item ${isHome ? "active" : ""}`}
                >
                  Home
                </Link>
              </li>

              <li
                className={`nav-menu-item ${brandsMenuOpen ? "active" : ""}`}
                onMouseEnter={() => setBrandsMenuOpen(true)}
                onMouseLeave={() => setBrandsMenuOpen(false)}
              >
                <button
                  type="button"
                  className="nav-link-item nav-menu-trigger"
                  aria-expanded={brandsMenuOpen}
                  onClick={() => setBrandsMenuOpen(!brandsMenuOpen)}
                >
                  Brands{" "}
                  <span className="nav-chevron" aria-hidden="true">
                    ▾
                  </span>
                </button>
                <div
                  className={`mega-menu brands-dropdown-menu ${brandsMenuOpen ? "block" : "hidden"}`}
                  id="brandsMegaMenu"
                  role="region"
                  aria-label="Brands menu"
                >
                  <div className="brands-dropdown-inner">
                    <div className="brands-dropdown-intro">
                      <span className="brands-dropdown-tag">
                        FRAME COLLECTIONS
                      </span>
                      <h2 className="brands-dropdown-title">
                        Explore our brands
                      </h2>
                      <Link className="brands-dropdown-viewall" to="/shop">
                        View All Brands{" "}
                        <span className="viewall-arrow" aria-hidden="true">
                          &rarr;
                        </span>
                      </Link>
                    </div>
                    <div className="brands-dropdown-grid">
                      {brandMenuItems.map((b) => (
                        <Link
                          key={b.slug}
                          to={`/shop?brand=${b.slug}`}
                          className="brand-item-link"
                        >
                          {b.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </li>

              <li
                className={`nav-menu-item has-menu ${lensMenuOpen ? "active" : ""}`}
                onMouseEnter={() => setLensMenuOpen(true)}
                onMouseLeave={() => setLensMenuOpen(false)}
              >
                <button
                  type="button"
                  className="nav-link-item nav-menu-trigger"
                  aria-expanded={lensMenuOpen}
                  onClick={() => setLensMenuOpen(!lensMenuOpen)}
                >
                  Lens{" "}
                  <span className="nav-chevron" aria-hidden="true">
                    ▾
                  </span>
                </button>
                <div
                  className={`mega-menu ${lensMenuOpen ? "block" : "hidden"}`}
                  id="lensMegaMenu"
                  role="region"
                  aria-label="Lens menu"
                >
                  <div className="mega-menu-inner">
                    <div className="mega-menu-heading">
                      <span className="section-tag dark">
                        OPTICAL PRECISION
                      </span>
                      <h2>Lens partners</h2>
                    </div>
                    <div className="mega-menu-links lens-menu-links">
                      {lensMenuItems.map((l) => (
                        <Link key={l.slug} to={`/shop?brand=${l.slug}`}>
                          {l.name}
                        </Link>
                      ))}
                    </div>
                    <Link className="mega-menu-view-all" to="/shop">
                      View All Lenses <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </div>
                </div>
              </li>

              <li>
                <Link
                  to="/appointment"
                  className={`nav-link-item ${location.pathname === "/appointment" ? "active" : ""}`}
                >
                  Eye Check-up
                </Link>
              </li>

              <li>
                <Link to="/shop?type=Optical+Lenses" className="nav-link-item">
                  Services
                </Link>
              </li>

              <li>
                <Link
                  to="/about"
                  className={`nav-link-item ${location.pathname === "/about" ? "active" : ""}`}
                >
                  About
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        {/* CENTER-RIGHT: Search Input with Live Suggestions */}
        <div className={`header-search ${mobileSearchOpen ? "mobile-search-open" : ""}`}>
          <form
            onSubmit={handleSearch}
            className="search-form"
            id="searchForm"
            role="search"
          >
            <div className="search-input-wrapper">
              <input
                type="search"
                name="q"
                id="globalSearchInput"
                className="search-input"
                placeholder="Search designer frames, Ray-Ban, ZEISS, SKU..."
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search catalog"
              />
              <button
                type="submit"
                className="search-icon-btn"
                aria-label="Submit Search"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT: Search (Mobile), Wishlist, Shopping Bag, Account */}
        <div className="header-actions">
          {/* Mobile Search Icon Button */}
          <button
            type="button"
            className="action-icon-link mobile-search-toggle-btn"
            aria-label="Toggle Search"
            title="Search Catalog"
            onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
          >
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="action-icon-link"
            aria-label="Wishlist"
            title="View Wishlist"
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
            <span className="badge-count wishlist-counter" id="wishlistCounter">
              {wishlistCount}
            </span>
          </Link>

          {/* Shopping Cart / Bag */}
          <Link
            to="/cart"
            className="action-icon-link"
            aria-label="Shopping Bag"
            title="View Shopping Bag"
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span className="badge-count cart-counter" id="cartCounter">
              {itemCount}
            </span>
          </Link>

          {/* Account / Profile */}
          <div
            className="account-menu-wrapper"
            onMouseEnter={() => setAccountDropdownOpen(true)}
            onMouseLeave={() => setAccountDropdownOpen(false)}
          >
            <Link
              to={isAdmin ? "/admin/dashboard" : isCustomer ? "/profile" : "/login"}
              className="action-icon-link"
              aria-label={isAdmin ? "Staff Terminal" : isCustomer ? "My Client Profile" : "Sign in"}
              title={isAdmin ? "Staff Operations Terminal" : isCustomer ? "My Client Profile" : "Sign in"}
              onClick={() => setAccountDropdownOpen(!accountDropdownOpen)}
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </Link>
            <div
              className={`account-dropdown ${accountDropdownOpen ? "block" : "hidden"}`}
            >
              {isAdmin && user ? (
                <>
                  <div className="account-dropdown-header" style={{ background: "#241F21", color: "#FAF7F2", borderRadius: "8px 8px 0 0" }}>
                    <span style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.15em", color: "#D4AF37", fontWeight: 700, display: "block" }}>
                      Staff Operations Terminal
                    </span>
                    <strong style={{ color: "#FAF7F2", display: "block", marginTop: "2px" }}>
                      {user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : 'Administrator'}
                    </strong>
                    <div style={{ fontSize: "0.72rem", color: "#A8A29E" }}>
                      {user.role?.toUpperCase()} • {user.email}
                    </div>
                  </div>
                  <Link to="/admin/dashboard" style={{ fontWeight: 600, color: "var(--color-burgundy)" }}>
                    Admin Operations Terminal
                  </Link>
                  <Link to="/admin/orders">Manage Store Orders</Link>
                  <Link to="/admin/products">Inventory & Products</Link>
                  <Link to="/admin/appointments">Appointment Schedule</Link>
                  <button
                    onClick={() => signOut()}
                    style={{
                      color: "var(--color-danger)",
                      width: "100%",
                      textAlign: "left",
                      background: "none",
                      border: "none",
                      padding: "0.65rem 1rem",
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      borderTop: "1px solid #ECE8E1"
                    }}
                  >
                    Sign Out (Staff Session)
                  </button>
                </>
              ) : isCustomer && user ? (
                <>
                  <div className="account-dropdown-header">
                    <strong>Hello, {user.first_name || "Customer"}</strong>
                    <div style={{ fontSize: "0.75rem", color: "#7A726D" }}>
                      {user.email}
                    </div>
                  </div>
                  <Link to="/profile">My Profile</Link>
                  <Link to="/orders">Order History</Link>
                  <Link to="/appointment">My Appointments</Link>
                  <button
                    onClick={() => signOut()}
                    style={{
                      color: "var(--color-danger)",
                      width: "100%",
                      textAlign: "left",
                      background: "none",
                      border: "none",
                      padding: "0.65rem 1rem",
                      fontSize: "0.85rem",
                      cursor: "pointer",
                      borderTop: "1px solid #ECE8E1"
                    }}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <div className="account-dropdown-header">
                    <strong>Welcome to Rangparia</strong>
                    <div style={{ fontSize: "0.75rem", color: "#7A726D" }}>
                      Sign in to access your bespoke orders
                    </div>
                  </div>
                  <Link to="/login">Customer Sign In</Link>
                  <Link to="/signup">Create Account</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {mobileNavOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}
    </header>
  );
};
