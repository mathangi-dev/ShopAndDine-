import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Loader2, ShoppingBag } from 'lucide-react';
import { apiRequest } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || '';
  const sortBy = searchParams.get('sort') || 'featured';
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const appliedSearch = searchParams.get('search') || '';

  useEffect(() => {
    apiRequest('/categories/?type=product', { skipAuth: true })
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const qs = new URLSearchParams();
    if (selectedCategory) qs.set('category', selectedCategory);
    if (appliedSearch) qs.set('search', appliedSearch);
    if (sortBy) qs.set('sort', sortBy);

    apiRequest(`/products/?${qs.toString()}`, { skipAuth: true })
      .then((res) => {
        if (active) setProducts(res);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory, appliedSearch, sortBy]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <div className="section-kicker">Shop &amp; Dine Marketplace</div>
          <h1 className="page-title">Curated Products</h1>
          <p className="page-subtitle">
            Browse electronics, homeware, fashion, and daily essentials stored in the database.
          </p>
        </div>
      </section>

      <section className="section-sm">
        <div className="container">
          <form className="filter-bar" onSubmit={handleSearchSubmit}>
            <div className="search-box">
              <Search size={17} />
              <input
                type="text"
                className="search-input"
                placeholder="Search products, brands, or descriptions..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-dark" style={{ height: 44 }}>
              Search
            </button>
            <select
              className="select-input"
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </form>

          <div className="chip-row" style={{ marginBottom: 28 }}>
            <button
              type="button"
              className={`chip ${selectedCategory === '' ? 'active' : ''}`}
              onClick={() => updateParam('category', '')}
            >
              All Products
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`chip ${selectedCategory === cat.slug ? 'active' : ''}`}
                onClick={() => updateParam('category', cat.slug)}
              >
                {cat.name}
                <span style={{ opacity: 0.65, fontSize: '0.78rem' }}>({cat.product_count})</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="spinner-center">
              <Loader2 size={22} className="spin" /> Loading products...
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <ShoppingBag size={24} />
              </div>
              <h3 className="font-display" style={{ marginBottom: 6 }}>No products matched</h3>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
                Try clearing your search or choosing a different category.
              </p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams({});
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
