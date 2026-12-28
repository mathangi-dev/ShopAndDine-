import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  UtensilsCrossed,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, resetLocalCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    resetLocalCart();
    setMobileOpen(false);
    toast.info('You have signed out.');
    navigate('/');
  };

  const initials = (user?.first_name?.[0] || user?.username?.[0] || 'U').toUpperCase();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <span className="brand-mark">S</span>
          <span>
            Shop <span className="amp">&amp;</span> Dine
          </span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/shop" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <ShoppingBag size={15} /> Shop
          </NavLink>
          <NavLink to="/restaurants" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <UtensilsCrossed size={15} /> Dine
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Package size={15} /> Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `nav-link admin-link ${isActive ? 'active' : ''}`}
            >
              <ShieldCheck size={15} /> Admin Panel
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="cart-btn" aria-label="Shopping cart">
            <ShoppingCart size={17} />
            <span className="desktop-only">Cart</span>
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>

          {isAuthenticated ? (
            <>
              <div className="user-pill desktop-only" title={user?.email || user?.username}>
                <span className="user-avatar">{initials}</span>
                <span>{user?.first_name || user?.username}</span>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm desktop-only"
                onClick={handleLogout}
              >
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <div className="desktop-only" style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" end className="nav-link" onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/shop" className="nav-link" onClick={() => setMobileOpen(false)}>
            <ShoppingBag size={15} /> Shop Products
          </NavLink>
          <NavLink to="/restaurants" className="nav-link" onClick={() => setMobileOpen(false)}>
            <UtensilsCrossed size={15} /> Restaurants &amp; Menus
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className="nav-link" onClick={() => setMobileOpen(false)}>
              <Package size={15} /> My Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className="nav-link admin-link" onClick={() => setMobileOpen(false)}>
              <ShieldCheck size={15} /> Admin Panel
            </NavLink>
          )}
          <hr style={{ width: '100%', border: 'none', borderTop: '1px solid var(--border)', margin: '6px 0' }} />
          {isAuthenticated ? (
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogOut size={14} /> Sign Out ({user?.username})
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => setMobileOpen(false)}>
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
