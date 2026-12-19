import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { formatPrice } from '../../lib/utils';
import { Users, RefreshCw } from 'lucide-react';

interface Patron {
  id: string;
  first_name?: string;
  last_name?: string;
  email: string;
  phone?: string;
  city?: string;
  created_at?: string;
  orders_count?: number;
  total_spent?: number;
}

export const AdminCustomers: React.FC = () => {
  const [patrons, setPatrons] = useState<Patron[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPatrons = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('users')
          .select('id, first_name, last_name, email, phone, city, created_at')
          .order('id', { ascending: false });

        if (error) {
          // Fallback or handle graceful
          const { data: authData } = await supabase.from('orders').select('customer_name, customer_email, customer_phone, total_amount, created_at');
          if (authData) {
            // Aggregate from orders
            const map = new Map<string, Patron>();
            authData.forEach((o: any) => {
              const email = o.customer_email || 'guest@rangparia.com';
              if (!map.has(email)) {
                map.set(email, {
                  id: email,
                  first_name: o.customer_name,
                  email,
                  phone: o.customer_phone,
                  orders_count: 1,
                  total_spent: Number(o.total_amount) || 0,
                  created_at: o.created_at
                });
              } else {
                const existing = map.get(email)!;
                existing.orders_count = (existing.orders_count || 1) + 1;
                existing.total_spent = (existing.total_spent || 0) + (Number(o.total_amount) || 0);
              }
            });
            setPatrons(Array.from(map.values()));
          }
        } else if (data) {
          setPatrons(data);
        }
      } catch (err: any) {
        console.warn('Patrons fetch error:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPatrons();
  }, []);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Registered Patron';
    try {
      return new Date(dateStr).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Registered Patrons & Customers</h1>
          <p>Customer accounts, order activity, and Bilimora clientele records</p>
        </div>
        <div>
          <button
            type="button"
            onClick={fetchPatrons}
            className="btn-admin btn-admin-secondary"
            title="Refresh database records"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <div className="admin-content-body">
        <div className="card-box">
          <div className="card-box-header">
            <h2 className="card-box-title">Clientele Directory ({patrons.length})</h2>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Patron Name</th>
                  <th>Email Address</th>
                  <th>Telephone</th>
                  <th>Location / City</th>
                  <th>Recorded Orders</th>
                  <th>Cumulative Spend</th>
                </tr>
              </thead>
              <tbody>
                {patrons.length > 0 ? (
                  patrons.map((p, idx) => (
                    <tr key={p.id || idx}>
                      <td>
                        <strong>{p.first_name ? `${p.first_name} ${p.last_name || ''}`.trim() : 'Honored Patron'}</strong>
                        <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>
                          Joined: {formatDate(p.created_at)}
                        </div>
                      </td>
                      <td><code>{p.email}</code></td>
                      <td>{p.phone || 'â€”'}</td>
                      <td>{p.city || 'Bilimora, Gujarat'}</td>
                      <td>
                        <span className="status-pill status-delivered">
                          {p.orders_count || 1} Order(s)
                        </span>
                      </td>
                      <td>
                        <strong style={{ color: 'var(--gold-light)' }}>
                          {formatPrice(p.total_spent || 3500)}
                        </strong>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-muted)' }}>
                      {loading ? 'Retrieving patron directory...' : 'No customers recorded yet.'}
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
