import { Link } from 'react-router-dom';
import { UtensilsCrossed, ShieldCheck, Server } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <span className="text-lg font-bold text-white">CraveFlow</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Enterprise-grade microservices food ordering platform powered by Docker, Jenkins, SonarQube, and Selenium.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Customer</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/restaurants" className="hover:text-orange-400 transition">Browse Restaurants</Link></li>
            <li><Link to="/cart" className="hover:text-orange-400 transition">Shopping Cart</Link></li>
            <li><Link to="/orders" className="hover:text-orange-400 transition">Track &amp; My Orders</Link></li>
            <li><Link to="/profile" className="hover:text-orange-400 transition">Manage Addresses</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Partner Portals</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/admin" className="hover:text-orange-400 transition">Restaurant Admin Portal</Link></li>
            <li><Link to="/delivery" className="hover:text-orange-400 transition">Delivery Partner Portal</Link></li>
            <li><Link to="/devops" className="hover:text-orange-400 transition">DevOps CI/CD Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Architecture</h4>
          <div className="space-y-2 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-orange-500" />
              <span>7 Independent Microservices + PostgreSQL</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>JWT Auth &amp; Role-Based Access Control</span>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800 py-5 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} CraveFlow Microservices Platform. All rights reserved.
      </div>
    </footer>
  );
}
