import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Brand } from '../../types/database';
import { Plus, Trash2, Award } from 'lucide-react';

export const AdminBrands: React.FC = () => {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [logo, setLogo] = useState('/assets/images/brands/ray-ban.svg');
  const [showInMarquee, setShowInMarquee] = useState(true);
  const [isLensBrand, setIsLensBrand] = useState(false);
  const [displayOrder, setDisplayOrder] = useState('0');
  const [flash, setFlash] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const fetchBrands = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('brands')
          .select('*')
          .order('display_order', { ascending: true });
        if (error) throw error;
        if (data) setBrands(data);
      } catch (err: any) {
        console.warn('Brands error:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newBrand = {
      name: name.trim(),
      slug,
      description: description.trim(),
      logo: logo.trim(),
      show_in_marquee: showInMarquee,
      is_lens_brand: isLensBrand,
      is_active: true,
      display_order: Number(displayOrder) || 0
    };

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.from('brands').insert([newBrand]).select().single();
        if (error) throw error;
        if (data) setBrands((prev) => [...prev, data]);
        setFlash({ type: 'success', text: `Brand "${name}" added to luxury directory.` });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Failed to add brand: ${err.message}` });
      }
    } else {
      const mock = { id: Date.now(), ...newBrand };
      setBrands((prev) => [...prev, mock as any]);
      setFlash({ type: 'success', text: `Simulated: Brand "${name}" added.` });
    }

    setName('');
    setDescription('');
    setDisplayOrder('0');
  };

  const handleDelete = async (id: number, brandName: string) => {
    if (!window.confirm(`Delete brand "${brandName}"?`)) return;

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('brands').delete().eq('id', id);
        if (error) throw error;
        setBrands((prev) => prev.filter((b) => b.id !== id));
        setFlash({ type: 'success', text: `Brand "${brandName}" removed.` });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Error deleting brand: ${err.message}` });
      }
    } else {
      setBrands((prev) => prev.filter((b) => b.id !== id));
      setFlash({ type: 'success', text: `Brand "${brandName}" removed.` });
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Brand Directory & Marquee</h1>
          <p>Manage luxury optical brands, logos, and marquee ticker</p>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className={`admin-alert admin-alert-${flash.type}`}>
            {flash.text}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '2rem' }}>
          {/* Add Brand Card */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Register Brand</h2>
            </div>

            <form onSubmit={handleAddBrand}>
              <div className="form-group">
                <label className="form-label">Brand Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Persol or Rodenstock"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Logo Path or SVG URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={logo}
                  onChange={(e) => setLogo(e.target.value)}
                  placeholder="/assets/images/brands/ray-ban.svg"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Order Index</label>
                <input
                  type="number"
                  className="form-control"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '0.8rem' }}>
                  <input
                    type="checkbox"
                    checked={showInMarquee}
                    onChange={(e) => setShowInMarquee(e.target.checked)}
                    style={{ accentColor: 'var(--gold-primary)' }}
                  />
                  <span>Showcase in Homepage Brand Marquee Ticker</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '0.8rem' }}>
                  <input
                    type="checkbox"
                    checked={isLensBrand}
                    onChange={(e) => setIsLensBrand(e.target.checked)}
                    style={{ accentColor: 'var(--gold-primary)' }}
                  />
                  <span>Specialized Lens Technology Partner (Zeiss, Essilor, etc.)</span>
                </label>
              </div>

              <button type="submit" className="btn-admin btn-admin-primary" style={{ width: '100%' }}>
                <Plus size={14} /> Register Brand
              </button>
            </form>
          </div>

          {/* Brands List */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Affiliated Maisons ({brands.length})</h2>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Insignia</th>
                    <th>Brand Name</th>
                    <th>Ticker</th>
                    <th>Order</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {brands.length > 0 ? (
                    brands.map((b) => (
                      <tr key={b.id}>
                        <td style={{ width: 60 }}>
                          <img
                            src={b.logo || '/assets/images/brands/ray-ban.svg'}
                            alt=""
                            className="admin-product-thumb"
                            style={{ width: 50, height: 35, background: '#fff', padding: 4 }}
                          />
                        </td>
                        <td>
                          <strong>{b.name}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>
                            {b.is_lens_brand ? 'Optical Lens Partner' : 'Eyewear Frame Maison'}
                          </div>
                        </td>
                        <td>
                          <span className={`status-pill status-${b.show_in_marquee ? 'delivered' : 'pending'}`}>
                            {b.show_in_marquee ? 'ACTIVE' : 'HIDDEN'}
                          </span>
                        </td>
                        <td>{b.display_order ?? 0}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDelete(b.id, b.name)}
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
                        {loading ? 'Retrieving brands...' : 'No brands registered.'}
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
