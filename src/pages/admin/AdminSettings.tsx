import React, { useState } from 'react';
import { Save, Store, Clock, Phone, Mail, Truck, Sliders } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    store_name: 'Rangparia Opticals',
    store_address: 'Station Road, Bilimora, Gujarat 396321',
    store_phone: '+91 98251 12345',
    store_email: 'concierge@rangparia.com',
    store_hours: 'Mon - Sat: 10:00 AM - 08:30 PM | Sunday: Closed',
    free_shipping_threshold: '1999',
    hero_slide_interval: '3500',
    currency_code: 'INR (₹)'
  });

  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setFlash('Atelier settings and showroom parameters updated successfully.');
    }, 600);
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Atelier Settings</h1>
          <p>Store contact details, Bilimora showroom address, phone, email, and storefront parameters</p>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className="admin-alert admin-alert-success">
            {flash}
          </div>
        )}

        <div style={{ maxWidth: 840 }}>
          <form onSubmit={handleSubmit}>
            {/* Showroom Contact Card */}
            <div className="card-box">
              <div className="card-box-header">
                <h2 className="card-box-title">Bilimora Showroom & Flagship Address</h2>
              </div>

              <div className="form-group">
                <label className="form-label">Establishment Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={settings.store_name}
                  onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Physical Showroom Address</label>
                <textarea
                  rows={2}
                  className="form-control"
                  value={settings.store_address}
                  onChange={(e) => setSettings({ ...settings, store_address: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Concierge Phone / WhatsApp</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settings.store_phone}
                    onChange={(e) => setSettings({ ...settings, store_phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Official Correspondence Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={settings.store_email}
                    onChange={(e) => setSettings({ ...settings, store_email: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Clinical Consultation & Store Hours</label>
                <input
                  type="text"
                  className="form-control"
                  value={settings.store_hours}
                  onChange={(e) => setSettings({ ...settings, store_hours: e.target.value })}
                />
              </div>
            </div>

            {/* Storefront Logistics Card */}
            <div className="card-box">
              <div className="card-box-header">
                <h2 className="card-box-title">E-Commerce & Delivery Thresholds</h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Free Domestic Shipping Minimum (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={settings.free_shipping_threshold}
                    onChange={(e) => setSettings({ ...settings, free_shipping_threshold: e.target.value })}
                  />
                  <div className="pf-hint">Orders meeting or exceeding this enjoy complimentary tracked dispatch.</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Hero Carousel Transition Speed (ms)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={settings.hero_slide_interval}
                    onChange={(e) => setSettings({ ...settings, hero_slide_interval: e.target.value })}
                  />
                  <div className="pf-hint">3500ms = 3.5 seconds per slide rotation.</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button
                type="submit"
                disabled={saving}
                className="btn-admin btn-admin-primary"
                style={{ padding: '0.8rem 1.6rem', fontSize: '0.85rem' }}
              >
                <Save size={16} />
                <span>{saving ? 'Saving Settings...' : 'Save Atelier Configuration'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
