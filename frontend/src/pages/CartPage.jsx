import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  UtensilsCrossed,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Banknote,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../api/client';
import SmartImage from '../components/SmartImage';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  const productItems = cart.items.filter((i) => i.item_type === 'product');
  const menuItems = cart.items.filter((i) => i.item_type === 'menu_item');
  const freeDeliveryThreshold = 999;
  const remainingForFree = Math.max(0, freeDeliveryThreshold - Number(cart.subtotal || 0));

  if (!cart.items.length) {
    return (
      <div className="container section">
        <div className="empty-state">
          <div className="empty-state-icon">
            <ShoppingCart size={26} />
          </div>
          <h2 className="font-display" style={{ fontSize: '1.8rem', marginBottom: 8 }}>Your cart is empty</h2>
          <p style={{ color: 'var(--muted)', maxWidth: 420, margin: '0 auto 22px' }}>
            Explore curated products or browse restaurant menus to add items to your cart.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/shop" className="btn btn-primary">
              <ShoppingBag size={16} /> Shop Products
            </Link>
            <Link to="/restaurants" className="btn btn-forest">
              <UtensilsCrossed size={16} /> Browse Menus
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const renderItem = (item) => (
    <div key={item.id} className="cart-item">
      <div className="cart-item-img">
        <SmartImage
          src={item.image_url}
          alt={item.item_name}
          variant={item.item_type === 'menu_item' ? 'restaurant' : 'product'}
        />
      </div>

      <div className="cart-item-info">
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
          {item.is_veg !== null && item.is_veg !== undefined && (
            <span className={`veg-mark ${item.is_veg ? '' : 'non-veg'}`} />
          )}
          <strong style={{ fontSize: '0.98rem' }}>{item.item_name}</strong>
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
          {item.source_name} &bull; {formatCurrency(item.unit_price)} each
        </div>
        {!item.is_available && (
          <span className="badge badge-danger" style={{ marginTop: 6 }}>Currently unavailable</span>
        )}
      </div>

      <div className="qty-stepper">
        <button
          type="button"
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
          aria-label="Decrease quantity"
        >
          <Minus size={14} />
        </button>
        <span>{item.quantity}</span>
        <button
          type="button"
          disabled={item.quantity >= item.max_stock}
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
          aria-label="Increase quantity"
        >
          <Plus size={14} />
        </button>
      </div>

      <strong style={{ minWidth: 82, textAlign: 'right', fontSize: '1rem' }}>
        {formatCurrency(item.line_total)}
      </strong>

      <button
        type="button"
        className="icon-btn danger"
        onClick={() => removeItem(item.id)}
        title="Remove item"
        aria-label="Remove item"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );

  return (
    <div className="container section-sm">
      <div className="section-header">
        <div>
          <div className="section-kicker">Your Basket</div>
          <h1 className="page-title">Shopping &amp; Dining Cart ({cart.total_items})</h1>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={clearCart}>
          <Trash2 size={14} /> Clear Cart
        </button>
      </div>

      <div className="two-col-layout">
        <div>
          {productItems.length > 0 && (
            <div className="cart-group">
              <div className="cart-group-title">
                <ShoppingBag size={15} /> Store Products ({productItems.length})
              </div>
              {productItems.map(renderItem)}
            </div>
          )}

          {menuItems.length > 0 && (
            <div className="cart-group">
              <div className="cart-group-title">
                <UtensilsCrossed size={15} /> Restaurant Dishes ({menuItems.length})
              </div>
              {menuItems.map(renderItem)}
            </div>
          )}
        </div>

        <aside className="summary-card">
          <h3 className="font-display" style={{ fontSize: '1.35rem', marginBottom: 14 }}>
            Order Summary
          </h3>

          {remainingForFree > 0 ? (
            <div className="alert alert-amber" style={{ fontSize: '0.82rem' }}>
              Add <strong>{formatCurrency(remainingForFree)}</strong> more for free delivery!
            </div>
          ) : (
            <div className="alert alert-success" style={{ fontSize: '0.82rem' }}>
              You unlocked <strong>free delivery</strong> on this order!
            </div>
          )}

          <div className="summary-row">
            <span>Subtotal ({cart.total_items} items)</span>
            <strong>{formatCurrency(cart.subtotal)}</strong>
          </div>
          <div className="summary-row">
            <span>Delivery Fee</span>
            <strong>{Number(cart.delivery_fee) === 0 ? 'FREE' : formatCurrency(cart.delivery_fee)}</strong>
          </div>
          <div className="summary-total">
            <span>Total Payable</span>
            <span>{formatCurrency(cart.total_amount)}</span>
          </div>

          <div className="cod-box" style={{ marginTop: 18 }}>
            <Banknote size={20} color="var(--forest)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: '0.83rem', color: 'var(--ink-soft)' }}>
              <strong style={{ color: 'var(--forest)', display: 'block' }}>Cash on Delivery Only</strong>
              No online payment is collected. Pay at your doorstep when delivered.
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            style={{ marginTop: 18 }}
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout <ArrowRight size={18} />
          </button>

          <Link
            to="/shop"
            className="btn btn-ghost btn-sm btn-block"
            style={{ marginTop: 8 }}
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
