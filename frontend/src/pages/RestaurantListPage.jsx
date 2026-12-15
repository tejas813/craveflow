import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Star, Clock, MapPin } from 'lucide-react';
import api from '../api/client';

const CUISINES = ['All', 'North Indian', 'Italian', 'Japanese', 'American'];

export default function RestaurantListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [cuisine, setCuisine] = useState(searchParams.get('cuisine') || 'All');

  useEffect(() => {
    const q = searchParams.get('search') || '';
    const c = searchParams.get('cuisine') || 'All';
    setSearch(q);
    setCuisine(c);
    fetchRestaurants(q, c);
  }, [searchParams]);

  async function fetchRestaurants(q, c) {
    setLoading(true);
    try {
      const params = {};
      if (q) params.search = q;
      if (c && c !== 'All') params.cuisine = c;
      const { data } = await api.get('/restaurants', { params });
      setRestaurants(data.restaurants || []);
    } catch (err) {
      console.error('Error loading restaurants:', err);
    } finally {
      setLoading(false);
    }
  }

  function applyFilter(nextSearch, nextCuisine) {
    const params = {};
    if (nextSearch.trim()) params.search = nextSearch.trim();
    if (nextCuisine && nextCuisine !== 'All') params.cuisine = nextCuisine;
    setSearchParams(params);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">All Restaurants</h1>
          <p className="text-sm text-slate-500 mt-1">Discover great kitchens delivering to your area</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyFilter(search, cuisine);
          }}
          className="flex gap-2 w-full md:w-96"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="restaurant-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search restaurant or dish..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-bold hover:bg-orange-700 transition"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {CUISINES.map((c) => (
          <button
            key={c}
            onClick={() => applyFilter(search, c)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
              cuisine === c
                ? 'bg-orange-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : restaurants.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-3xl border border-slate-100">
          <p className="text-lg font-bold text-slate-700">No restaurants matched your search</p>
          <button
            onClick={() => applyFilter('', 'All')}
            className="mt-3 text-sm font-bold text-orange-600 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((rest) => (
            <Link
              key={rest.id}
              to={`/restaurants/${rest.id}`}
              data-testid={`restaurant-card-${rest.id}`}
              className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl transition overflow-hidden flex flex-col"
            >
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                <img
                  src={rest.image_url}
                  alt={rest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-xs font-bold text-slate-900 flex items-center gap-1 shadow">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {rest.rating}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-orange-600 transition">
                      {rest.name}
                    </h2>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-orange-50 text-orange-700 shrink-0">
                      {rest.cuisine_type}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1.5 line-clamp-2">{rest.description}</p>
                </div>
                <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 text-xs text-slate-600 font-medium">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {rest.delivery_time_mins} mins
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {rest.city}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
