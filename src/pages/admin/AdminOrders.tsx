import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Order, OrderItem, PaymentStatus } from '../../types/database';
import { formatPrice } from '../../lib/utils';
import { Package, X, Check, RefreshCw } from 'lucide-react';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [statusDraft, setStatusDraft] = useState<{
    order_status: Order['order_status'];
    payment_status: PaymentStatus;
  }>({
    order_status: 'pending',
    payment_status: 'pending'
  });
  const [flash, setFlash] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const [searchParams, setSearchParams] = useSearchParams();
  const viewId = searchParams.get('view');

  const fetchOrders = async () => {
    setLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items(*)')
          .order('id', { ascending: false });

        if (error) throw error;
        if (data) setOrders(data);
      } catch (err: any) {
        console.warn('Orders fetch error:', err);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (viewId && orders.length > 0) {
      const found = orders.find((o) => String(o.id) === String(viewId));
      if (found) {
        openOrderDrawer(found);
      }
    }
  }, [viewId, orders]);

  const openOrderDrawer = async (order: Order) => {
    setSelectedOrder(order);
    setStatusDraft({
      order_status: order.order_status,
      payment_status: order.payment_status || 'pending'
    });

    if (order.order_items && order.order_items.length > 0) {
      setOrderItems(order.order_items);
    } else if (isSupabaseConfigured) {
      setItemsLoading(true);
      try {
        const { data } = await supabase
          .from('order_items')
          .select('*')
          .eq('order_id', order.id);
        if (data) setOrderItems(data);
      } catch (e) {
        console.warn('Order items error:', e);
      }
      setItemsLoading(false);
    }
  };

  const closeDrawer = () => {
    setSelectedOrder(null);
    setSearchParams({});
  };

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    if (isSupabaseConfigured) {
      try {
        const { error } = await supabase
          .from('orders')
          .update({
            order_status: statusDraft.order_status,
            payment_status: statusDraft.payment_status
          })
          .eq('id', selectedOrder.id);

        if (error) throw error;
        setFlash({ type: 'success', text: `Order #${selectedOrder.order_number} status updated.` });
        setOrders((prev) =>
          prev.map((o) =>
            o.id === selectedOrder.id
              ? { ...o, order_status: statusDraft.order_status, payment_status: statusDraft.payment_status as PaymentStatus }
              : o
          )
        );
        setSelectedOrder((prev) =>
          prev ? { ...prev, order_status: statusDraft.order_status, payment_status: statusDraft.payment_status as PaymentStatus } : null
        );
      } catch (err: any) {
        setFlash({ type: 'danger', text: `Update failed: ${err.message}` });
      }
    } else {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id
            ? { ...o, order_status: statusDraft.order_status, payment_status: statusDraft.payment_status as PaymentStatus }
            : o
        )
      );
      setFlash({ type: 'success', text: `Simulated order status update.` });
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <>
      <header className="admin-header">
        <div className="admin-page-title">
          <h1>Order Management</h1>
          <p>Review customer orders, dispatch logistics, and payment verification</p>
        </div>
        <div>
          <button
            type="button"
            onClick={fetchOrders}
            className="btn-admin btn-admin-secondary"
            title="Refresh database records"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <div className="admin-content-body">
        {flash && (
          <div className={`admin-alert admin-alert-${flash.type}`}>
            {flash.text}
          </div>
        )}

        <div className="card-box">
          <div className="card-box-header">
            <h2 className="card-box-title">Clientele Purchase Ledger</h2>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Total Orders: <strong>{orders.length}</strong>
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th>Customer Information</th>
                  <th>Placed Date</th>
                  <th>Total Amount</th>
                  <th>Payment Status</th>
                  <th>Fulfillment Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.length > 0 ? (
                  orders.map((o) => (
                    <tr key={o.id}>
                      <td><strong>{o.order_number}</strong></td>
                      <td>
                        <strong>{o.customer_name || 'Valued Patron'}</strong>
                        <div style={{ fontSize: '0.72rem', color: 'var(--admin-text-muted)' }}>
                          {o.customer_phone || ''} {o.customer_email ? `• ${o.customer_email}` : ''}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.78rem' }}>{formatDate(o.created_at)}</td>
                      <td><strong>{formatPrice(o.total_amount)}</strong></td>
                      <td>
                        <span className={`status-pill status-${o.payment_status === 'paid' ? 'delivered' : 'pending'}`}>
                          {o.payment_status?.toUpperCase() || 'PENDING'}
                        </span>
                      </td>
                      <td>
                        <span className={`status-pill status-${o.order_status}`}>
                          {o.order_status?.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchParams({ view: String(o.id) });
                            openOrderDrawer(o);
                          }}
                          className="btn-admin btn-admin-secondary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--admin-text-muted)' }}>
                      {loading ? 'Retrieving orders...' : 'No orders recorded yet.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Review Modal / Drawer matching PHP orders.php */}
        {selectedOrder && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '1rem'
            }}
          >
            <div
              className="card-box"
              style={{
                width: '100%',
                maxWidth: '720px',
                maxHeight: '90vh',
                overflowY: 'auto',
                position: 'relative',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-gold-bright)',
                boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-gold)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                <div>
                  <h3 className="card-box-title" style={{ fontSize: '1.4rem' }}>
                    Order #{selectedOrder.order_number}
                  </h3>
                  <div style={{ fontSize: '0.75rem', color: 'var(--admin-text-muted)' }}>
                    Booked on {formatDate(selectedOrder.created_at)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeDrawer}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Patron & Shipping Details */}
              <div className="order-address" style={{ marginTop: 0, marginBottom: '1.25rem' }}>
                <h4 style={{ color: 'var(--gold-primary)', fontSize: '0.85rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Delivery Destination & Patron Information
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>PATRON NAME</span>
                    <div style={{ fontWeight: 600 }}>{selectedOrder.customer_name}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>CONTACT TELEPHONE</span>
                    <div>{selectedOrder.customer_phone || 'N/A'}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>EMAIL</span>
                    <div>{selectedOrder.customer_email || 'N/A'}</div>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>SHIPPING ADDRESS</span>
                    <div>{selectedOrder.shipping_address || 'Atelier Store Pickup (Bilimora)'}</div>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ color: 'var(--text-primary)', fontSize: '0.85rem', marginBottom: '0.6rem', fontWeight: 700 }}>
                  Order Line Items
                </h4>
                {itemsLoading ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Loading items...</p>
                ) : orderItems.length > 0 ? (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Item Description</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderItems.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.product_name || `Product #${item.product_id}`}</strong></td>
                          <td>{item.quantity}</td>
                          <td>{formatPrice(item.unit_price)}</td>
                          <td><strong>{formatPrice(item.total_price || (Number(item.unit_price) * item.quantity))}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0.5rem 0' }}>
                    Order Total: <strong>{formatPrice(selectedOrder.total_amount)}</strong>
                  </div>
                )}
              </div>

              {/* Status Update Form */}
              <form onSubmit={handleStatusUpdate} className="order-status-panel">
                <h4 style={{ color: 'var(--gold-primary)', fontSize: '0.85rem', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Fulfillment & Payment Adjustment
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Order Fulfillment Status</label>
                    <select
                      className="form-control"
                      value={statusDraft.order_status}
                      onChange={(e) => setStatusDraft({ ...statusDraft, order_status: e.target.value as any })}
                    >
                      <option value="pending">PENDING</option>
                      <option value="processing">PROCESSING</option>
                      <option value="shipped">SHIPPED</option>
                      <option value="delivered">DELIVERED</option>
                      <option value="cancelled">CANCELLED</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Payment Status</label>
                    <select
                      className="form-control"
                      value={statusDraft.payment_status}
                      onChange={(e) => setStatusDraft({ ...statusDraft, payment_status: e.target.value as PaymentStatus })}
                    >
                      <option value="pending">PENDING</option>
                      <option value="paid">PAID (CONFIRMED)</option>
                      <option value="failed">FAILED / REFUNDED</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                  <button type="button" onClick={closeDrawer} className="btn-admin btn-admin-secondary">
                    Close
                  </button>
                  <button type="submit" className="btn-admin btn-admin-primary">
                    Update Order Status
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
