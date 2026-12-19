import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Product } from '../../types/database';
import { formatPrice } from '../../lib/utils';
import { Save, Check, RefreshCw } from 'lucide-react';

export const AdminInventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [stockEdits, setStockEdits] = useState<{ [id: number]: number }>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const fetchInventory = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, brand:brands(name)')
          .order('stock_quantity', { ascending: true });

        if (error) throw error;
        if (data) {
          setProducts(data);
          const edits: { [id: number]: number } = {};
          data.forEach((p) => {
            edits[p.id] = p.stock_quantity ?? 0;
          });
          setStockEdits(edits);
        }
      } catch (err: any) {
        console.warn('Inventory fetch error:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleStockChange = (id: number, val: number) => {
    setStockEdits((prev) => ({ ...prev, [id]: Math.max(0, val) }));
  };

  const saveStock = async (id: number) => {
    const newQty = stockEdits[id];
    setSavingId(id);
    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase
          .from('products')
          .update({ stock_quantity: newQty })
          .eq('id', id);

        if (error) throw error;
        setFlash({ type: 'success', text: `Stock quantity updated to ${newQty}.` });
        setProducts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, stock_quantity: newQty } : p))
        );
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Stock update failed: ${err.message}` });
      }
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stock_quantity: newQty } : p))
      );
      setFlash({ type: 'success', text: `Simulated stock update to ${newQty}.` });
    }
    setSavingId(null);
  };

  const lowStockCount = products.filter((p) => (p.stock_quantity ?? 0) <= 5).length;

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Inventory & Stock Vault</h1>
          <p>Monitor warehouse stock, low stock thresholds, and rapid inventory replenishment</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button
            type="button"
            onClick={fetchInventory}
            className="btn-admin btn-admin-secondary"
            title="Refresh database records"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          <Link to="/admin/products" className="btn-admin btn-admin-secondary">
            Full Catalog View
          </Link>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className={`admin-alert admin-alert-${flash.type}`}>
            {flash.text}
          </div>
        )}

        {lowStockCount > 0 && (
          <div className="admin-alert admin-alert-danger" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span><strong>Warehouse Alert:</strong> {lowStockCount} frames have critically low stock (≤ 5 units).</span>
          </div>
        )}

        <div className="card-box">
          <div className="card-box-header">
            <h2 className="card-box-title">Stock Overview & Direct Adjuster</h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Total Vault Items: <strong>{products.length}</strong>
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Thumbnail</th>
                  <th>Frame & Model</th>
                  <th>Brand</th>
                  <th>Unit Price</th>
                  <th>Current Stock</th>
                  <th>Vault Status</th>
                  <th>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {products.length > 0 ? (
                  products.map((p) => {
                    const brandName = (p as any).brand?.name || 'Rangparia';
                    const qty = stockEdits[p.id] !== undefined ? stockEdits[p.id] : (p.stock_quantity ?? 0);
                    const isLow = qty <= 5;
                    const isSaving = savingId === p.id;

                    return (
                      <tr key={p.id}>
                        <td style={{ width: 60 }}>
                          <img
                            src={p.primary_image || '/assets/images/placeholders/frame_placeholder.svg'}
                            alt=""
                            className="admin-inventory-thumb"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/images/placeholders/frame_placeholder.svg';
                            }}
                          />
                        </td>
                        <td>
                          <strong>{p.name}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>
                            SKU: {p.sku || 'N/A'} {p.model_number ? `• Mod: ${p.model_number}` : ''}
                          </div>
                        </td>
                        <td>{brandName}</td>
                        <td><strong>{formatPrice(p.price)}</strong></td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <input
                              type="number"
                              min={0}
                              value={qty}
                              onChange={(e) => handleStockChange(p.id, parseInt(e.target.value) || 0)}
                              className="form-control pf-sm"
                              style={{
                                width: 75,
                                color: isLow ? 'var(--status-danger-text)' : 'inherit',
                                borderColor: isLow ? 'var(--status-danger-border)' : 'var(--border-gold)'
                              }}
                            />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>pcs</span>
                          </div>
                        </td>
                        <td>
                          {qty === 0 ? (
                            <span className="pf-badge pf-badge-out">OUT OF STOCK</span>
                          ) : isLow ? (
                            <span className="pf-badge pf-badge-out">LOW ({qty})</span>
                          ) : (
                            <span className="pf-badge pf-badge-in">AVAILABLE ({qty})</span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => saveStock(p.id)}
                            disabled={isSaving}
                            className="btn-admin btn-admin-secondary"
                            style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                          >
                            <Save size={12} />
                            <span>{isSaving ? 'Updating...' : 'Save Stock'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-muted)' }}>
                      {loading ? 'Retrieving stock records...' : 'No inventory items recorded.'}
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
