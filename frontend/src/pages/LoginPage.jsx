import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const user = await login(email, password);
      if (user.role === 'restaurant_admin') navigate('/admin');
      else if (user.role === 'delivery_partner') navigate('/delivery');
      else if (user.role === 'devops_admin') navigate('/devops');
      else navigate('/');
    } catch (err) {
      setError(err.message);
    }
  }

  function fillDemo(demoEmail) {
    setEmail(demoEmail);
    setPassword('Password@123');
    setError('');
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto mb-3">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Welcome back</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to order food or manage your portal</p>
        </div>

        {error && (
          <div
            role="alert"
            data-testid="login-error"
            className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address</label>
            <input
              type="email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Password</label>
            <input
              type="password"
              name="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-sm shadow-lg shadow-orange-500/25 hover:opacity-95 transition disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 text-center">
            Quick Demo Accounts (Password@123)
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              type="button"
              onClick={() => fillDemo('customer@craveflow.com')}
              className="py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-orange-700 font-semibold transition"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@spicegarden.com')}
              className="py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-orange-700 font-semibold transition"
            >
              Restaurant Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo('delivery@craveflow.com')}
              className="py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-orange-50 hover:text-orange-700 font-semibold transition"
            >
              Delivery Partner
            </button>
            <button
              type="button"
              onClick={() => fillDemo('devops@craveflow.com')}
              className="py-1.5 px-2.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-700 font-semibold transition"
            >
              DevOps Admin
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-orange-600 font-bold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
