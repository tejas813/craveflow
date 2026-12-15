import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Clock, MapPin, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import api from '../api/client';
import { useCart } from '../context/CartContext';

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const { cart, addItem, updateQuantity } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [categories, setCategories] = useState([]);
  const [menu, setMenu] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const { data } = await api.get(`/restaurants/${id}`);
        setRestaurant(data.restaurant);
        setCategories(data.categories || []);
        setMenu(data.menu || []);
      } catch (err) {
        console.error('Failed to load restaurant:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-12 text-center text-slate-500">Loading menu...</div>;
  }

  if (!restaurant) {
    return <div className="max-w-6xl mx-auto px-4 py-12 text-center text-red-600">Restaurant not found.</div>;
  }

  const filteredMenu = menu.filter((item) => {
    if (selectedCategory !== 'all' && String(item.category_id) !== String(selectedCategory)) return false;
    if (vegOnly && !item.is_vegetarian) return false;
    return true;
  });

  function getItemQty(foodId) {
    if (cart.restaurant?.id !== restaurant.id) return 0;
    const found = cart.items.find((i) => i.id === foodId);
    return found ? found.quantity : 0;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/restaurants" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-orange-600 mb-5">
        <ArrowLeft className="w-4 h-4" /> Back to restaurants
      </Link>

      {/* Restaurant Header */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden grid md:grid-cols-3 mb-8">
        <div className="h-56 md:h-auto bg-slate-100">
          <img src={restaurant.image_url} alt={restaurant.name} className="w-full h-full object-cover" />
        </div>
        <div className="md:col-span-2 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold">
                {restaurant.cuisine_type}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {restaurant.rating}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{restaurant.name}</h1>
            <p className="text-sm text-slate-600 mt-2">{restaurant.description}</p>
          </div>

          <div className="flex flex-wrap gap-6 mt-5 pt-4 border-t border-slate-100 text-xs sm:text-sm text-slate-600 font-medium">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-orange-500" /> {restaurant.delivery_time_mins} mins delivery
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-500" /> {restaurant.address}, {restaurant.city}
            </span>
          </div>
        </div>
      </div>

      {/* Category & Veg Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
              selectedCategory === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
                String(selectedCategory) === String(cat.id)
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={vegOnly}
            onChange={(e) => setVegOnly(e.target.checked)}
            className="w-4 h-4 accent-emerald-600 rounded"
          />
          Veg Only
        </label>
      </div>

      {/* Menu Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {filteredMenu.map((item) => {
          const qty = getItemQty(item.id);
          return (
            <div
              key={item.id}
              data-testid={`food-item-${item.id}`}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex gap-4 items-center hover:shadow-md transition"
            >
              <img
                src={item.image_url}
                alt={item.name}
                className="w-24 h-24 rounded-xl object-cover shrink-0 bg-slate-100"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${item.is_vegetarian ? 'bg-emerald-600' : 'bg-red-600'}`}
                    title={item.is_vegetarian ? 'Vegetarian' : 'Non-Vegetarian'}
                  />
                  <h3 className="font-bold text-slate-900 truncate">{item.name}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{item.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-extrabold text-slate-900">₹{Number(item.price).toFixed(0)}</span>
                  {!item.is_available ? (
                    <span className="text-xs font-semibold text-slate-400">Unavailable</span>
                  ) : qty > 0 ? (
                    <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-2 py-1">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        className="p-1 text-orange-600 hover:bg-orange-100 rounded-lg"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-bold text-orange-700 min-w-[20px] text-center">{qty}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        className="p-1 text-orange-600 hover:bg-orange-100 rounded-lg"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addItem(restaurant, item)}
                      data-testid={`add-to-cart-${item.id}`}
                      className="px-4 py-1.5 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 transition flex items-center gap-1"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
