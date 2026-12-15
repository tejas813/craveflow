import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, RotateCcw, MapPin, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { useCart } from '../context/CartContext';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { replaceCartWithOrder } = useCart();
  const navigate = useNavigate();

  async function fetchOrders() {
    try {
      const { data } = await api.get('/orders/my-orders');
      setOrders(data.orders || []);
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function handleCancel(orderId) {
    try {
      await api.post(`/orders/${orderId}/cancel`);
      fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  }

  function handleReorder(order) {
    replaceCartWithOrder(order);
    navigate('/cart');
  }

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-12 text-center text-slate-500">Loading orders...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-slate-50 rounded-3xl p-12 text-center border border-slate-100">
          <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="font-bold text-slate-700">You haven&apos;t placed any orders yet.</p>
          <Link to="/restaurants" className="inline-block mt-4 px-5 py-2.5 rounded-full bg-orange-600 text-white text-sm font-bold">
            Explore Restaurants
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-extrabold text-slate-900">{order.restaurant_name}</h2>
                    <span className="text-xs font-mono text-slate-400">#{order.id}</span>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin className="w-3.5 h-3.5" /> {order.delivery_address}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold uppercase">
                    {order.status.replace(/_/g, ' ')}
                  </span>
                  <span className="font-extrabold text-slate-900">₹{Number(order.total_amount).toFixed(2)}</span>
                </div>
              </div>

              <div className="py-3 text-sm text-slate-600">
                {(order.items || []).map((i) => `${i.quantity}x ${i.item_name}`).join(', ')}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to={`/orders/${order.id}/track`}
                  className="px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold hover:bg-orange-700 flex items-center gap-1"
                >
                  Track Order <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={() => handleReorder(order)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reorder
                </button>
                {['pending', 'confirmed'].includes(order.status) && (
                  <button
                    onClick={() => handleCancel(order.id)}
                    className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-bold hover:bg-red-50"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
