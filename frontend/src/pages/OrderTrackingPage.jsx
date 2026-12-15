import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Clock, Truck, ChefHat, PackageCheck, Phone, RefreshCw } from 'lucide-react';
import api from '../api/client';

const STEPS = [
  { key: 'confirmed', label: 'Order Confirmed', icon: CheckCircle2 },
  { key: 'preparing', label: 'Preparing Food', icon: ChefHat },
  { key: 'ready_for_pickup', label: 'Ready for Pickup', icon: PackageCheck },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export default function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadTracking() {
    try {
      const [orderRes, delRes] = await Promise.all([
        api.get(`/orders/${id}`),
        api.get(`/deliveries/order/${id}`).catch(() => ({ data: { delivery: null } })),
      ]);
      setOrder(orderRes.data.order);
      setDelivery(delRes.data.delivery);
    } catch (err) {
      console.error('Failed to load tracking:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTracking();
  }, [id]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-500">Loading tracking...</div>;
  if (!order) return <div className="max-w-4xl mx-auto px-4 py-12 text-center text-red-600">Order not found.</div>;

  const currentStepIdx = STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 data-testid="tracking-order-title" className="text-2xl font-extrabold text-slate-900">
            Tracking Order #{order.id}
          </h1>
          <p className="text-sm text-slate-500">
            From <span className="font-semibold text-slate-800">{order.restaurant_name}</span>
          </p>
        </div>
        <button
          onClick={loadTracking}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50"
        >
          <RefreshCw className="w-4 h-4" /> Refresh Status
        </button>
      </div>

      {/* Status Stepper */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <span className="text-sm font-bold text-slate-700">Current Status</span>
          <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-extrabold uppercase">
            {order.status.replace(/_/g, ' ')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const active = currentStepIdx >= idx;
            return (
              <div key={step.key} className="flex flex-col items-center text-center">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-2 transition ${
                    active ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <p className={`text-xs font-bold ${active ? 'text-slate-900' : 'text-slate-400'}`}>{step.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Delivery Partner Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-extrabold text-slate-900 mb-3 flex items-center gap-2">
            <Truck className="w-5 h-5 text-orange-600" /> Delivery Partner
          </h2>
          {delivery ? (
            <div className="space-y-2 text-sm">
              <p className="font-bold text-slate-800">{delivery.partner_name || 'Assigning Partner...'}</p>
              {delivery.partner_phone && (
                <p className="text-slate-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> {delivery.partner_phone}
                </p>
              )}
              <p className="text-slate-600">
                Vehicle: {delivery.vehicle_type} ({delivery.vehicle_number})
              </p>
              <p className="text-orange-600 font-semibold flex items-center gap-1.5 pt-1">
                <Clock className="w-4 h-4" />
                {delivery.status === 'delivered' ? 'Delivered' : `Estimated ${delivery.estimated_minutes} mins`}
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Delivery partner will be assigned automatically once the restaurant marks your order ready for pickup.
            </p>
          )}
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-base font-extrabold text-slate-900 mb-3">Order Items</h2>
          <div className="space-y-2 text-sm">
            {(order.items || []).map((it) => (
              <div key={it.id} className="flex justify-between text-slate-700">
                <span>
                  {it.quantity}x {it.item_name}
                </span>
                <span className="font-semibold">₹{Number(it.line_total).toFixed(2)}</span>
              </div>
            ))}
            <div className="border-t border-slate-100 pt-2 mt-2 flex justify-between font-extrabold text-slate-900">
              <span>Total Paid</span>
              <span>₹{Number(order.total_amount).toFixed(2)}</span>
            </div>
          </div>
          <Link to="/orders" className="inline-block mt-4 text-xs font-bold text-orange-600 hover:underline">
            View All My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
