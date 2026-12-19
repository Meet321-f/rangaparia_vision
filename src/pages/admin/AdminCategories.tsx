import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Category } from '../../types/database';
import { Plus, Trash2, Layers } from 'lucide-react';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [displayOrder, setDisplayOrder] = useState('0');
  const [image, setImage] = useState('/assets/images/placeholders/cat-men.svg');
  const [flash, setFlash] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .order('display_order', { ascending: true });
        if (error) throw error;
        if (data) setCategories(data);
      } catch (err: any) {
        console.warn('Categories error:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newCat = {
      name: name.trim(),
      slug,
      description: description.trim(),
      display_order: Number(displayOrder) || 0,
      image: image.trim()
    };

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.from('categories').insert([newCat]).select().single();
        if (error) throw error;
        if (data) setCategories((prev) => [...prev, data]);
        setFlash({ type: 'success', text: `Category "${name}" added successfully.` });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Failed to add category: ${err.message}` });
      }
    } else {
      const mock = { id: Date.now(), ...newCat };
      setCategories((prev) => [...prev, mock as any]);
      setFlash({ type: 'success', text: `Simulated: Category "${name}" added.` });
    }

    setName('');
    setDescription('');
    setDisplayOrder('0');
  };

  const handleDelete = async (id: number, catName: string) => {
    if (!window.confirm(`Delete category "${catName}"?`)) return;

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase.from('categories').delete().eq('id', id);
        if (error) throw error;
        setCategories((prev) => prev.filter((c) => c.id !== id));
        setFlash({ type: 'success', text: `Category "${catName}" removed.` });
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Cannot delete category: ${err.message}` });
      }
    } else {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setFlash({ type: 'success', text: `Category "${catName}" removed.` });
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Category Management</h1>
          <p>Curate taxonomy, gender divisions, and landing visuals</p>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className={`admin-alert admin-alert-${flash.type}`}>
            {flash.text}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '2rem' }}>
          {/* Add Category Form Box */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Create Category</h2>
            </div>

            <form onSubmit={handleAddCategory}>
              <div className="form-group">
                <label className="form-label">Category Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Designer Sunglasses"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Curated high-fashion UV-protective frames..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Display Order Index</label>
                <input
                  type="number"
                  className="form-control"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Thumbnail SVG / Image URL</label>
                <input
                  type="text"
                  className="form-control"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-admin btn-admin-primary" style={{ width: '100%' }}>
                <Plus size={14} /> Add Category
              </button>
            </form>
          </div>

          {/* Categories List */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Existing Divisions ({categories.length})</h2>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Visual</th>
                    <th>Category Name</th>
                    <th>Slug</th>
                    <th>Order</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.length > 0 ? (
                    categories.map((c) => (
                      <tr key={c.id}>
                        <td style={{ width: 50 }}>
                          <img
                            src={c.image || '/assets/images/placeholders/cat-men.svg'}
                            alt=""
                            className="admin-product-thumb"
                            style={{ width: 40, height: 32 }}
                          />
                        </td>
                        <td>
                          <strong>{c.name}</strong>
                          {c.description && (
                            <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>
                              {c.description}
                            </div>
                          )}
                        </td>
                        <td><code>{c.slug}</code></td>
                        <td>{c.display_order ?? 0}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id, c.name)}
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
                        {loading ? 'Loading categories...' : 'No categories configured.'}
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
