import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  DollarSign,
  ShoppingBag,
  Utensils,
  Plus,
  Trash2,
  Check,
  X,
  Clock,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestId, setSelectedRestId] = useState(null);
  const [menu, setMenu] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({ total_orders: 0, total_revenue: 0, pending_orders: 0, active_orders: 0 });
  const [tab, setTab] = useState('orders');

  const [newCategory, setNewCategory] = useState('');
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '', category_id: '', is_vegetarian: true });

  useEffect(() => {
    if (!user) return;
    api
      .get('/restaurants/admin/my-restaurants')
      .then(({ data }) => {
        const list = data.restaurants || [];
        setRestaurants(list);
        if (list.length > 0) setSelectedRestId(list[0].id);
      })
      .catch(console.error);
  }, [user]);

  useEffect(() => {
    if (!selectedRestId) return;
    loadRestaurantData(selectedRestId);
  }, [selectedRestId]);

  async function loadRestaurantData(restId) {
    try {
      const [restRes, ordRes] = await Promise.all([
        api.get(`/restaurants/${restId}`),
        api.get(`/orders/restaurant/${restId}`),
      ]);
      setMenu(restRes.data.menu || []);
      setCategories(restRes.data.categories || []);
      setOrders(ordRes.data.orders || []);
      setStats(ordRes.data.stats || { total_orders: 0, total_revenue: 0, pending_orders: 0, active_orders: 0 });
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  }

  async function updateOrderStatus(orderId, status) {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      loadRestaurantData(selectedRestId);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    if (!newCategory.trim()) return;
    await api.post(`/restaurants/${selectedRestId}/categories`, { name: newCategory });
    setNewCategory('');
    loadRestaurantData(selectedRestId);
  }

  async function handleAddFoodItem(e) {
    e.preventDefault();
    await api.post(`/restaurants/${selectedRestId}/menu`, {
      ...newItem,
      price: Number(newItem.price),
      category_id: newItem.category_id || null,
    });
    setNewItem({ name: '', description: '', price: '', category_id: '', is_vegetarian: true });
    loadRestaurantData(selectedRestId);
  }

  async function toggleAvailability(item) {
    await api.put(`/restaurants/menu/${item.id}`, { is_available: !item.is_available });
    loadRestaurantData(selectedRestId);
  }

  async function deleteFoodItem(itemId) {
    await api.delete(`/restaurants/menu/${itemId}`);
    loadRestaurantData(selectedRestId);
  }

  if (!user || !['restaurant_admin', 'devops_admin'].includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Restaurant Admin Access Required</h1>
        <p className="text-sm text-slate-500 mt-2">Sign in with a Restaurant Admin account to manage menus and orders.</p>
      </div>
    );
  }

  const activeItemsCount = menu.filter((m) => m.is_available).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <LayoutDashboard className="w-6 h-6 text-orange-600" /> Restaurant Admin Portal
          </h1>
          <p className="text-sm text-slate-500">Manage orders, menus, and kitchen operations</p>
        </div>

        {restaurants.length > 0 && (
          <select
            value={selectedRestId || ''}
            onChange={(e) => setSelectedRestId(Number(e.target.value))}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-800"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.total_orders, icon: ShoppingBag, color: 'text-orange-600 bg-orange-50' },
          { label: 'Revenue Summary', value: `₹${stats.total_revenue.toFixed(0)}`, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Active Food Items', value: activeItemsCount, icon: Utensils, color: 'text-blue-600 bg-blue-50' },
          { label: 'Pending / Active', value: stats.pending_orders + stats.active_orders, icon: Clock, color: 'text-amber-600 bg-amber-50' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${card.color}`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">{card.label}</p>
              <p className="text-2xl font-extrabold text-slate-900">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {['orders', 'menu', 'categories'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-bold capitalize border-b-2 transition ${
              tab === t ? 'border-orange-600 text-orange-600' : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t === 'orders' ? 'Customer Orders' : t === 'menu' ? 'Food Menu' : 'Categories'}
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders yet for this restaurant.</p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                data-testid={`admin-order-${order.id}`}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-extrabold text-slate-900">Order #{order.id}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">₹{Number(order.total_amount).toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1">
                    Customer: <span className="font-semibold">{order.customer_name}</span> • {order.delivery_address}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {(order.items || []).map((i) => `${i.quantity}x ${i.item_name}`).join(', ')}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.status === 'pending' && (
                    <>
                      <button
                        onClick={() => updateOrderStatus(order.id, 'confirmed')}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => updateOrderStatus(order.id, 'rejected')}
                        className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {order.status === 'confirmed' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'preparing')}
                      data-testid={`btn-prepare-${order.id}`}
                      className="px-3.5 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold"
                    >
                      Start Preparing
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      onClick={() => updateOrderStatus(order.id, 'ready_for_pickup')}
                      data-testid={`btn-ready-${order.id}`}
                      className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                    >
                      Mark Ready for Pickup
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Menu Tab */}
      {tab === 'menu' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={handleAddFoodItem} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-3 h-fit">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-orange-600" /> Add Food Item
            </h2>
            <input
              type="text"
              required
              placeholder="Dish Name"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              placeholder="Description"
              value={newItem.description}
              onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="number"
              required
              placeholder="Price (₹)"
              value={newItem.price}
              onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={newItem.category_id}
              onChange={(e) => setNewItem({ ...newItem, category_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={newItem.is_vegetarian}
                onChange={(e) => setNewItem({ ...newItem, is_vegetarian: e.target.checked })}
              />
              Vegetarian
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-orange-600 text-white font-bold text-sm">
              Add Dish
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {menu.map((item) => (
              <div key={item.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900">{item.name}</h3>
                  <p className="text-xs text-slate-500">₹{Number(item.price).toFixed(2)} • {item.category_name || 'General'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleAvailability(item)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                      item.is_available ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {item.is_available ? 'Available' : 'Out of Stock'}
                  </button>
                  <button onClick={() => deleteFoodItem(item.id)} className="p-2 text-slate-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {tab === 'categories' && (
        <div className="max-w-lg space-y-4">
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              required
              placeholder="New category name..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-orange-600 text-white font-bold text-sm">
              Add
            </button>
          </form>
          <div className="space-y-2">
            {categories.map((c) => (
              <div key={c.id} className="p-3.5 rounded-xl bg-white border border-slate-100 flex justify-between items-center text-sm font-semibold">
                <span>{c.name}</span>
                <button
                  onClick={async () => {
                    await api.delete(`/restaurants/categories/${c.id}`);
                    loadRestaurantData(selectedRestId);
                  }}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
