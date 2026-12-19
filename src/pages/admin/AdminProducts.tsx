import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Product } from '../../types/database';
import { formatPrice } from '../../lib/utils';
import { Plus, Upload, Search, RotateCcw } from 'lucide-react';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [flash, setFlash] = useState<{ type: 'success' | 'danger'; message: string } | null>(null);
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, brand:brands(name), category:categories(name)')
          .order('id', { ascending: false });

        if (error) throw error;
        if (data) setProducts(data);
      } catch (err: any) {
        console.warn('Error fetching products:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!window.confirm(`Permanently remove frame "${name}" from inventory?`)) return;

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
        setFlash({ type: 'success', message: `Frame "${name}" deleted from inventory.` });
        setProducts((prev) => prev.filter((p) => p.id !== id));
      } catch (err: any) {
        setFlash({ type: 'danger', message: `Cannot delete product: ${err.message || 'Error occurred'}` });
      }
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setFlash({ type: 'success', message: `Frame "${name}" removed from local state.` });
    }
  };

  const filteredProducts = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const brandName = (p as any).brand?.name || '';
    return (
      p.name?.toLowerCase().includes(q) ||
      p.sku?.toLowerCase().includes(q) ||
      brandName.toLowerCase().includes(q) ||
      p.model_number?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Product Management</h1>
          <p>Curate luxury eyewear collections, specifications, and imagery</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link
            to="/admin/product-import"
            className="btn-admin btn-admin-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Upload size={16} />
            <span>Import Products (CSV)</span>
          </Link>
          <Link to="/admin/products/add" className="btn-admin btn-admin-primary">
            <Plus size={16} />
            <span>Add Product</span>
          </Link>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className={`admin-alert admin-alert-${flash.type}`}>
            {flash.message}
          </div>
        )}

        <div className="card-box">
          <div className="card-box-header" style={{ flexWrap: 'wrap' }}>
            <form
              onSubmit={(e) => e.preventDefault()}
              style={{ display: 'flex', gap: '0.5rem', width: '100%', maxWidth: '440px' }}
            >
              <input
                type="text"
                className="form-control"
                placeholder="Search by name, SKU, or brand..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn-admin btn-admin-secondary">
                <Search size={14} /> Search
              </button>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="btn-admin btn-admin-secondary"
                >
                  <RotateCcw size={14} /> Reset
                </button>
              )}
            </form>

            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Total: <strong>{filteredProducts.length}</strong> Frames
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Details</th>
                  <th>Brand & Type</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((p) => {
                    const brandName = (p as any).brand?.name || (p as any).brand_name || 'Rangparia';
                    const img = p.primary_image || '/assets/images/placeholders/frame_placeholder.svg';

                    return (
                      <tr key={p.id}>
                        <td style={{ width: 70 }}>
                          <img
                            src={img}
                            alt={p.name}
                            className="admin-product-thumb"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/images/placeholders/frame_placeholder.svg';
                            }}
                          />
                        </td>
                        <td>
                          <strong>{p.name}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                            SKU: {p.sku || 'N/A'}
                          </div>
                        </td>
                        <td>
                          <div>{brandName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                            {p.gender || 'Unisex'} • {p.product_type || 'Eyeglasses'}
                          </div>
                        </td>
                        <td>
                          <strong>{formatPrice(p.price)}</strong>
                          {p.discount_price ? (
                            <div style={{ fontSize: '0.75rem', color: 'var(--gold-light)', fontWeight: 600 }}>
                              {formatPrice(p.discount_price)}
                            </div>
                          ) : null}
                        </td>
                        <td>
                          <span
                            style={{
                              fontWeight: 600,
                              color: (p.stock_quantity ?? 0) <= 5 ? 'var(--admin-danger)' : 'inherit'
                            }}
                          >
                            {p.stock_quantity ?? 0}
                          </span>
                        </td>
                        <td>
                          <span className={`status-pill status-${p.is_active ? 'delivered' : 'pending'}`}>
                            {p.is_active ? 'ACTIVE' : 'DRAFT'}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <Link
                              to={`/admin/products/edit/${p.id}`}
                              className="btn-admin btn-admin-secondary"
                              style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id, p.name)}
                              className="btn-admin btn-admin-danger"
                              style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-muted)' }}>
                      {loading ? 'Loading catalog frames...' : 'No products found matching criteria.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};
