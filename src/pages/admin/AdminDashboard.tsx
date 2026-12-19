import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { Order, Appointment, Product } from '../../types/database';
import { formatPrice } from '../../lib/utils';
import { RefreshCw, Plus, Image } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);

  // Metrics data
  const [orders, setOrders] = useState<Order[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const [ordRes, apptRes, prodRes] = await Promise.all([
          supabase.from('orders').select('*').order('id', { ascending: false }),
          supabase.from('appointments').select('*').order('appointment_date', { ascending: false }),
          supabase.from('products').select('*').order('id', { ascending: false })
        ]);

        if (ordRes.data) setOrders(ordRes.data);
        if (apptRes.data) setAppointments(apptRes.data);
        if (prodRes.data) setProducts(prodRes.data);
      } catch (err) {
        console.warn('Dashboard fetch error:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!authLoading && isAdmin) {
      fetchDashboardData();
    }
  }, [authLoading, isAdmin]);

  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.order_status === 'pending').length;
  const totalProducts = products.length;
  const lowStockCount = products.filter((p) => (p.stock_quantity ?? 0) <= 5).length;
  const totalAppointments = appointments.length;
  const pendingAppointments = appointments.filter((a) => a.status === 'pending').length;

  const recentOrders = orders.slice(0, 5);
  const recentAppointments = appointments.slice(0, 5);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Executive Dashboard</h1>
          <p>Real-time analytics and inventory management for Rangparia Opticals, Bilimora</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            onClick={fetchDashboardData}
            className="btn-admin btn-admin-secondary"
            title="Refresh database records"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>
          <Link to="/admin/products/add" className="btn-admin btn-admin-primary">
            <Plus size={16} />
            <span>Add Product</span>
          </Link>
          <Link to="/admin/banners" className="btn-admin btn-admin-secondary">
            <Image size={15} />
            <span>Hero Banners</span>
          </Link>
        </div>
      </header>

      <div className="admin-content-body">
        {/* Stats Cards Row (Real database metrics) */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div>
              <div className="stat-label">Total Revenue</div>
              <div className="stat-value">{formatPrice(totalRevenue)}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
            <div>
              <div className="stat-label">Orders ({pendingOrders} Pending)</div>
              <div className="stat-value">{totalOrders}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
            </div>
            <div>
              <div className="stat-label">Active Inventory ({lowStockCount} Low)</div>
              <div className="stat-value">{totalProducts}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div>
              <div className="stat-label">Appointments ({pendingAppointments} Pending)</div>
              <div className="stat-value">{totalAppointments}</div>
            </div>
          </div>
        </div>

        {/* Two-Column Grid: Recent Orders & Upcoming Appointments */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '2rem' }}>
          {/* Recent Orders Box */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Recent Patron Orders</h2>
              <Link to="/admin/orders" className="btn-admin btn-admin-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>
                View All Orders
              </Link>
            </div>

            {recentOrders.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order Ref</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id}>
                        <td><strong>{order.order_number}</strong></td>
                        <td>{order.customer_name}</td>
                        <td><strong>{formatPrice(order.total_amount)}</strong></td>
                        <td>
                          <span className={`status-pill status-${order.order_status}`}>
                            {order.order_status?.toUpperCase()}
                          </span>
                        </td>
                        <td>
                          <Link
                            to={`/admin/orders?view=${order.id}`}
                            className="btn-admin btn-admin-secondary"
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                          >
                            Review
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '2rem 0' }}>
                No orders recorded yet.
              </p>
            )}
          </div>

          {/* Clinic Appointments Box */}
          <div className="card-box">
            <div className="card-box-header">
              <h2 className="card-box-title">Clinic Consultations</h2>
              <Link to="/admin/appointments" className="btn-admin btn-admin-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>
                Manage
              </Link>
            </div>

            {recentAppointments.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Date & Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAppointments.map((apt) => (
                      <tr key={apt.id}>
                        <td>
                          <strong>{apt.full_name}</strong>
                          <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>{apt.phone}</div>
                        </td>
                        <td>
                          <div>{formatDate(apt.appointment_date)}</div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>{apt.preferred_time}</div>
                        </td>
                        <td>
                          <span className={`status-pill status-${apt.status}`}>
                            {apt.status?.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--admin-text-muted)', fontSize: '0.88rem', textAlign: 'center', padding: '2rem 0' }}>
                No clinic appointments booked.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
