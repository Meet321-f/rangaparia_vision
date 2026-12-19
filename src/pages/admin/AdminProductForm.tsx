import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { ArrowLeft, Save, Upload, Check } from 'lucide-react';

export const AdminProductForm: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [brands, setBrands] = useState<{ id: number; name: string }[]>([]);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    brand_id: '',
    category_id: '',
    sku: '',
    model_number: '',
    gender: 'Unisex',
    product_type: 'Eyeglasses',
    frame_type: 'Full Rim',
    frame_shape: 'Rectangular',
    frame_material: 'Acetate',
    frame_color: 'Black',
    lens_type: 'Single Vision',
    lens_color: 'Clear',
    size: 'Medium',
    price: '',
    discount_price: '',
    stock_quantity: '10',
    is_active: true,
    is_featured: false,
    short_description: '',
    description: '',
    primary_image: '/assets/images/placeholders/frame_placeholder.svg',
    image_gallery: [] as string[]
  });

  useEffect(() => {
    const fetchDropdowns = async () => {
      if (isSupabaseConfigured) {
        try {
          const [bRes, cRes] = await Promise.all([
            supabase.from('brands').select('id, name').order('name'),
            supabase.from('categories').select('id, name').order('name')
          ]);
          if (bRes.data) setBrands(bRes.data);
          if (cRes.data) setCategories(cRes.data);
        } catch (e) {
          console.warn('Error loading taxonomy:', e);
        }
      }
    };
    fetchDropdowns();

    if (isEdit && id) {
      const fetchProduct = async () => {
        setFetching(true);
        if (isSupabaseConfigured) {
          try {
            const { data, error: err } = await supabase
              .from('products')
              .select('*')
              .eq('id', Number(id))
              .single();

            if (err) throw err;
            if (data) {
              setFormData({
                name: data.name || '',
                brand_id: data.brand_id ? String(data.brand_id) : '',
                category_id: data.category_id ? String(data.category_id) : '',
                sku: data.sku || '',
                model_number: data.model_number || '',
                gender: data.gender || 'Unisex',
                product_type: data.product_type || 'Eyeglasses',
                frame_type: data.frame_type || 'Full Rim',
                frame_shape: data.frame_shape || 'Rectangular',
                frame_material: data.frame_material || 'Acetate',
                frame_color: data.frame_color || 'Black',
                lens_type: data.lens_type || 'Single Vision',
                lens_color: data.lens_color || 'Clear',
                size: data.size || 'Medium',
                price: data.price ? String(data.price) : '',
                discount_price: data.discount_price ? String(data.discount_price) : '',
                stock_quantity: data.stock_quantity !== undefined ? String(data.stock_quantity) : '10',
                is_active: data.is_active !== undefined ? Boolean(data.is_active) : true,
                is_featured: Boolean(data.is_featured),
                short_description: data.short_description || '',
                description: data.description || '',
                primary_image: data.primary_image || '/assets/images/placeholders/frame_placeholder.svg',
                image_gallery: Array.isArray(data.image_gallery) ? data.image_gallery : []
              });
            }
          } catch (e: any) {
            setError(e.message || 'Failed to load product');
          }
        }
        setFetching(false);
      };
      fetchProduct();
    }
  }, [isEdit, id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target as any;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (!formData.name.trim()) {
      setError('Product Name is required.');
      setLoading(false);
      return;
    }
    if (!formData.price || Number(formData.price) <= 0) {
      setError('Please provide a valid price.');
      setLoading(false);
      return;
    }

    const payload: any = {
      name: formData.name.trim(),
      brand_id: formData.brand_id ? Number(formData.brand_id) : null,
      category_id: formData.category_id ? Number(formData.category_id) : null,
      sku: formData.sku.trim() || `RP-${Math.floor(1000 + Math.random() * 9000)}`,
      model_number: formData.model_number.trim(),
      gender: formData.gender,
      product_type: formData.product_type,
      frame_type: formData.frame_type,
      frame_shape: formData.frame_shape,
      frame_material: formData.frame_material,
      frame_color: formData.frame_color,
      lens_type: formData.lens_type,
      lens_color: formData.lens_color,
      size: formData.size,
      price: Number(formData.price),
      discount_price: formData.discount_price ? Number(formData.discount_price) : null,
      stock_quantity: Number(formData.stock_quantity) || 0,
      is_active: formData.is_active,
      is_featured: formData.is_featured,
      short_description: formData.short_description.trim(),
      description: formData.description.trim(),
      primary_image: formData.primary_image.trim(),
      image_gallery: formData.image_gallery
    };

    if (isSupabaseConfigured) {
      try {
        if (isEdit && id) {
          const { error: updErr } = await supabase
            .from('products')
            .update(payload)
            .eq('id', Number(id));
          if (updErr) throw updErr;
          setSuccess('Eyewear product updated successfully.');
        } else {
          const slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
          payload.slug = `${slug}-${Date.now().toString().slice(-4)}`;
          const { error: insErr } = await supabase.from('products').insert([payload]);
          if (insErr) throw insErr;
          setSuccess('New frame added to luxury catalog.');
          setTimeout(() => navigate('/admin/products'), 1200);
        }
      } catch (err: any) {
        setError(err.message || 'Operation failed');
      }
    } else {
      setSuccess('Simulated: product saved successfully.');
      setTimeout(() => navigate('/admin/products'), 1000);
    }
    setLoading(false);
  };

  if (fetching) {
    return (
      <div className="admin-content-body" style={{ textAlign: 'center', padding: '5rem 0' }}>
        <p style={{ color: 'var(--gold-primary)' }}>Loading frame details from database...</p>
      </div>
    );
  }

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>{isEdit ? 'Edit Eyewear Specification' : 'Curate New Frame'}</h1>
          <p>Structured specification, technical dimensions, pricing, and visual assets</p>
        </div>
        <div>
          <Link to="/admin/products" className="btn-admin btn-admin-secondary">
            <ArrowLeft size={14} /> Back to Catalog
          </Link>
        </div>
      </header>

      <div className="admin-content-body">
        {error && <div className="admin-alert admin-alert-danger">{error}</div>}
        {success && <div className="admin-alert admin-alert-success">{success}</div>}

        <form onSubmit={handleSubmit} id="productForm">
          {/* 1. BASIC INFORMATION */}
          <section className="card-box pf-section" id="sec-basic">
            <div className="pf-section-head">
              <span className="pf-step">1</span>
              <h3 className="card-box-title">Basic Information</h3>
            </div>

            <div className="pf-grid pf-grid-1">
              <div className="form-group">
                <label className="form-label" htmlFor="f_name">Product Name *</label>
                <input
                  type="text"
                  id="f_name"
                  name="name"
                  className="form-control"
                  maxLength={200}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Ray-Ban Clubmaster Classic"
                  required
                />
              </div>
            </div>

            <div className="pf-grid pf-grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="f_brand">Brand Name</label>
                <select
                  id="f_brand"
                  name="brand_id"
                  className="form-control"
                  value={formData.brand_id}
                  onChange={handleChange}
                >
                  <option value="">Select brand</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                  <option value="1">Ray-Ban</option>
                  <option value="2">Titan</option>
                  <option value="3">Fastrack</option>
                  <option value="4">Vogue</option>
                  <option value="5">Armani Exchange</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_sku">SKU / Product Code</label>
                <input
                  type="text"
                  id="f_sku"
                  name="sku"
                  className="form-control"
                  maxLength={50}
                  value={formData.sku}
                  onChange={handleChange}
                  placeholder="Leave blank to auto-generate"
                />
                <div className="pf-hint">Auto-generated with RP- prefix if left blank.</div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_model">Model Number</label>
                <input
                  type="text"
                  id="f_model"
                  name="model_number"
                  className="form-control"
                  maxLength={80}
                  value={formData.model_number}
                  onChange={handleChange}
                  placeholder="e.g. RB3016"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_gender">Gender Division</label>
                <select
                  id="f_gender"
                  name="gender"
                  className="form-control"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Unisex">Unisex</option>
                  <option value="Kids">Kids</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_category">Category Division</label>
                <select
                  id="f_category"
                  name="category_id"
                  className="form-control"
                  value={formData.category_id}
                  onChange={handleChange}
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                  <option value="1">Eyeglasses</option>
                  <option value="2">Sunglasses</option>
                  <option value="3">Computer Glasses</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_product_type">Product Type</label>
                <select
                  id="f_product_type"
                  name="product_type"
                  className="form-control"
                  value={formData.product_type}
                  onChange={handleChange}
                >
                  <option value="Eyeglasses">Eyeglasses</option>
                  <option value="Sunglasses">Sunglasses</option>
                  <option value="Reading Glasses">Reading Glasses</option>
                  <option value="Computer Glasses">Computer Glasses</option>
                </select>
              </div>
            </div>
          </section>

          {/* 2. PRICING & INVENTORY */}
          <section className="card-box pf-section" id="sec-pricing">
            <div className="pf-section-head">
              <span className="pf-step">2</span>
              <h3 className="card-box-title">Pricing & Inventory Control</h3>
            </div>

            <div className="pf-grid pf-grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="f_price">Regular Price (₹) *</label>
                <input
                  type="number"
                  id="f_price"
                  name="price"
                  step="0.01"
                  className="form-control"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. 5490"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_disc">Discount Price (₹)</label>
                <input
                  type="number"
                  id="f_disc"
                  name="discount_price"
                  step="0.01"
                  className="form-control"
                  value={formData.discount_price}
                  onChange={handleChange}
                  placeholder="Optional promotional price"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_stock">Stock Quantity *</label>
                <input
                  type="number"
                  id="f_stock"
                  name="stock_quantity"
                  className="form-control"
                  value={formData.stock_quantity}
                  onChange={handleChange}
                  min={0}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '0.85rem' }}>
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleChange}
                  style={{ accentColor: 'var(--gold-primary)', width: 16, height: 16 }}
                />
                <span>Active & Visible in Boutique Catalog</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '0.85rem' }}>
                <input
                  type="checkbox"
                  name="is_featured"
                  checked={formData.is_featured}
                  onChange={handleChange}
                  style={{ accentColor: 'var(--gold-primary)', width: 16, height: 16 }}
                />
                <span>Featured on Homepage Showcase</span>
              </label>
            </div>
          </section>

          {/* 3. OPTICAL SPECIFICATIONS */}
          <section className="card-box pf-section" id="sec-specs">
            <div className="pf-section-head">
              <span className="pf-step">3</span>
              <h3 className="card-box-title">Frame & Lens Specifications</h3>
            </div>

            <div className="pf-grid pf-grid-3">
              <div className="form-group">
                <label className="form-label" htmlFor="f_ftype">Frame Structure</label>
                <select
                  id="f_ftype"
                  name="frame_type"
                  className="form-control"
                  value={formData.frame_type}
                  onChange={handleChange}
                >
                  <option value="Full Rim">Full Rim</option>
                  <option value="Semi-Rimless">Semi-Rimless</option>
                  <option value="Rimless">Rimless</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_shape">Frame Shape</label>
                <select
                  id="f_shape"
                  name="frame_shape"
                  className="form-control"
                  value={formData.frame_shape}
                  onChange={handleChange}
                >
                  <option value="Rectangular">Rectangular</option>
                  <option value="Round">Round</option>
                  <option value="Aviator">Aviator</option>
                  <option value="Cat-Eye">Cat-Eye</option>
                  <option value="Square">Square</option>
                  <option value="Geometric">Geometric</option>
                  <option value="Oval">Oval</option>
                  <option value="Browline">Browline / Clubmaster</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_mat">Frame Material</label>
                <select
                  id="f_mat"
                  name="frame_material"
                  className="form-control"
                  value={formData.frame_material}
                  onChange={handleChange}
                >
                  <option value="Acetate">Handmade Acetate</option>
                  <option value="Titanium">Pure Titanium</option>
                  <option value="Metal">Corrosion-Resistant Metal</option>
                  <option value="TR90">Ultralight TR90</option>
                  <option value="Stainless Steel">Stainless Steel</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_fcolor">Frame Color</label>
                <input
                  type="text"
                  id="f_fcolor"
                  name="frame_color"
                  className="form-control"
                  value={formData.frame_color}
                  onChange={handleChange}
                  placeholder="e.g. Polished Havana Tortoise"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_ltype">Lens Technology</label>
                <select
                  id="f_ltype"
                  name="lens_type"
                  className="form-control"
                  value={formData.lens_type}
                  onChange={handleChange}
                >
                  <option value="Single Vision">Single Vision</option>
                  <option value="Bifocal">Bifocal</option>
                  <option value="Progressive">Progressive / Varifocal</option>
                  <option value="Zero Power">Zero Power Fashion</option>
                  <option value="Blue Light Block">Blue Light Shield</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="f_size">Sizing Profile</label>
                <select
                  id="f_size"
                  name="size"
                  className="form-control"
                  value={formData.size}
                  onChange={handleChange}
                >
                  <option value="Small">Small (Narrow Fit)</option>
                  <option value="Medium">Medium (Standard Fit)</option>
                  <option value="Large">Large (Wide Fit)</option>
                  <option value="Extra Large">Extra Large</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '0.5rem' }}>
              <label className="form-label" htmlFor="f_desc">Detailed Craftsmanship Description</label>
              <textarea
                id="f_desc"
                name="description"
                rows={4}
                className="form-control"
                value={formData.description}
                onChange={handleChange}
                placeholder="Highlight material origins, hinge engineering, and aesthetic characteristics..."
              />
            </div>
          </section>

          {/* 4. IMAGERY & MEDIA */}
          <section className="card-box pf-section" id="sec-media">
            <div className="pf-section-head">
              <span className="pf-step">4</span>
              <h3 className="card-box-title">Visual Assets & Media</h3>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="f_pimg">Primary Frame Presentation Image (URL or path)</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input
                  type="text"
                  id="f_pimg"
                  name="primary_image"
                  className="form-control"
                  value={formData.primary_image}
                  onChange={handleChange}
                  placeholder="/assets/images/products/product_1_main.jpg"
                />
              </div>
              <div className="pf-hint">Can be a local path like <code>/assets/images/products/...</code> or an external HTTPS URL.</div>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginTop: '1rem' }}>
              <div className="img-preview-box" style={{ width: 140, height: 100 }}>
                <img
                  src={formData.primary_image || '/assets/images/placeholders/frame_placeholder.svg'}
                  alt="Frame preview"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/images/placeholders/frame_placeholder.svg';
                  }}
                />
              </div>
              <div>
                <p style={{ color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: 600 }}>Frontal Showcase Preview</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Main visual rendered in category grid, search cards, and customer checkout.</p>
              </div>
            </div>
          </section>

          {/* Sticky Action Bar matching PHP pf-actionbar */}
          <div className="pf-actionbar">
            <div className="pf-actionbar-note">
              Bilimora Atelier Inventory Management • Updates synchronize in real-time
            </div>
            <div className="pf-actionbar-buttons">
              <Link to="/admin/products" className="btn-admin btn-admin-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="btn-admin btn-admin-primary"
              >
                <Save size={14} />
                <span>{loading ? 'Saving Frame...' : isEdit ? 'Save Changes' : 'Publish Product'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};
