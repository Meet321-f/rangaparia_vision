import React from "react";
import { Link } from "react-router-dom";

export const AppointmentPromo: React.FC = () => {
  return (
    <section
      className="appointment-promo-section"
      aria-labelledby="eye-checkup-title"
    >
      <div className="appointment-curve" aria-hidden="true"></div>
      <div className="container appointment-container">
        <div className="appointment-content" data-scroll-reveal="left">
          <span className="appointment-eyebrow">YOUR EYE HEALTH MATTERS</span>
          <h2 id="eye-checkup-title">Your Vision Deserves Expert Care</h2>
          <p>
            Take the first step towards healthier vision. Schedule your eye
            check-up with Rangparia Opticals and let our team help you see
            clearly and comfortably.
          </p>
          <ul
            className="appointment-features-list"
            data-reveal-stagger
            aria-label="Appointment benefits"
          >
            <li className="appointment-feature-item" data-scroll-reveal="left">
              <span className="feature-check-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 8v4l2.5 1.5" />
                </svg>
              </span>
              <span>Professional eye check-up</span>
            </li>
            <li className="appointment-feature-item">
              <span className="feature-check-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 8v4l2.5 1.5" />
                </svg>
              </span>
              <span>Convenient appointment scheduling</span>
            </li>
            <li className="appointment-feature-item">
              <span className="feature-check-icon" aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 8v4l2.5 1.5" />
                </svg>
              </span>
              <span>Personalised optical assistance</span>
            </li>
          </ul>
          <Link
            to="/appointment"
            className="appointment-cta"
            data-magnetic
            aria-label="Book your eye check-up appointment"
          >
            <span>Book your eye check-up</span>
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <path d="M5 12h13M13 6l6 6-6 6"></path>
            </svg>
          </Link>
        </div>
        <div className="appointment-image-wrap" data-scroll-reveal="right">
          <div className="appointment-image-accent" aria-hidden="true"></div>
          <img
            src="/assets/images/shep/at-Eye.jpg"
            alt="Curated optical frames in a warm boutique setting"
            loading="lazy"
          />
          <div className="appointment-image-caption">
            <span>RANGPARIA VISION</span>
            <span>&bull;</span>
            <span>PERSONAL CARE</span>
          </div>
        </div>
      </div>
    </section>
  );
};
