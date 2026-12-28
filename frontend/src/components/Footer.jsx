import React from 'react';
import { Link } from 'react-router-dom';
import { Banknote } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand" style={{ marginBottom: 12, display: 'inline-flex' }}>
              <span className="brand-mark">S</span>
              <span>
                Shop <span className="amp">&amp;</span> Dine
              </span>
            </Link>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', maxWidth: 320, margin: '8px 0 14px' }}>
              A unified marketplace bringing curated everyday products and beloved local restaurant menus into one seamless cart.
            </p>
            <span className="badge badge-forest">
              <Banknote size={14} /> Cash on Delivery Only
            </span>
          </div>

          <div>
            <h4>Explore</h4>
            <ul className="footer-links">
              <li><Link to="/shop">Shop All Products</Link></li>
              <li><Link to="/restaurants">Browse Restaurants</Link></li>
              <li><Link to="/cart">Your Cart</Link></li>
              <li><Link to="/orders">Track Orders</Link></li>
            </ul>
          </div>

          <div>
            <h4>Account</h4>
            <ul className="footer-links">
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/register">Create Account</Link></li>
              <li><Link to="/admin">Admin Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4>Tech Stack</h4>
            <ul className="footer-links">
              <li>React + Vite Frontend</li>
              <li>Django REST Backend</li>
              <li>MySQL Database</li>
              <li>JWT Authentication</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} Shop &amp; Dine. Built with React, Django &amp; MySQL.</span>
          <span>No online payment required — Pay Cash on Delivery.</span>
        </div>
      </div>
    </footer>
  );
}
