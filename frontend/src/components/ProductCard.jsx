import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, Plus, ShoppingCart } from 'lucide-react';
import SmartImage from './SmartImage';
import { formatCurrency } from '../api/client';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const outOfStock = !product.is_available || product.stock <= 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await addToCart('product', product.id, 1, product.name);
    if (res?.requiresAuth) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
    }
  };

  return (
    <Link to={`/products/${product.id}`} className="card">
      <div className="card-media">
        <SmartImage src={product.display_image} alt={product.name} variant="product" />
        <div className="card-badge-tl">
          {product.discount_percent > 0 && (
            <span className="badge badge-accent">{product.discount_percent}% OFF</span>
          )}
          {product.is_featured && !product.discount_percent && (
            <span className="badge badge-dark">Featured</span>
          )}
        </div>
        {outOfStock && (
          <div className="card-badge-tr">
            <span className="badge badge-danger">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span>{product.category_name || product.brand || 'Product'}</span>
          <span className="rating-pill">
            <Star size={13} fill="currentColor" /> {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <h3 className="card-title">{product.name}</h3>
        <p className="card-text">{product.description}</p>

        <div className="card-footer">
          <div className="price-block">
            <span className="price-now">{formatCurrency(product.price)}</span>
            {product.original_price && Number(product.original_price) > Number(product.price) && (
              <span className="price-old">{formatCurrency(product.original_price)}</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-dark btn-sm"
            disabled={outOfStock}
            onClick={handleAdd}
            title="Add to cart"
          >
            {outOfStock ? <ShoppingCart size={14} /> : <Plus size={14} />}
            {outOfStock ? 'Sold out' : 'Add'}
          </button>
        </div>
      </div>
    </Link>
  );
}
