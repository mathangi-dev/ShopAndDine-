import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Plus,
  Minus,
  ShoppingCart,
  Banknote,
  Truck,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { apiRequest, formatCurrency } from '../api/client';
import SmartImage from '../components/SmartImage';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setQty(1);
    apiRequest(`/products/${id}/`, { skipAuth: true })
      .then((res) => {
        if (active) {
          setProduct(res.product);
          setRelated(res.related_products || []);
        }
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="spinner-center">
        <Loader2 size={22} className="spin" /> Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container section">
        <div className="empty-state">
          <h2 className="font-display" style={{ marginBottom: 8 }}>Product Not Found</h2>
          <Link to="/shop" className="btn btn-primary btn-sm">Back to Shop</Link>
        </div>
      </div>
    );
  }

  const outOfStock = !product.is_available || product.stock <= 0;

  const handleAdd = async () => {
    setAdding(true);
    const res = await addToCart('product', product.id, qty, product.name);
    setAdding(false);
    if (res?.requiresAuth) {
      navigate('/login', { state: { from: `/products/${product.id}` } });
    }
  };

  return (
    <div className="container section-sm">
      <Link to="/shop" className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Products
      </Link>

      <div className="detail-grid">
        <div className="detail-image-frame">
          <SmartImage src={product.display_image} alt={product.name} variant="product" />
        </div>

        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            {product.category_name && <span className="badge badge-neutral">{product.category_name}</span>}
            {product.brand && <span className="badge badge-amber">{product.brand}</span>}
            {product.discount_percent > 0 && (
              <span className="badge badge-accent">{product.discount_percent}% OFF</span>
            )}
          </div>

          <h1 className="font-display" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', marginBottom: 12 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
            <span className="rating-pill" style={{ fontSize: '0.94rem' }}>
              <Star size={16} fill="currentColor" /> {Number(product.rating).toFixed(1)}
            </span>
            <span className={`badge ${outOfStock ? 'badge-danger' : 'badge-forest'}`}>
              {outOfStock ? 'Out of Stock' : `In Stock (${product.stock} available)`}
            </span>
          </div>

          <div className="price-block" style={{ marginBottom: 20 }}>
            <span style={{ fontSize: '2rem', fontWeight: 700 }}>{formatCurrency(product.price)}</span>
            {product.original_price && Number(product.original_price) > Number(product.price) && (
              <span className="price-old" style={{ fontSize: '1.1rem' }}>
                {formatCurrency(product.original_price)}
              </span>
            )}
          </div>

          <p style={{ color: 'var(--ink-soft)', fontSize: '0.98rem', lineHeight: 1.7, marginBottom: 26 }}>
            {product.description}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
            <div className="qty-stepper" style={{ height: 46 }}>
              <button
                type="button"
                disabled={qty <= 1 || outOfStock}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                style={{ width: 42, height: 44 }}
              >
                <Minus size={15} />
              </button>
              <span style={{ minWidth: 36, fontSize: '1rem' }}>{qty}</span>
              <button
                type="button"
                disabled={qty >= product.stock || outOfStock}
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                style={{ width: 42, height: 44 }}
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={outOfStock || adding}
              onClick={handleAdd}
              style={{ flex: 1, minWidth: 200 }}
            >
              <ShoppingCart size={18} />
              {outOfStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>

          <div className="card-static" style={{ display: 'grid', gap: 12, padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem' }}>
              <Banknote size={18} color="var(--forest)" />
              <span><strong>Cash on Delivery</strong> — no online payment required.</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem' }}>
              <Truck size={18} color="var(--accent)" />
              <span>Free delivery on orders of ₹999 or more (₹49 flat otherwise).</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.9rem' }}>
              <CheckCircle2 size={18} color="var(--forest)" />
              <span>Combine freely with restaurant dishes in one cart.</span>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section style={{ marginTop: 64 }}>
          <h2 className="section-title" style={{ marginBottom: 22 }}>You might also like</h2>
          <div className="grid-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
