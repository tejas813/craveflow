import { useEffect, useState } from 'react';
import { Truck, MapPin, Phone, CheckCircle2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function DeliveryPortalPage() {
  const { user } = useAuth();
  const [deliveries, setDeliveries] = useState([]);
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadDeliveries() {
    try {
      const { data } = await api.get('/deliveries/partner/my-deliveries');
      setPartner(data.partner);
      setDeliveries(data.deliveries || []);
    } catch (err) {
      console.error('Failed to load deliveries:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadDeliveries();
  }, [user]);

  async function updateStatus(deliveryId, status) {
    try {
      await api.patch(`/deliveries/${deliveryId}/status`, { status });
      loadDeliveries();
    } catch (err) {
      alert(err.message);
    }
  }

  if (!user || !['delivery_partner', 'devops_admin'].includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Delivery Partner Access Required</h1>
        <p className="text-sm text-slate-500 mt-2">Sign in with a Delivery Partner account to manage deliveries.</p>
      </div>
    );
  }

  const activeDeliveries = deliveries.filter((d) => d.status !== 'delivered' && d.status !== 'cancelled');
  const completedDeliveries = deliveries.filter((d) => d.status === 'delivered');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-orange-600" /> Delivery Partner Portal
          </h1>
          {partner && (
            <p className="text-sm text-slate-500">
              {partner.full_name} • {partner.vehicle_type} ({partner.vehicle_number})
            </p>
          )}
        </div>
        <button onClick={loadDeliveries} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold hover:bg-slate-50">
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading deliveries...</p>
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900">Assigned &amp; Active Deliveries ({activeDeliveries.length})</h2>
            {activeDeliveries.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-50 border border-slate-100 text-center text-sm text-slate-500">
                No active deliveries assigned right now.
              </div>
            ) : (
              activeDeliveries.map((del) => (
                <div key={del.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900">Order #{del.order_id}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase">
                        {del.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-700">Pickup: {del.restaurant_name}</p>
                    <p className="text-sm text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-orange-500" />
                      Deliver to: {del.customer_name} — {del.delivery_address}
                    </p>
                    {del.customer_phone && (
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" /> {del.customer_phone}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {del.status === 'assigned' && (
                      <button
                        onClick={() => updateStatus(del.id, 'accepted')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                      >
                        Accept Delivery
                      </button>
                    )}
                    {del.status === 'accepted' && (
                      <button
                        onClick={() => updateStatus(del.id, 'picked_up')}
                        className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold"
                      >
                        Picked Up
                      </button>
                    )}
                    {del.status === 'picked_up' && (
                      <button
                        onClick={() => updateStatus(del.id, 'in_transit')}
                        className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                      >
                        In Transit
                      </button>
                    )}
                    {(del.status === 'in_transit' || del.status === 'picked_up') && (
                      <button
                        onClick={() => updateStatus(del.id, 'delivered')}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900">Delivery History ({completedDeliveries.length})</h2>
            {completedDeliveries.map((del) => (
              <div key={del.id} className="bg-slate-50 rounded-2xl border border-slate-100 p-4 flex items-center justify-between text-sm">
                <div>
                  <span className="font-bold text-slate-900">Order #{del.order_id}</span> • {del.restaurant_name} → {del.customer_name}
                </div>
                <span className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4" /> Delivered
                </span>
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
