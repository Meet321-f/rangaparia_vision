import React from 'react';
import { Offer } from '../../types/database';
import { formatPrice } from '../../lib/utils';

interface OffersSectionProps {
  offers: Offer[];
}

export const OffersSection: React.FC<OffersSectionProps> = ({ offers }) => {
  const displayOffers: Offer[] = offers.length > 0 ? offers : [
    {
      id: 1,
      code: 'OFFER20',
      title: '20% Off Sunglasses',
      description: 'Enjoy 20% off Ray-Ban, Carrera & Vogue polarized frames with min order ₹2,500.',
      discount_type: 'percentage',
      discount_value: 20,
      min_order_amount: 2500,
      start_date: null,
      end_date: null,
      is_active: true
    },
    {
      id: 2,
      code: 'FESTIVE10',
      title: 'Inaugural Atelier Privilege',
      description: 'Flat 10% privilege on your first curated eyewear order including ZEISS BlueProtect.',
      discount_type: 'percentage',
      discount_value: 10,
      min_order_amount: 1500,
      start_date: null,
      end_date: null,
      is_active: true
    }
  ];

  return (
    <section className="offers-section">
      <div className="container">
        <div className="section-header" data-scroll-reveal="up">
          <span className="section-tag dark">SEASONAL PRIVILEGES</span>
          <h2>Exclusive Privileges & Offers</h2>
          <p>Complimentary lens upgrades and introductory privileges for registered patrons.</p>
        </div>

        <div className="offers-grid" data-reveal-stagger>
          {displayOffers.map((offer, idx) => (
            <div key={offer.id} className="offer-card" data-scroll-reveal={idx % 2 === 0 ? "left" : "right"}>
              <div className="offer-info">
                <span className="section-tag dark">PROMOTIONAL PRIVILEGE</span>
                <h3>{offer.title}</h3>
                <p>{offer.description}</p>
                {offer.min_order_amount > 0 && (
                  <div style={{ fontSize: '0.75rem', color: '#7D7570', marginTop: '0.4rem' }}>
                    Valid on orders above {formatPrice(offer.min_order_amount)}
                  </div>
                )}
              </div>
              <div className="offer-code-tag">
                CODE: {offer.code}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
