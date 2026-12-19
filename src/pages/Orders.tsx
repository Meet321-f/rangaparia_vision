import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types/database';
import { formatPrice } from '../lib/utils';
import { ShoppingBag, Truck, Calendar, Clock, ArrowRight, ShieldCheck } from 'lucide-react';

export const Orders: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      setLoading(true);
      if (isSupabaseConfigured && user?.email) {
        try {
          const { data } = await supabase
            .from('orders')
            .select(`
              *,
              order_items (*)
            `)
            .eq('customer_email', user.email.toLowerCase().trim())
            .order('id', { ascending: false });

          setOrders(data || []);
        } catch (e) {
          console.warn('Orders fetch error:', e);
          setOrders([]);
        }
      } else {
        setOrders([]);
      }
      setLoading(false);
    }

    loadOrders();
  }, [user]);

  return (
    <div className="bg-ivory min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div data-scroll-reveal="up">
          <span className="text-xs uppercase tracking-wider text-champagne-dark font-bold">Client History</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">Your Orders & Invoices</h1>
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 bg-white rounded-3xl border border-ivory-border" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-ivory-border space-y-4" data-scroll-reveal="zoom">
            <ShoppingBag className="w-12 h-12 text-charcoal-muted mx-auto opacity-40" />
            <h3 className="font-serif text-xl font-bold text-charcoal">No Orders Placed Yet</h3>
            <p className="text-xs text-charcoal-muted">Discover our curated designer sunglasses and optical frames.</p>
            <Link to="/shop" className="inline-block px-6 py-2.5 bg-burgundy text-white rounded-full text-xs font-semibold">
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-6" data-reveal-stagger>
            {orders.map((ord) => (
              <div key={ord.id} className="bg-white rounded-3xl p-6 sm:p-8 border border-ivory-border shadow-sm space-y-4" data-scroll-reveal="up">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-ivory-border gap-2">
                  <div>
                    <span className="font-mono text-base font-bold text-burgundy">{ord.order_number}</span>
                    <p className="text-[11px] text-charcoal-muted">
                      Placed on {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : 'Recent'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-burgundy/10 text-burgundy text-xs font-bold rounded-full uppercase tracking-wider">
                      {ord.order_status}
                    </span>
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-medium rounded-full">
                      {ord.payment_method.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-3">
                  {ord.order_items?.map((item) => (
                    <div key={item.id} className="flex justify-between items-center text-xs">
                      <div>
                        <p className="font-semibold text-charcoal">{item.product_name}</p>
                        <p className="text-[11px] text-charcoal-muted">Qty: {item.quantity} • SKU: {item.product_sku}</p>
                      </div>
                      <span className="font-bold text-burgundy">{formatPrice(item.total_price)}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-ivory-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs">
                  <div>
                    <span className="text-charcoal-muted">Delivery Address: </span>
                    <span className="font-semibold text-charcoal">{ord.shipping_address}, {ord.shipping_city}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-charcoal-muted">Grand Total: </span>
                    <span className="font-bold text-burgundy text-base">{formatPrice(ord.total_amount)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
