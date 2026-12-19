import React from "react";
import { Link } from "react-router-dom";

export const Footer: React.FC = () => {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top-grid">
          {/* Column 1: Brand Atelier & About */}
          <div className="footer-col brand-col">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.75rem",
                marginBottom: "1.2rem",
              }}
            >
              <img
                src="/assets/images/logo/logo.svg"
                alt="Rangparia Vision Mark"
                style={{ width: "36px", height: "42px" }}
              />
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "1.4rem",
                    fontWeight: 700,
                    color: "var(--color-ivory)",
                    letterSpacing: "0.08em",
                    lineHeight: 1,
                  }}
                >
                  RANGPARIA
                </div>
                <div
                  style={{
                    fontSize: "0.65rem",
                    color: "var(--color-champagne)",
                    letterSpacing: "0.25em",
                  }}
                >
                  VISION ATELIER
                </div>
              </div>
            </div>
            <p>
              Established in Bilimora, Gujarat, Rangparia Opticals blends
              centuries of master optical craftsmanship with contemporary luxury
              eyewear, high-definition digital lenses, and certified clinical
              optometry.
            </p>
            <div style={{ marginTop: "1.25rem" }}>
              <Link
                to="/about"
                className="btn btn-outline-luxe btn-sm"
                style={{
                  color: "var(--color-ivory)",
                  borderColor: "var(--color-champagne)",
                }}
              >
                Discover Atelier
              </Link>
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="footer-col">
            <h4>Navigation</h4>
            <ul className="footer-links-list">
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/shop">Browse Catalog</Link>
              </li>
              <li>
                <Link to="/shop">Brand Portfolio</Link>
              </li>
              <li>
                <Link to="/appointment">Book Eye Exam</Link>
              </li>
              <li>
                <Link to="/about">Our Heritage</Link>
              </li>
              <li>
                <Link to="/contact">Atelier Location</Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Eyewear Collections */}
          <div className="footer-col">
            <h4>Collections</h4>
            <ul className="footer-links-list">
              <li>
                <Link to="/shop?type=Eyeglasses">Prescription Frames</Link>
              </li>
              <li>
                <Link to="/shop?type=Sunglasses">Polarized Sunglasses</Link>
              </li>
              <li>
                <Link to="/shop?gender=Men">Men's Atelier</Link>
              </li>
              <li>
                <Link to="/shop?gender=Women">Women's Couture</Link>
              </li>
              <li>
                <Link to="/shop?gender=Kids">Junior Eyewear</Link>
              </li>
              <li>
                <Link to="/shop?type=Contact+Lenses">Contact Lenses</Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Customer Care & Policies */}
          <div className="footer-col">
            <h4>Concierge & Policies</h4>
            <ul className="footer-links-list">
              <li>
                <Link to="/orders">Track Order</Link>
              </li>
              <li>
                <Link to="/wishlist">Saved Frames</Link>
              </li>
              <li>
                <Link to="/contact">Privacy Policy</Link>
              </li>
              <li>
                <Link to="/contact">Terms & Conditions</Link>
              </li>
              <li>
                <Link to="/contact">Shipping & Return Policy</Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  style={{
                    color: "var(--color-champagne-light)",
                    fontSize: "0.75rem",
                  }}
                >
                  Staff Atelier Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Store Address & Hours */}
          <div className="footer-col">
            <h4>Bilimora Atelier</h4>
            <div className="footer-contact-info">
              <div className="contact-line">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>Station Road, Near Tower, Bilimora, Gujarat 396321</span>
              </div>
              <div className="contact-line">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                <span>
                  <a href="tel:+918866774388">+91 88667 74388</a>
                </span>
              </div>
              <div className="contact-line">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                  <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <span>
                  <a href="mailto:info@rangpariavision.com">
                    info@rangpariavision.com
                  </a>
                </span>
              </div>
              <div className="contact-line">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
                <span>Mon - Sat: 10:00 AM - 08:30 PM | Sun: Closed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div>
            &copy; {new Date().getFullYear()} Rangparia Vision (Rangparia
            Opticals). All Rights Reserved. Bilimora, Gujarat.
          </div>
          <div style={{ letterSpacing: "0.05em" }}>
            Excellence in Precision Eyewear & Clinical Optometry
          </div>
        </div>
      </div>
    </footer>
  );
};
