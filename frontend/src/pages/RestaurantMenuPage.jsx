import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Phone,
  Plus,
  Minus,
  Star,
  Search,
  Loader2,
  Leaf,
  Award,
} from 'lucide-react';
import { apiRequest, formatCurrency } from '../api/client';
import SmartImage from '../components/SmartImage';
import { useCart } from '../context/CartContext';

export default function RestaurantMenuPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, updateQuantity, getItemQuantity } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('ALL');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/restaurants/${id}/`, { skipAuth: true })
      .then((res) => {
        if (active) setRestaurant(res);
      })
      .catch(() => {
        if (active) setRestaurant(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const sections = restaurant?.sections || [];

  const groupedMenu = useMemo(() => {
    const items = (restaurant?.menu_items || []).filter((dish) => {
      if (activeSection !== 'ALL' && dish.section !== activeSection) return false;
      if (vegOnly && !dish.is_veg) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          dish.name.toLowerCase().includes(q) ||
          (dish.description || '').toLowerCase().includes(q)
        );
      }
      return true;
    });

    const groups = {};
    items.forEach((dish) => {
      if (!groups[dish.section]) groups[dish.section] = [];
      groups[dish.section].push(dish);
    });
    return Object.entries(groups);
  }, [restaurant, activeSection, vegOnly, search]);

  if (loading) {
    return (
      <div className="spinner-center">
        <Loader2 size={22} className="spin" /> Loading restaurant menu...
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h2 className="font-display" style={{ marginBottom: 8 }}>Restaurant Not Found</h2>
          <Link to="/restaurants" className="btn btn-forest btn-sm">Back to Restaurants</Link>
        </div>
      </div>
    );
  }

  const handleAddDish = async (dish) => {
    const res = await addToCart('menu_item', dish.id, 1, dish.name);
    if (res?.requiresAuth) {
      navigate('/login', { state: { from: `/restaurants/${restaurant.id}` } });
    }
  };

  return (
    <div className="container section-sm">
      <Link to="/restaurants" className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}>
        <ArrowLeft size={16} /> Back to Restaurants
      </Link>

      <div className="restaurant-hero">
        <div className="restaurant-hero-content">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-forest">{restaurant.cuisine_type}</span>
            <span className={`badge ${restaurant.is_open ? 'badge-neutral' : 'badge-danger'}`}>
              {restaurant.is_open ? 'Open Now' : 'Currently Closed'}
            </span>
          </div>

          <h1 className="font-display" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>
            {restaurant.name}
          </h1>
          <p style={{ color: 'var(--ink-soft)', margin: 0, maxWidth: 560 }}>
            {restaurant.description}
          </p>

          <div className="info-pills" style={{ marginTop: 4 }}>
            <span className="info-pill">
              <Star size={14} fill="#c47d16" color="#c47d16" /> {Number(restaurant.rating).toFixed(1)}
            </span>
            <span className="info-pill">
              <Clock size={14} /> {restaurant.delivery_time_mins} mins
            </span>
            <span className="info-pill">
              Min {formatCurrency(restaurant.min_order_amount)}
            </span>
            <span className="info-pill">
              <MapPin size={14} /> {restaurant.address}
            </span>
            {restaurant.phone && (
              <span className="info-pill">
                <Phone size={14} /> {restaurant.phone}
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Hours: {restaurant.opening_hours}
          </span>
        </div>

        <div className="restaurant-hero-media">
          <SmartImage src={restaurant.display_image} alt={restaurant.name} variant="restaurant" />
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box">
          <Search size={17} />
          <input
            type="text"
            className="search-input"
            placeholder={`Search ${restaurant.name}'s menu...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          type="button"
          className={`chip forest ${vegOnly ? 'active' : ''}`}
          style={{ height: 44 }}
          onClick={() => setVegOnly((v) => !v)}
        >
          <Leaf size={15} /> Veg Only
        </button>
      </div>

      <div className="chip-row" style={{ marginBottom: 28 }}>
        <button
          type="button"
          className={`chip forest ${activeSection === 'ALL' ? 'active' : ''}`}
          onClick={() => setActiveSection('ALL')}
        >
          Full Menu ({restaurant.menu_items?.length || 0})
        </button>
        {sections.map((section) => (
          <button
            key={section}
            type="button"
            className={`chip forest ${activeSection === section ? 'active' : ''}`}
            onClick={() => setActiveSection(section)}
          >
            {section}
          </button>
        ))}
      </div>

      {groupedMenu.length === 0 ? (
        <div className="empty-state">
          <h3 className="font-display" style={{ marginBottom: 6 }}>No dishes match your filter</h3>
          <p style={{ color: 'var(--muted)' }}>Try toggling Veg Only off or clearing your search.</p>
        </div>
      ) : (
        groupedMenu.map(([sectionName, dishes]) => (
          <div key={sectionName} style={{ marginBottom: 36 }}>
            <h2
              className="font-display"
              style={{
                fontSize: '1.45rem',
                marginBottom: 14,
                paddingBottom: 8,
                borderBottom: '1px solid var(--border)',
              }}
            >
              {sectionName}
              <span style={{ fontSize: '0.9rem', color: 'var(--muted)', fontFamily: 'var(--font-sans)', marginLeft: 8, fontWeight: 500 }}>
                ({dishes.length})
              </span>
            </h2>

            <div className="menu-list">
              {dishes.map((dish) => {
                const cartEntry = getItemQuantity('menu_item', dish.id);
                const unavailable = !dish.is_available || !restaurant.is_open;
                return (
                  <div key={dish.id} className="menu-row">
                    <div className="menu-row-info">
                      <div className="menu-row-top">
                        <span className={`veg-mark ${dish.is_veg ? '' : 'non-veg'}`} title={dish.is_veg ? 'Vegetarian' : 'Non-vegetarian'} />
                        <h3 className="menu-row-title">{dish.name}</h3>
                        {dish.is_bestseller && (
                          <span className="badge badge-amber">
                            <Award size={12} /> Bestseller
                          </span>
                        )}
                        {!dish.is_available && <span className="badge badge-danger">Unavailable</span>}
                      </div>
                      <p className="menu-row-desc">{dish.description}</p>
                      <strong style={{ fontSize: '1.05rem' }}>{formatCurrency(dish.price)}</strong>
                    </div>

                    <div className="menu-row-action">
                      {cartEntry ? (
                        <div className="qty-stepper">
                          <button
                            type="button"
                            onClick={() => updateQuantity(cartEntry.id, cartEntry.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span>{cartEntry.quantity}</span>
                          <button
                            type="button"
                            disabled={unavailable}
                            onClick={() => updateQuantity(cartEntry.id, cartEntry.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-forest btn-sm"
                          disabled={unavailable}
                          onClick={() => handleAddDish(dish)}
                        >
                          <Plus size={15} /> {unavailable ? 'Unavailable' : 'Add Dish'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
