import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Star,
  Clock,
  ArrowRight,
  Sparkles,
  Tag,
  ShoppingBag,
  CheckCircle2,
  ChefHat,
  Truck,
} from 'lucide-react';
import api from '../api/client';
import { useCart } from '../context/CartContext';

const FOOD_CATEGORIES = [
  { name: 'North Indian', emoji: '🍛', color: 'bg-orange-50 text-orange-700 border-orange-100' },
  { name: 'Italian', emoji: '🍕', color: 'bg-red-50 text-red-700 border-red-100' },
  { name: 'Japanese', emoji: '🍣', color: 'bg-amber-50 text-amber-700 border-amber-100' },
  { name: 'American', emoji: '🍔', color: 'bg-rose-50 text-rose-700 border-rose-100' },
];

const OFFERS = [
  { code: 'WELCOME50', title: 'Flat 20% OFF', desc: 'On your first order above ₹299', badge: 'NEW USER' },
  { code: 'FREEDEL', title: 'Free Delivery', desc: 'Zero delivery fee on weekend feasts', badge: 'POPULAR' },
  { code: 'DEVOPS100', title: '₹100 Cashback', desc: 'On orders paid via instant digital wallet', badge: 'LIMITED' },
];

export default function HomePage() {
  const [restaurants, setRestaurants] = useState([]);
  const [popularDishes, setPopularDishes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadHomeData() {
      try {
        const [restRes, dishRes] = await Promise.all([
          api.get('/restaurants'),
          api.get('/restaurants/popular-dishes'),
        ]);
        setRestaurants(restRes.data.restaurants || []);
        setPopularDishes(dishRes.data.items || []);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  function handleHeroSearch(e) {
    e.preventDefault();
    navigate(`/restaurants?search=${encodeURIComponent(searchTerm.trim())}`);
  }

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-red-50 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              30-Minute Express Delivery
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Crave-worthy meals from{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">
                top kitchens
              </span>
              , delivered hot.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 max-w-xl">
              Explore curated local restaurants, order your favorite dishes in seconds, and track your delivery live from kitchen to doorstep.
            </p>

            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-3 max-w-lg">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search biryani, pizza, sushi..."
                  className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-sm shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition flex items-center justify-center gap-2"
              >
                Explore Food <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center gap-6 pt-2 text-sm text-slate-500 font-medium">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Fresh Ingredients</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Live Order Tracking</span>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
              <img
                src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80"
                alt="Gourmet spread"
                className="w-full h-[400px] object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -left-5 bg-white rounded-2xl shadow-xl p-4 border border-slate-100 flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-lg">
                4.8
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Rated 4.8/5</p>
                <p className="text-xs text-slate-500">By 12,000+ foodies</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Food Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900">Explore by Cuisine</h2>
          <Link to="/restaurants" className="text-sm font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {FOOD_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/restaurants?cuisine=${encodeURIComponent(cat.name)}`}
              className={`p-5 rounded-2xl border ${cat.color} hover:shadow-md transition flex items-center gap-3.5 group`}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{cat.emoji}</span>
              <div>
                <p className="font-bold text-slate-900">{cat.name}</p>
                <p className="text-xs opacity-75">Browse kitchens</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Restaurants */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Popular Restaurants</h2>
            <p className="text-sm text-slate-500">Handpicked favorites near you</p>
          </div>
          <Link to="/restaurants" className="text-sm font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1">
            See all restaurants <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-72 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {restaurants.slice(0, 4).map((rest) => (
              <Link
                key={rest.id}
                to={`/restaurants/${rest.id}`}
                className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition overflow-hidden flex flex-col"
              >
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img
                    src={rest.image_url}
                    alt={rest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur text-xs font-bold text-slate-800 flex items-center gap-1 shadow">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    {rest.rating}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 group-hover:text-orange-600 transition">{rest.name}</h3>
                    <p className="text-xs font-medium text-orange-600 mt-0.5">{rest.cuisine_type}</p>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{rest.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-100 text-xs text-slate-600 font-medium">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {rest.delivery_time_mins} mins
                    </span>
                    <span className={rest.is_open ? 'text-emerald-600 font-semibold' : 'text-red-500 font-semibold'}>
                      {rest.is_open ? 'Open Now' : 'Closed'}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Popular Dishes */}
      <section className="bg-slate-50/70 border-y border-slate-100 py-12 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">Trending Dishes</h2>
            <p className="text-sm text-slate-500">Most ordered items right now</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {popularDishes.slice(0, 8).map((dish) => (
              <div
                key={dish.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col"
              >
                <div className="h-36 bg-slate-100 overflow-hidden relative">
                  <img src={dish.image_url} alt={dish.name} className="w-full h-full object-cover" />
                  <span
                    className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                      dish.is_vegetarian ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                    }`}
                  >
                    {dish.is_vegetarian ? 'VEG' : 'NON-VEG'}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-semibold text-orange-600">{dish.restaurant_name}</p>
                    <h3 className="font-bold text-slate-900 text-sm mt-0.5">{dish.name}</h3>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2">
                    <span className="font-extrabold text-slate-900">₹{Number(dish.price).toFixed(0)}</span>
                    <button
                      onClick={() => addItem({ id: dish.restaurant_id, name: dish.restaurant_name }, dish)}
                      className="px-3 py-1.5 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-600 hover:text-white text-xs font-bold transition flex items-center gap-1"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Offers & Discounts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Offers &amp; Discounts</h2>
        <div className="grid md:grid-cols-3 gap-5">
          {OFFERS.map((offer) => (
            <div
              key={offer.code}
              className="p-6 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/15 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold tracking-wider">
                  {offer.badge}
                </span>
                <h3 className="text-2xl font-extrabold mt-3">{offer.title}</h3>
                <p className="text-sm text-orange-50 mt-1">{offer.desc}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-white/20 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <Tag className="w-4 h-4" /> Code: {offer.code}
                </span>
                <Link to="/restaurants" className="underline hover:text-orange-100">Order Now</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl font-extrabold text-slate-900">How CraveFlow Works</h2>
          <p className="text-sm text-slate-500 mt-1">Three simple steps from craving to dining</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Search, title: '1. Choose Your Meal', desc: 'Browse top-rated restaurants and filter dishes by cuisine or preference.' },
            { icon: ChefHat, title: '2. Freshly Prepared', desc: 'Restaurants confirm your order immediately and prepare it fresh.' },
            { icon: Truck, title: '3. Track Live Delivery', desc: 'Watch your delivery partner bring your food hot to your doorstep.' },
          ].map((step) => (
            <div key={step.title} className="p-6 rounded-2xl border border-slate-100 bg-white shadow-sm text-center">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-4">
                <step.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900">{step.title}</h3>
              <p className="text-sm text-slate-500 mt-2">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
