import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, UtensilsCrossed, ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage';
import { formatCurrency } from '../api/client';

export default function RestaurantCard({ restaurant }) {
  return (
    <Link to={`/restaurants/${restaurant.id}`} className="card">
      <div className="card-media wide">
        <SmartImage src={restaurant.display_image} alt={restaurant.name} variant="restaurant" />
        <div className="card-badge-tl">
          <span className="badge badge-white">
            <Clock size={12} /> {restaurant.delivery_time_mins} mins
          </span>
          {!restaurant.is_open && <span className="badge badge-danger">Closed</span>}
        </div>
        <div className="card-badge-tr">
          <span className="badge badge-dark">
            <Star size={12} fill="#f5b942" color="#f5b942" /> {Number(restaurant.rating).toFixed(1)}
          </span>
        </div>
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span>{restaurant.cuisine_type}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <UtensilsCrossed size={12} /> {restaurant.menu_count} dishes
          </span>
        </div>
        <h3 className="card-title">{restaurant.name}</h3>
        <p className="card-text">{restaurant.description}</p>
        <div className="card-footer">
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)', fontWeight: 500 }}>
            Min order {formatCurrency(restaurant.min_order_amount)}
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: '0.86rem',
              fontWeight: 700,
              color: 'var(--forest)',
            }}
          >
            View Menu <ArrowRight size={15} />
          </span>
        </div>
      </div>
    </Link>
  );
}
