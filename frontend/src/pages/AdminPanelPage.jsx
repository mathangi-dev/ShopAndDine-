import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Tag,
  ShoppingBag,
  UtensilsCrossed,
  ChefHat,
  Package,
  Users,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { apiRequest, formatCurrency, formatDate } from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import SmartImage from '../components/SmartImage';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'restaurants', label: 'Restaurants', icon: UtensilsCrossed },
  { id: 'menu-items', label: 'Menu Items', icon: ChefHat },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'users', label: 'Users', icon: Users },
];

const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing / Packing' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_BADGE = {
  pending: 'badge-amber',
  confirmed: 'badge-info',
  preparing: 'badge-info',
  out_for_delivery: 'badge-accent',
  delivered: 'badge-forest',
  cancelled: 'badge-danger',
};

const EMPTY_CATEGORY = { name: '', category_type: 'product', description: '', image_url: '' };
const EMPTY_PRODUCT = {
  category: '',
  name: '',
  brand: '',
  description: '',
  price: '',
  original_price: '',
  stock: 20,
  rating: '4.50',
  image_url: '',
  is_featured: false,
  is_available: true,
};
const EMPTY_RESTAURANT = {
  category: '',
  name: '',
  cuisine_type: '',
  description: '',
  address: '',
  phone: '',
  opening_hours: '10:00 AM - 10:30 PM',
  delivery_time_mins: 30,
  min_order_amount: '200.00',
  rating: '4.50',
  image_url: '',
  is_featured: false,
  is_open: true,
};
const EMPTY_MENU_ITEM = {
  restaurant: '',
  name: '',
  section: 'Main Course',
  description: '',
  price: '',
  image_url: '',
  is_veg: true,
  is_bestseller: false,
  is_available: true,
};

