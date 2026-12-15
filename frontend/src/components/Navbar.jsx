import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  ShoppingBag,
  User,
  LogOut,
  Search,
  LayoutDashboard,
  Truck,
  Activity,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleSearch(e) {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/restaurants?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileOpen(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">
            Crave<span className="text-orange-600">Flow</span>
          </span>
        </Link>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search restaurants or cuisines..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition"
          />
        </form>

        <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-slate-700">
          <Link to="/restaurants" className="hover:text-orange-600 transition">
            Restaurants
          </Link>
          {user && (
            <Link to="/orders" className="hover:text-orange-600 transition">
              My Orders
            </Link>
          )}
          {(user?.role === 'restaurant_admin' || user?.role === 'devops_admin') && (
            <Link to="/admin" className="flex items-center gap-1.5 text-orange-600 hover:text-orange-700">
              <LayoutDashboard className="w-4 h-4" />
              Restaurant Admin
            </Link>
          )}
          {(user?.role === 'delivery_partner' || user?.role === 'devops_admin') && (
            <Link to="/delivery" className="flex items-center gap-1.5 text-orange-600 hover:text-orange-700">
              <Truck className="w-4 h-4" />
              Delivery Portal
            </Link>
          )}
          {user?.role === 'devops_admin' && (
            <Link to="/devops" className="flex items-center gap-1.5 text-red-600 hover:text-red-700">
              <Activity className="w-4 h-4" />
              DevOps
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/cart"
            data-testid="nav-cart-link"
            className="relative p-2.5 rounded-full bg-orange-50 text-orange-600 hover:bg-orange-100 transition"
            aria-label="Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span
                data-testid="cart-badge"
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[11px] font-bold flex items-center justify-center"
              >
                {itemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-800 transition"
              >
                <User className="w-4 h-4 text-orange-600" />
                <span className="max-w-[110px] truncate">{user.full_name}</span>
              </Link>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-full text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-orange-600 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-red-600 rounded-full shadow-sm hover:shadow-md transition"
              >
                Sign Up
              </Link>
            </div>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurants..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-full"
            />
          </form>
          <div className="flex flex-col gap-2 text-sm font-semibold">
            <Link to="/restaurants" onClick={() => setMobileOpen(false)} className="py-1.5">
              Restaurants
            </Link>
            {user && (
              <>
                <Link to="/orders" onClick={() => setMobileOpen(false)} className="py-1.5">
                  My Orders
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="py-1.5">
                  Profile
                </Link>
              </>
            )}
            {(user?.role === 'restaurant_admin' || user?.role === 'devops_admin') && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-1.5 text-orange-600">
                Restaurant Admin Portal
              </Link>
            )}
            {(user?.role === 'delivery_partner' || user?.role === 'devops_admin') && (
              <Link to="/delivery" onClick={() => setMobileOpen(false)} className="py-1.5 text-orange-600">
                Delivery Partner Portal
              </Link>
            )}
            {user?.role === 'devops_admin' && (
              <Link to="/devops" onClick={() => setMobileOpen(false)} className="py-1.5 text-red-600">
                DevOps Monitoring
              </Link>
            )}
            {user ? (
              <button onClick={handleLogout} className="text-left py-1.5 text-red-600">
                Sign Out
              </button>
            ) : (
              <div className="flex gap-3 pt-2">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 border rounded-full">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1 text-center py-2 bg-orange-600 text-white rounded-full">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
