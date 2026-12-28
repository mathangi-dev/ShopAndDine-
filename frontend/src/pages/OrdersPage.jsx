import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Loader2, Banknote, MapPin, XCircle } from 'lucide-react';
import { apiRequest, formatCurrency, formatDate } from '../api/client';
import { useToast } from '../context/ToastContext';

const STATUS_BADGE = {
  pending: 'badge-amber',
  confirmed: 'badge-info',
  preparing: 'badge-info',
  out_for_delivery: 'badge-accent',
  delivered: 'badge-forest',
  cancelled: 'badge-danger',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadOrders = () => {
    setLoading(true);
    apiRequest('/orders/')
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async (orderId) => {
    try {
      const updated = await apiRequest(`/orders/${orderId}/cancel/`, { method: 'POST' });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      toast.info(`Order ${updated.order_number} cancelled.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="container section-sm">
      <div className="section-header">
        <div>
          <div className="section-kicker">Order History</div>
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">Track every product and restaurant order placed on your account.</p>
        </div>
      </div>

      {loading ? (
        <div className="spinner-center">
          <Loader2 size={22} className="spin" /> Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Package size={26} />
          </div>
          <h3 className="font-display" style={{ marginBottom: 8 }}>No orders yet</h3>
          <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
            Place your first Cash on Delivery order from the shop or any restaurant menu.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <Link to="/shop" className="btn btn-primary btn-sm">Shop Products</Link>
            <Link to="/restaurants" className="btn btn-forest btn-sm">Browse Restaurants</Link>
          </div>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: '1.08rem' }}>{order.order_number}</strong>
                  <span className={`badge ${STATUS_BADGE[order.status] || 'badge-neutral'}`}>
                    {order.status_display}
                  </span>
                  <span className="badge badge-forest">
                    <Banknote size={12} /> {order.payment_method_display}
                  </span>
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 5 }}>
                  Placed on {formatDate(order.created_at)}
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  {formatCurrency(order.total_amount)}
                </div>
                {order.status === 'pending' && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    style={{ marginTop: 8 }}
                    onClick={() => handleCancel(order.id)}
                  >
                    <XCircle size={13} /> Cancel Order
                  </button>
                )}
              </div>
            </div>

            <div className="order-items-mini">
              {order.items.map((item) => (
                <div key={item.id} className="order-item-line">
                  <div>
                    <span className={`badge ${item.item_type === 'menu_item' ? 'badge-forest' : 'badge-neutral'}`} style={{ marginRight: 8 }}>
                      {item.item_type === 'menu_item' ? 'Dish' : 'Product'}
                    </span>
                    <strong>{item.quantity}×</strong> {item.item_name}{' '}
                    <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                      ({item.source_name})
                    </span>
                  </div>
                  <strong>{formatCurrency(item.line_total)}</strong>
                </div>
              ))}
            </div>

            <div
              style={{
                paddingTop: 12,
                borderTop: '1px solid var(--border)',
                fontSize: '0.84rem',
                color: 'var(--muted)',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                flexWrap: 'wrap',
              }}
            >
              <MapPin size={14} />
              <span>
                {order.full_name} &bull; {order.phone} &bull; {order.address}, {order.city} – {order.postal_code}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
