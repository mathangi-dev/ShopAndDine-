import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Loader2, UtensilsCrossed } from 'lucide-react';
import { apiRequest } from '../api/client';
import RestaurantCard from '../components/RestaurantCard';

export default function RestaurantsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category') || '';
  const sortBy = searchParams.get('sort') || 'featured';
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const appliedSearch = searchParams.get('search') || '';

  useEffect(() => {
    apiRequest('/categories/?type=restaurant', { skipAuth: true })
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

    apiRequest(`/restaurants/?${qs.toString()}`, { skipAuth: true })
      .then((res) => {
        if (active) setRestaurants(res);
      })
      .catch(() => {
        if (active) setRestaurants([]);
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
          <div className="section-kicker" style={{ color: 'var(--forest)' }}>Restaurants &amp; Menus</div>
          <h1 className="page-title">Order Fresh Dining</h1>
          <p className="page-subtitle">
            Explore local kitchens, search dishes directly, and add menu items to your Cash on Delivery cart.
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
                placeholder="Search restaurants, cuisines, or dish names..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-forest" style={{ height: 44 }}>
              Search
            </button>
            <select
              className="select-input"
              value={sortBy}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort restaurants"
            >
              <option value="featured">Sort: Featured</option>
              <option value="rating">Highest Rated</option>
              <option value="delivery_time">Fastest Delivery</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </form>

          <div className="chip-row" style={{ marginBottom: 28 }}>
            <button
              type="button"
              className={`chip forest ${selectedCategory === '' ? 'active' : ''}`}
              onClick={() => updateParam('category', '')}
            >
              All Cuisines
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`chip forest ${selectedCategory === cat.slug ? 'active' : ''}`}
                onClick={() => updateParam('category', cat.slug)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="spinner-center">
              <Loader2 size={22} className="spin" /> Loading restaurants...
            </div>
          ) : restaurants.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <UtensilsCrossed size={24} />
              </div>
              <h3 className="font-display" style={{ marginBottom: 6 }}>No restaurants found</h3>
              <p style={{ color: 'var(--muted)', marginBottom: 16 }}>
                Try another cuisine or search keyword.
              </p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams({});
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
