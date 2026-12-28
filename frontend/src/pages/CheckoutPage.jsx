import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Banknote, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { apiRequest, formatCurrency } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, fetchCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/orders/', {
        method: 'POST',
        body: form,
      });
      setPlacedOrder(res.order);
      await fetchCart();
      toast.success(`Order ${res.order.order_number} placed successfully!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container section">
        <div className="card-static" style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center', padding: 40 }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: '50%',
              background: 'var(--forest-soft)',
              color: 'var(--forest)',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 18px',
            }}
          >
            <CheckCircle2 size={34} />
          </div>
          <div className="section-kicker" style={{ color: 'var(--forest)' }}>Order Confirmed</div>
          <h1 className="font-display" style={{ fontSize: '2.1rem', marginBottom: 10 }}>
            Thank you, {placedOrder.full_name}!
          </h1>
          <p style={{ color: 'var(--muted)', maxWidth: 460, margin: '0 auto 24px' }}>
            Your order <strong>{placedOrder.order_number}</strong> has been placed successfully. Please keep <strong>{formatCurrency(placedOrder.total_amount)}</strong> ready for <strong>Cash on Delivery</strong>.
          </p>

          <div
            style={{
              textAlign: 'left',
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: 18,
              marginBottom: 24,
            }}
          >
            <div className="summary-row">
              <span>Payment Method</span>
              <span className="badge badge-forest">Cash on Delivery</span>
            </div>
            <div className="summary-row">
              <span>Status</span>
              <span className="badge badge-amber">{placedOrder.status_display}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Address</span>
              <span style={{ textAlign: 'right', maxWidth: 280 }}>
                {placedOrder.address}, {placedOrder.city} – {placedOrder.postal_code}
              </span>
            </div>
            <div className="summary-total">
              <span>Total Amount</span>
              <span>{formatCurrency(placedOrder.total_amount)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary">View My Orders</Link>
            <Link to="/" className="btn btn-outline">Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h2 className="font-display" style={{ marginBottom: 8 }}>Nothing to check out</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
            Your cart is empty. Add products or dishes before checking out.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/shop')}>
            Go to Shop
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-sm">
      <Link to="/cart" className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={16} /> Back to Cart
      </Link>

      <div className="section-header" style={{ marginBottom: 22 }}>
        <div>
          <div className="section-kicker">Final Step</div>
          <h1 className="page-title">Delivery &amp; Order Confirmation</h1>
        </div>
      </div>

      <div className="two-col-layout">
        <form className="card-static" onSubmit={handlePlaceOrder}>
          <h3 className="font-display" style={{ fontSize: '1.35rem', marginBottom: 16 }}>
            Delivery Address
          </h3>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="co-name">Full Name</label>
              <input
                id="co-name"
                type="text"
                className="form-input"
                value={form.full_name}
                onChange={update('full_name')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="co-phone">Phone Number</label>
              <input
                id="co-phone"
                type="tel"
                className="form-input"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={update('phone')}
                required
              />
            </div>

            <div className="form-group full">
              <label className="form-label" htmlFor="co-address">Street Address / Apartment</label>
              <textarea
                id="co-address"
                className="form-textarea"
                placeholder="House/Flat no., building name, street, landmark"
                value={form.address}
                onChange={update('address')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="co-city">City</label>
              <input
                id="co-city"
                type="text"
                className="form-input"
                placeholder="Bengaluru"
                value={form.city}
                onChange={update('city')}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="co-pin">Postal / PIN Code</label>
              <input
                id="co-pin"
                type="text"
                className="form-input"
                placeholder="560001"
                value={form.postal_code}
                onChange={update('postal_code')}
                required
              />
            </div>

            <div className="form-group full">
              <label className="form-label" htmlFor="co-notes">Delivery Notes (optional)</label>
              <input
                id="co-notes"
                type="text"
                className="form-input"
                placeholder="e.g. Call upon arrival, no cutlery needed"
                value={form.notes}
                onChange={update('notes')}
              />
            </div>
          </div>

          <h3 className="font-display" style={{ fontSize: '1.2rem', margin: '20px 0 8px' }}>
            Payment Method
          </h3>
          <div className="cod-box">
            <Banknote size={22} color="var(--forest)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: '0.88rem' }}>
              <strong style={{ color: 'var(--forest)', display: 'block' }}>
                Cash on Delivery (COD) — Selected
              </strong>
              <span style={{ color: 'var(--ink-soft)' }}>
                No online payment or card details are required on this website. Simply pay the delivery partner upon arrival.
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg btn-block"
            disabled={submitting}
            style={{ marginTop: 22 }}
          >
            <CheckCircle2 size={18} />
            {submitting
              ? 'Placing Order...'
              : `Place Order (${formatCurrency(cart.total_amount)} COD)`}
          </button>
        </form>

        <aside className="summary-card">
          <h3 className="font-display" style={{ fontSize: '1.3rem', marginBottom: 14 }}>
            Items ({cart.total_items})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
            {cart.items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontSize: '0.88rem',
                }}
              >
                <span style={{ color: 'var(--ink-soft)' }}>
                  <strong style={{ color: 'var(--ink)' }}>{item.quantity}×</strong> {item.item_name}
                </span>
                <strong>{formatCurrency(item.line_total)}</strong>
              </div>
            ))}
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '12px 0' }} />
          <div className="summary-row">
            <span>Subtotal</span>
            <strong>{formatCurrency(cart.subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <strong>{Number(cart.delivery_fee) === 0 ? 'FREE' : formatCurrency(cart.delivery_fee)}</strong>
          </div>
          <div className="summary-total">
            <span>Payable on Delivery</span>
            <span>{formatCurrency(cart.total_amount)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