export default function AdminPanelPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [menuFilterRestaurant, setMenuFilterRestaurant] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalEntity, setModalEntity] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, catsRes, prodsRes, restsRes, menuRes, ordRes, usrRes] = await Promise.all([
        apiRequest('/admin/stats/'),
        apiRequest('/admin/categories/'),
        apiRequest('/admin/products/'),
        apiRequest('/admin/restaurants/'),
        apiRequest('/admin/menu-items/'),
        apiRequest('/admin/orders/'),
        apiRequest('/admin/users/'),
      ]);
      setStats(statsRes.stats || {});
      setRecentOrders(statsRes.recent_orders || []);
      setCategories(catsRes);
      setProducts(prodsRes);
      setRestaurants(restsRes);
      setMenuItems(menuRes);
      setOrders(ordRes);
      setUsers(usrRes);
    } catch (err) {
      toast.error(`Failed to load admin data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCreate = (entity) => {
    setModalEntity(entity);
    setEditingId(null);
    if (entity === 'categories') setForm({ ...EMPTY_CATEGORY });
    if (entity === 'products') setForm({ ...EMPTY_PRODUCT });
    if (entity === 'restaurants') setForm({ ...EMPTY_RESTAURANT });
    if (entity === 'menu-items') {
      setForm({
        ...EMPTY_MENU_ITEM,
        restaurant: menuFilterRestaurant || (restaurants[0]?.id ?? ''),
      });
    }
    setModalOpen(true);
  };

  const openEdit = (entity, item) => {
    setModalEntity(entity);
    setEditingId(item.id);
    if (entity === 'categories') {
      setForm({
        name: item.name || '',
        category_type: item.category_type || 'product',
        description: item.description || '',
        image_url: item.image_url || '',
      });
    } else if (entity === 'products') {
      setForm({
        category: item.category ?? '',
        name: item.name || '',
        brand: item.brand || '',
        description: item.description || '',
        price: item.price || '',
        original_price: item.original_price || '',
        stock: item.stock ?? 0,
        rating: item.rating || '4.50',
        image_url: item.image_url || '',
        is_featured: Boolean(item.is_featured),
        is_available: Boolean(item.is_available),
      });
    } else if (entity === 'restaurants') {
      setForm({
        category: item.category ?? '',
        name: item.name || '',
        cuisine_type: item.cuisine_type || '',
        description: item.description || '',
        address: item.address || '',
        phone: item.phone || '',
        opening_hours: item.opening_hours || '',
        delivery_time_mins: item.delivery_time_mins ?? 30,
        min_order_amount: item.min_order_amount || '0.00',
        rating: item.rating || '4.50',
        image_url: item.image_url || '',
        is_featured: Boolean(item.is_featured),
        is_open: Boolean(item.is_open),
      });
    } else if (entity === 'menu-items') {
      setForm({
        restaurant: item.restaurant ?? '',
        name: item.name || '',
        section: item.section || 'Main Course',
        description: item.description || '',
        price: item.price || '',
        image_url: item.image_url || '',
        is_veg: Boolean(item.is_veg),
        is_bestseller: Boolean(item.is_bestseller),
        is_available: Boolean(item.is_available),
      });
    }
    setModalOpen(true);
  };

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if ('category' in payload && payload.category === '') payload.category = null;
      if ('original_price' in payload && payload.original_price === '') payload.original_price = null;

      const endpoint = editingId
        ? `/admin/${modalEntity}/${editingId}/`
        : `/admin/${modalEntity}/`;
      const method = editingId ? 'PATCH' : 'POST';

      await apiRequest(endpoint, { method, body: payload });
      toast.success(editingId ? 'Updated successfully!' : 'Created successfully!');
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entity, id, label) => {
    if (!window.confirm(`Delete "${label}"? This action cannot be undone.`)) return;
    try {
      await apiRequest(`/admin/${entity}/${id}/`, { method: 'DELETE' });
      toast.success(`Deleted "${label}".`);
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleOrderStatusChange = async (orderId, status) => {
    try {
      const updated = await apiRequest(`/admin/orders/${orderId}/`, {
        method: 'PATCH',
        body: { status },
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setRecentOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      toast.success(`Order ${updated.order_number} marked as ${updated.status_display}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleUserFlag = async (userObj, field) => {
    try {
      const updated = await apiRequest(`/admin/users/${userObj.id}/`, {
        method: 'PATCH',
        body: { [field]: !userObj[field] },
      });
      setUsers((prev) => prev.map((u) => (u.id === userObj.id ? updated : u)));
      toast.success(`Updated ${updated.username}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filteredMenuItems = menuFilterRestaurant
    ? menuItems.filter((m) => String(m.restaurant) === String(menuFilterRestaurant))
    : menuItems;

  const productCategories = categories.filter((c) => c.category_type === 'product');
  const restaurantCategories = categories.filter((c) => c.category_type === 'restaurant');

  return (
    <>
      <section className="page-banner">
        <div className="container" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div className="section-kicker" style={{ color: 'var(--forest)' }}>Administration</div>
            <h1 className="page-title">Admin Control Panel</h1>
            <p className="page-subtitle">
              Add, edit, and delete products, restaurants, menu items, categories, orders, and user accounts.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={loadAll} disabled={loading}>
              <RefreshCw size={14} /> Refresh
            </button>
            <a
              href="http://127.0.0.1:8000/admin/"
              target="_blank"
              rel="noreferrer"
              className="btn btn-dark btn-sm"
            >
              Django Admin ↗
            </a>
          </div>
        </div>
      </section>

      <div className="container section-sm">
        <div className="admin-tabs">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`admin-tab ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="spinner-center">
            <Loader2 size={22} className="spin" /> Loading admin panel...
          </div>
        ) : (
          <>
            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <>
                <div className="kpi-grid">
                  <div className="kpi-card">
                    <div className="kpi-label">Total Revenue (Active)</div>
                    <div className="kpi-value">{formatCurrency(stats.revenue)}</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Total Orders</div>
                    <div className="kpi-value">
                      {stats.orders ?? 0}
                      <span style={{ fontSize: '0.82rem', fontFamily: 'var(--font-sans)', color: 'var(--amber)', marginLeft: 8 }}>
                        {stats.pending_orders ?? 0} pending
                      </span>
                    </div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Products</div>
                    <div className="kpi-value">{stats.products ?? 0}</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">Restaurants / Dishes</div>
                    <div className="kpi-value">
                      {stats.restaurants ?? 0} / {stats.menu_items ?? 0}
                    </div>
                  </div>
                </div>

                <div className="table-card">
                  <div className="table-toolbar">
                    <h3 className="font-display" style={{ fontSize: '1.25rem' }}>Recent Orders</h3>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveTab('orders')}>
                      Manage all orders
                    </button>
                  </div>
                  <div className="table-scroll">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Total</th>
                          <th>Status</th>
                          <th>Placed</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.length === 0 ? (
                          <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>No orders yet.</td></tr>
                        ) : (
                          recentOrders.map((o) => (
                            <tr key={o.id}>
                              <td><strong>{o.order_number}</strong></td>
                              <td>{o.full_name} ({o.username})</td>
                              <td>{o.items.length}</td>
                              <td><strong>{formatCurrency(o.total_amount)}</strong></td>
                              <td><span className={`badge ${STATUS_BADGE[o.status]}`}>{o.status_display}</span></td>
                              <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>{formatDate(o.created_at)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* PRODUCTS */}
            {activeTab === 'products' && (
              <div className="table-card">
                <div className="table-toolbar">
                  <h3 className="font-display" style={{ fontSize: '1.25rem' }}>Products ({products.length})</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('products')}>
                    <Plus size={15} /> Add Product
                  </button>
                </div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <div className="cell-main">
                              <div className="table-thumb">
                                <SmartImage src={p.display_image} alt={p.name} variant="product" />
                              </div>
                              <div>
                                <strong>{p.name}</strong>
                                <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{p.brand || '—'}</div>
                              </div>
                            </div>
                          </td>
                          <td>{p.category_name || '—'}</td>
                          <td>
                            <strong>{formatCurrency(p.price)}</strong>
                            {p.original_price && (
                              <div style={{ fontSize: '0.76rem', color: 'var(--muted)', textDecoration: 'line-through' }}>
                                {formatCurrency(p.original_price)}
                              </div>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${p.stock <= 5 ? 'badge-danger' : 'badge-neutral'}`}>{p.stock}</span>
                          </td>
                          <td>
                            <span className={`badge ${p.is_available ? 'badge-forest' : 'badge-danger'}`}>
                              {p.is_available ? 'Active' : 'Hidden'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                              <button type="button" className="icon-btn" onClick={() => openEdit('products', p)} title="Edit">
                                <Pencil size={14} />
                              </button>
                              <button type="button" className="icon-btn danger" onClick={() => handleDelete('products', p.id, p.name)} title="Delete">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* RESTAURANTS */}
            {activeTab === 'restaurants' && (
              <div className="table-card">
                <div className="table-toolbar">
                  <h3 className="font-display" style={{ fontSize: '1.25rem' }}>Restaurants ({restaurants.length})</h3>
                  <button type="button" className="btn btn-forest btn-sm" onClick={() => openCreate('restaurants')}>
                    <Plus size={15} /> Add Restaurant
                  </button>
                </div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Restaurant</th>
                        <th>Cuisine</th>
                        <th>Delivery</th>
                        <th>Menu</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {restaurants.map((r) => (
                        <tr key={r.id}>
                          <td>
                            <div className="cell-main">
                              <div className="table-thumb">
                                <SmartImage src={r.display_image} alt={r.name} variant="restaurant" />
                              </div>
                              <div>
                                <strong>{r.name}</strong>
                                <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{r.address}</div>
                              </div>
                            </div>
                          </td>
                          <td>{r.cuisine_type}</td>
                          <td>{r.delivery_time_mins} mins</td>
                          <td>{r.menu_count} dishes</td>
                          <td>
                            <span className={`badge ${r.is_open ? 'badge-forest' : 'badge-danger'}`}>
                              {r.is_open ? 'Open' : 'Closed'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                              <button type="button" className="icon-btn" onClick={() => openEdit('restaurants', r)} title="Edit">
                                <Pencil size={14} />
                              </button>
                              <button type="button" className="icon-btn danger" onClick={() => handleDelete('restaurants', r.id, r.name)} title="Delete">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* MENU ITEMS */}
            {activeTab === 'menu-items' && (
              <div className="table-card">
                <div className="table-toolbar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <h3 className="font-display" style={{ fontSize: '1.25rem' }}>
                      Menu Items ({filteredMenuItems.length})
                    </h3>
                    <select
                      className="select-input"
                      style={{ height: 36, fontSize: '0.84rem' }}
                      value={menuFilterRestaurant}
                      onChange={(e) => setMenuFilterRestaurant(e.target.value)}
                    >
                      <option value="">All Restaurants</option>
                      {restaurants.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </div>
                  <button type="button" className="btn btn-forest btn-sm" onClick={() => openCreate('menu-items')}>
                    <Plus size={15} /> Add Dish
                  </button>
                </div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Dish</th>
                        <th>Restaurant</th>
                        <th>Section</th>
                        <th>Price</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMenuItems.map((m) => (
                        <tr key={m.id}>
                          <td>
                            <strong>{m.name}</strong>
                            {m.is_bestseller && (
                              <span className="badge badge-amber" style={{ marginLeft: 8 }}>Best</span>
                            )}
                          </td>
                          <td>{m.restaurant_name}</td>
                          <td>{m.section}</td>
                          <td><strong>{formatCurrency(m.price)}</strong></td>
                          <td>
                            <span className={`badge ${m.is_veg ? 'badge-forest' : 'badge-danger'}`}>
                              {m.is_veg ? 'Veg' : 'Non-Veg'}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${m.is_available ? 'badge-forest' : 'badge-danger'}`}>
                              {m.is_available ? 'Available' : 'Off'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                              <button type="button" className="icon-btn" onClick={() => openEdit('menu-items', m)} title="Edit">
                                <Pencil size={14} />
                              </button>
                              <button type="button" className="icon-btn danger" onClick={() => handleDelete('menu-items', m.id, m.name)} title="Delete">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CATEGORIES */}
            {activeTab === 'categories' && (
              <div className="table-card">
                <div className="table-toolbar">
                  <h3 className="font-display" style={{ fontSize: '1.25rem' }}>Categories ({categories.length})</h3>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => openCreate('categories')}>
                    <Plus size={15} /> Add Category
                  </button>
                </div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Slug</th>
                        <th>Linked Items</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((c) => (
                        <tr key={c.id}>
                          <td><strong>{c.name}</strong></td>
                          <td>
                            <span className={`badge ${c.category_type === 'restaurant' ? 'badge-forest' : 'badge-accent'}`}>
                              {c.category_type}
                            </span>
                          </td>
                          <td style={{ color: 'var(--muted)' }}>{c.slug}</td>
                          <td>
                            {c.category_type === 'product'
                              ? `${c.product_count} products`
                              : `${c.restaurant_count} restaurants`}
                          </td>
                          <td>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                              <button type="button" className="icon-btn" onClick={() => openEdit('categories', c)} title="Edit">
                                <Pencil size={14} />
                              </button>
                              <button type="button" className="icon-btn danger" onClick={() => handleDelete('categories', c.id, c.name)} title="Delete">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ORDERS */}
            {activeTab === 'orders' && (
              <div className="table-card">
                <div className="table-toolbar">
                  <h3 className="font-display" style={{ fontSize: '1.25rem' }}>Orders ({orders.length})</h3>
                  <span className="badge badge-forest">All Orders: Cash on Delivery</span>
                </div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer &amp; Phone</th>
                        <th>Address</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <strong>{o.order_number}</strong>
                            <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{formatDate(o.created_at)}</div>
                          </td>
                          <td>
                            <strong>{o.full_name}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{o.phone}</div>
                          </td>
                          <td style={{ maxWidth: 220, fontSize: '0.82rem', color: 'var(--ink-soft)' }}>
                            {o.address}, {o.city}
                          </td>
                          <td>
                            {o.items.map((it) => (
                              <div key={it.id} style={{ fontSize: '0.8rem' }}>
                                {it.quantity}× {it.item_name}
                              </div>
                            ))}
                          </td>
                          <td><strong>{formatCurrency(o.total_amount)}</strong></td>
                          <td>
                            <select
                              className="form-select"
                              style={{ padding: '6px 10px', fontSize: '0.82rem', minWidth: 150 }}
                              value={o.status}
                              onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st.value} value={st.value}>{st.label}</option>
                              ))}
                            </select>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="icon-btn danger"
                              onClick={() => handleDelete('orders', o.id, o.order_number)}
                              title="Delete order"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* USERS */}
            {activeTab === 'users' && (
              <div className="table-card">
                <div className="table-toolbar">
                  <h3 className="font-display" style={{ fontSize: '1.25rem' }}>Registered Users ({users.length})</h3>
                </div>
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Username</th>
                        <th>Email</th>
                        <th>Orders</th>
                        <th>Role</th>
                        <th>Active</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <strong>{u.username}</strong>
                            <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                              {`${u.first_name} ${u.last_name}`.trim() || '—'}
                            </div>
                          </td>
                          <td>{u.email || '—'}</td>
                          <td>{u.order_count}</td>
                          <td>
                            <button
                              type="button"
                              className={`badge ${u.is_staff ? 'badge-forest' : 'badge-neutral'}`}
                              style={{ border: 'none', cursor: 'pointer' }}
                              onClick={() => handleToggleUserFlag(u, 'is_staff')}
                              title="Click to toggle Admin role"
                            >
                              {u.is_staff ? 'Admin' : 'Customer'}
                            </button>
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`badge ${u.is_active ? 'badge-info' : 'badge-danger'}`}
                              style={{ border: 'none', cursor: 'pointer' }}
                              onClick={() => handleToggleUserFlag(u, 'is_active')}
                              title="Click to toggle Active status"
                            >
                              {u.is_active ? 'Active' : 'Disabled'}
                            </button>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="icon-btn danger"
                              onClick={() => handleDelete('users', u.id, u.username)}
                              title="Delete user"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${editingId ? 'Edit' : 'Add'} ${
          modalEntity === 'categories'
            ? 'Category'
            : modalEntity === 'products'
              ? 'Product'
              : modalEntity === 'restaurants'
                ? 'Restaurant'
                : 'Menu Item'
        }`}
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="admin-entity-form" className="btn btn-primary btn-sm" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create'}
            </button>
          </>
        }
      >
        <form id="admin-entity-form" onSubmit={handleSave}>
          {modalEntity === 'categories' && (
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-input" value={form.name || ''} onChange={(e) => setField('name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={form.category_type || 'product'} onChange={(e) => setField('category_type', e.target.value)}>
                  <option value="product">Product</option>
                  <option value="restaurant">Restaurant</option>
                </select>
              </div>
              <div className="form-group full">
                <label className="form-label">Image URL</label>
                <input className="form-input" value={form.image_url || ''} onChange={(e) => setField('image_url', e.target.value)} placeholder="https://..." />
              </div>
              <div className="form-group full">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={form.description || ''} onChange={(e) => setField('description', e.target.value)} />
              </div>
            </div>
          )}

          {modalEntity === 'products' && (
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input className="form-input" value={form.name || ''} onChange={(e) => setField('name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Brand</label>
                <input className="form-input" value={form.brand || ''} onChange={(e) => setField('brand', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category ?? ''} onChange={(e) => setField('category', e.target.value)}>
                  <option value="">None</option>
                  {productCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Stock</label>
                <input type="number" min="0" className="form-input" value={form.stock ?? 0} onChange={(e) => setField('stock', Number(e.target.value))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input type="number" step="0.01" min="0.01" className="form-input" value={form.price || ''} onChange={(e) => setField('price', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Original Price (₹, optional)</label>
                <input type="number" step="0.01" min="0.01" className="form-input" value={form.original_price || ''} onChange={(e) => setField('original_price', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Rating (0–5)</label>
                <input type="number" step="0.1" min="0" max="5" className="form-input" value={form.rating || '4.5'} onChange={(e) => setField('rating', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input className="form-input" value={form.image_url || ''} onChange={(e) => setField('image_url', e.target.value)} placeholder="https://..." />
              </div>
              <div className="form-group full">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={form.description || ''} onChange={(e) => setField('description', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="checkbox-row">
                  <input type="checkbox" checked={Boolean(form.is_available)} onChange={(e) => setField('is_available', e.target.checked)} />
                  Available for purchase
                </label>
              </div>
              <div className="form-group">
                <label className="checkbox-row">
                  <input type="checkbox" checked={Boolean(form.is_featured)} onChange={(e) => setField('is_featured', e.target.checked)} />
                  Featured on homepage
                </label>
              </div>
            </div>
          )}

          {modalEntity === 'restaurants' && (
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Restaurant Name</label>
                <input className="form-input" value={form.name || ''} onChange={(e) => setField('name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Cuisine Type</label>
                <input className="form-input" value={form.cuisine_type || ''} onChange={(e) => setField('cuisine_type', e.target.value)} placeholder="e.g. Italian, Pizza" required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category ?? ''} onChange={(e) => setField('category', e.target.value)}>
                  <option value="">None</option>
                  {restaurantCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone || ''} onChange={(e) => setField('phone', e.target.value)} />
              </div>
              <div className="form-group full">
                <label className="form-label">Address</label>
                <input className="form-input" value={form.address || ''} onChange={(e) => setField('address', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Opening Hours</label>
                <input className="form-input" value={form.opening_hours || ''} onChange={(e) => setField('opening_hours', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Time (mins)</label>
                <input type="number" min="5" className="form-input" value={form.delivery_time_mins ?? 30} onChange={(e) => setField('delivery_time_mins', Number(e.target.value))} />
              </div>
              <div className="form-group">
                <label className="form-label">Min Order (₹)</label>
                <input type="number" step="0.01" min="0" className="form-input" value={form.min_order_amount || '0'} onChange={(e) => setField('min_order_amount', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Rating (0–5)</label>
                <input type="number" step="0.1" min="0" max="5" className="form-input" value={form.rating || '4.5'} onChange={(e) => setField('rating', e.target.value)} />
              </div>
              <div className="form-group full">
                <label className="form-label">Image URL</label>
                <input className="form-input" value={form.image_url || ''} onChange={(e) => setField('image_url', e.target.value)} placeholder="https://..." />
              </div>
              <div className="form-group full">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={form.description || ''} onChange={(e) => setField('description', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="checkbox-row">
                  <input type="checkbox" checked={Boolean(form.is_open)} onChange={(e) => setField('is_open', e.target.checked)} />
                  Currently Open
                </label>
              </div>
              <div className="form-group">
                <label className="checkbox-row">
                  <input type="checkbox" checked={Boolean(form.is_featured)} onChange={(e) => setField('is_featured', e.target.checked)} />
                  Featured on homepage
                </label>
              </div>
            </div>
          )}

          {modalEntity === 'menu-items' && (
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Restaurant</label>
                <select className="form-select" value={form.restaurant ?? ''} onChange={(e) => setField('restaurant', e.target.value)} required>
                  <option value="">Select restaurant</option>
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Dish Name</label>
                <input className="form-input" value={form.name || ''} onChange={(e) => setField('name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Menu Section</label>
                <input className="form-input" value={form.section || ''} onChange={(e) => setField('section', e.target.value)} placeholder="e.g. Starters, Pizzas, Main Course" required />
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input type="number" step="0.01" min="0.01" className="form-input" value={form.price || ''} onChange={(e) => setField('price', e.target.value)} required />
              </div>
              <div className="form-group full">
                <label className="form-label">Image URL (optional)</label>
                <input className="form-input" value={form.image_url || ''} onChange={(e) => setField('image_url', e.target.value)} placeholder="https://..." />
              </div>
              <div className="form-group full">
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={form.description || ''} onChange={(e) => setField('description', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="checkbox-row">
                  <input type="checkbox" checked={Boolean(form.is_veg)} onChange={(e) => setField('is_veg', e.target.checked)} />
                  Vegetarian
                </label>
              </div>
              <div className="form-group">
                <label className="checkbox-row">
                  <input type="checkbox" checked={Boolean(form.is_bestseller)} onChange={(e) => setField('is_bestseller', e.target.checked)} />
                  Bestseller
                </label>
              </div>
              <div className="form-group">
                <label className="checkbox-row">
                  <input type="checkbox" checked={Boolean(form.is_available)} onChange={(e) => setField('is_available', e.target.checked)} />
                  Available
                </label>
              </div>
            </div>
          )}
        </form>
      </Modal>
    </>
  );
}
