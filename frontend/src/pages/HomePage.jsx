import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  ShoppingBag,
  Sparkles,
  Truck,
  UtensilsCrossed,
  Loader2,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import ProductCard from '../components/ProductCard';
import RestaurantCard from '../components/RestaurantCard';

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/home/', { skipAuth: true })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-eyebrow">
              <Sparkles size={14} /> One Cart. Everyday Goods &amp; Fresh Dining.
            </span>
            <h1 className="hero-title">
              Shop curated essentials &amp; <em>dine</em> from local kitchens.
            </h1>
            <p className="hero-subtitle">
              Discover handpicked lifestyle products and browse full restaurant menus in one place. Add everything to a single cart and place orders effortlessly with Cash on Delivery.
            </p>
            <div className="hero-ctas">
              <Link to="/shop" className="btn btn-primary btn-lg">
                <ShoppingBag size={18} /> Explore Products
              </Link>
              <Link to="/restaurants" className="btn btn-forest btn-lg">
                <UtensilsCrossed size={18} /> Browse Menus
              </Link>
            </div>
            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>{data?.stats?.products ?? '—'}</strong>
                <span>Curated Products</span>
              </div>
              <div className="hero-metric">
                <strong>{data?.stats?.restaurants ?? '—'}</strong>
                <span>Local Restaurants</span>
              </div>
              <div className="hero-metric">
                <strong>{data?.stats?.menu_items ?? '—'}</strong>
                <span>Menu Dishes</span>
              </div>
              <div className="hero-metric">
                <strong>COD</strong>
                <span>Zero Online Payment</span>
              </div>
            </div>
          </div>

          <div className="hero-visuals">
            <Link to="/shop" className="hero-card">
              <img src="/images/shop-hero.jpg" alt="Curated lifestyle products" />
              <div className="hero-card-overlay">
                <small>Retail Marketplace</small>
                <strong>
                  <span>Shop Everyday Essentials</span>
                  <ArrowUpRight size={22} />
                </strong>
              </div>
            </Link>
            <Link to="/restaurants" className="hero-card">
              <img src="/images/dine-hero.jpg" alt="Fresh restaurant dishes" />
              <div className="hero-card-overlay">
                <small>Restaurant Menus</small>
                <strong>
                  <span>Order Fresh Dining</span>
                  <ArrowUpRight size={22} />
                </strong>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {loading && (
        <div className="spinner-center">
          <Loader2 size={22} className="spin" /> Loading catalog from database...
        </div>
      )}

      {error && (
        <div className="container section-sm">
          <div className="alert alert-error">
            Could not load data from the Django backend: {error}. Make sure the backend server is running at port 8000.
          </div>
        </div>
      )}

      {data && (
        <>
          <section className="section">
            <div className="container">
              <div className="section-header">
                <div>
                  <div className="section-kicker">Shop Highlights</div>
                  <h2 className="section-title">Trending Products</h2>
                  <p className="section-desc">Live inventory fetched directly from the MySQL database.</p>
                </div>
                <Link to="/shop" className="btn btn-outline btn-sm">
                  View all products <ArrowRight size={15} />
                </Link>
              </div>

              {data.product_categories?.length > 0 && (
                <div className="chip-row" style={{ marginBottom: 24 }}>
                  {data.product_categories.map((cat) => (
                    <Link key={cat.id} to={`/shop?category=${cat.slug}`} className="chip">
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}

              <div className="grid-4">
                {data.featured_products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>

          <section className="section" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
            <div className="container">
              <div className="section-header">
                <div>
                  <div className="section-kicker" style={{ color: 'var(--forest)' }}>Dine Highlights</div>
                  <h2 className="section-title">Popular Restaurants</h2>
                  <p className="section-desc">Click any restaurant to explore its complete live menu.</p>
                </div>
                <Link to="/restaurants" className="btn btn-outline btn-sm">
                  All restaurants <ArrowRight size={15} />
                </Link>
              </div>

              <div className="grid-3">
                {data.featured_restaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <div className="section-kicker">How It Works</div>
              <h2 className="section-title">Simple ordering, zero online payment friction</h2>
            </div>
          </div>

          <div className="steps-strip">
            <div className="step-card">
              <div className="step-icon">
                <ShoppingBag size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>1. Mix Products &amp; Dishes</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
                Browse electronics, homeware, apparel, and full restaurant menus. Add both to your single persistent cart.
              </p>
            </div>
            <div className="step-card">
              <div className="step-icon forest">
                <Truck size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>2. Place Your Order</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
                Enter your delivery address and confirm immediately. Track order status from Pending to Delivered anytime.
              </p>
            </div>
            <div className="step-card">
              <div className="step-icon">
                <Banknote size={22} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 6 }}>3. Pay Cash on Delivery</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
                No card details or online payment gateways needed — simply pay when your order arrives at your doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
