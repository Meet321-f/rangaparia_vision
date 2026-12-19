import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Offer } from '../../types/database';
import { formatPrice } from '../../lib/utils';
import { Plus, Trash2, Tag } from 'lucide-react';

export const AdminOffers: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState('15');
  const [minOrder, setMinOrder] = useState('2499');
  const [validUntil, setValidUntil] = useState('2026-12-31');
  const [flash, setFlash] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const fetchOffers = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('offers')
          .select('*')
          .order('id', { ascending: false });
        if (error) throw error;
        if (data) setOffers(data);
      } catch (err: any) {
        console.warn('Offers error:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    const newOffer = {
      code: code.trim().toUpperCase(),
      title: title.trim() || `${discountValue}% Festive Privilege`,
      discount_type: discountType,
      discount_value: Number(discountValue) || 10,
      min_order_amount: Number(minOrder) || 0,
      valid_until: validUntil,
      is_active: true
    };

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.from('offers').insert([newOffer]).select().single();
        if (error) throw error;
        if (data) setOffers((prev) => [data, ...prev]);
        setFlash({ type: 'success', text: `Privilege voucher "${newOffer.code}" activated.` });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Failed to create offer: ${err.message}` });
      }
    } else {
      const mock = { id: Date.now(), ...newOffer };
      setOffers((prev) => [mock as any, ...prev]);
      setFlash({ type: 'success', text: `Simulated: Privilege "${newOffer.code}" created.` });
    }

    setCode('');
    setTitle('');
  };

  const handleDelete = async (id: number, offerCode: string) => {
    if (!window.confirm(`Revoke coupon code "${offerCode}"?`)) return;

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('offers').delete().eq('id', id);
        if (error) throw error;
        setOffers((prev) => prev.filter((o) => o.id !== id));
        setFlash({ type: 'success', text: `Voucher "${offerCode}" revoked.` });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Error revoking voucher: ${err.message}` });
      }
    } else {
      setOffers((prev) => prev.filter((o) => o.id !== id));
      setFlash({ type: 'success', text: `Voucher "${offerCode}" revoked.` });
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Offers & Promotional Codes</h1>
          <p>Manage discount coupons, minimum cart values, and expiration dates</p>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className={`admin-alert admin-alert-${flash.type}`}>
            {flash.text}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '2rem' }}>
          {/* Add Offer Card */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Create Voucher</h2>
            </div>

            <form onSubmit={handleAddOffer}>
              <div className="form-group">
                <label className="form-label">Coupon Code (Uppercase) *</label>
                <input
                  type="text"
                  className="form-control"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. FESTIVE20"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Promotional Heading</label>
                <input
                  type="text"
                  className="form-control"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Diwali Festive Eyewear Privilege"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Discount Type</label>
                  <select
                    className="form-control"
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as any)}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Currency (₹)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Benefit Amount *</label>
                  <input
                    type="number"
                    className="form-control"
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Min Cart Spend (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={minOrder}
                    onChange={(e) => setMinOrder(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Valid Until</label>
                  <input
                    type="date"
                    className="form-control"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn-admin btn-admin-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                <Plus size={14} /> Activate Privilege
              </button>
            </form>
          </div>

          {/* Offers Table */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Active Atelier Codes ({offers.length})</h2>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Voucher Code</th>
                    <th>Privilege Benefit</th>
                    <th>Min Spend</th>
                    <th>Validity</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.length > 0 ? (
                    offers.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '0.2rem 0.5rem',
                              background: 'rgba(214, 181, 106, 0.15)',
                              border: '1px solid var(--gold-dark)',
                              borderRadius: '4px',
                              color: 'var(--gold-light)',
                              fontWeight: 700,
                              letterSpacing: '0.08em',
                              fontSize: '0.75rem'
                            }}
                          >
                            {o.code}
                          </span>
                        </td>
                        <td>
                          <strong>{o.title || `${o.discount_value}% Discount`}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>
                            {o.discount_type === 'percentage' ? `${o.discount_value}% off total` : `₹${o.discount_value} flat off`}
                          </div>
                        </td>
                        <td>{formatPrice(o.min_order_amount || 0)}</td>
                        <td>
                          <div style={{ fontSize: '0.75rem' }}>{o.valid_until || 'Indefinite'}</div>
                          <span className={`status-pill status-${o.is_active ? 'delivered' : 'pending'}`} style={{ marginTop: '0.2rem' }}>
                            {o.is_active ? 'ACTIVE' : 'EXPIRED'}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDelete(o.id, o.code)}
                            className="btn-admin btn-admin-danger"
                            style={{ padding: '0.3rem 0.5rem', fontSize: '0.72rem' }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--admin-text-muted)' }}>
                        {loading ? 'Retrieving offers...' : 'No promotional codes configured.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
