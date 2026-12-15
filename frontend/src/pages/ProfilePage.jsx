import { useEffect, useState } from 'react';
import { User, MapPin, Bell, Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addresses, setAddresses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [newAddr, setNewAddr] = useState({ label: 'Home', street: '', city: '', state: '', postal_code: '', is_default: true });
  const [message, setMessage] = useState('');

  async function loadData() {
    try {
      const [addrRes, notifRes] = await Promise.all([
        api.get('/users/addresses'),
        api.get('/notifications/my').catch(() => ({ data: { notifications: [] } })),
      ]);
      setAddresses(addrRes.data.addresses || []);
      setNotifications(notifRes.data.notifications || []);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    if (user) {
      setFullName(user.full_name);
      setPhone(user.phone);
      loadData();
    }
  }, [user]);

  async function handleUpdateProfile(e) {
    e.preventDefault();
    try {
      await api.put('/users/profile', { full_name: fullName, phone });
      await refreshProfile();
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleAddAddress(e) {
    e.preventDefault();
    try {
      await api.post('/users/addresses', newAddr);
      setNewAddr({ label: 'Home', street: '', city: '', state: '', postal_code: '', is_default: false });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDeleteAddress(id) {
    try {
      await api.delete(`/users/addresses/${id}`);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Account &amp; Addresses</h1>

      {message && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-semibold">{message}</div>}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Profile Form */}
        <form onSubmit={handleUpdateProfile} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <User className="w-5 h-5 text-orange-600" /> Personal Details
          </h2>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Email</label>
            <input type="email" disabled value={user?.email || ''} className="w-full px-4 py-2.5 rounded-xl border border-slate-100 bg-slate-50 text-sm text-slate-500" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-orange-600 text-white text-sm font-bold hover:bg-orange-700">
            Save Changes
          </button>
        </form>

        {/* Saved Addresses */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-600" /> Saved Addresses
          </h2>
          <div className="space-y-2.5">
            {addresses.map((a) => (
              <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-sm">
                <div>
                  <span className="font-bold text-slate-900">{a.label}</span>
                  <p className="text-xs text-slate-500">
                    {a.street}, {a.city}, {a.state} {a.postal_code}
                  </p>
                </div>
                <button onClick={() => handleDeleteAddress(a.id)} className="text-slate-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress} className="pt-3 border-t border-slate-100 space-y-2.5">
            <p className="text-xs font-bold uppercase text-slate-500">Add New Address</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Label (Home/Work)"
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={newAddr.street}
                onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={newAddr.city}
                onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="text"
                required
                placeholder="State"
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Postal Code"
                value={newAddr.postal_code}
                onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button type="submit" className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Bell className="w-5 h-5 text-orange-600" /> Recent Notifications
        </h2>
        {notifications.length === 0 ? (
          <p className="text-sm text-slate-500">No notifications yet.</p>
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm">
                <p className="font-bold text-slate-900">{n.subject}</p>
                <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
