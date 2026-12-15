import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, CreditCard, ShieldCheck, AlertCircle } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, subtotal, deliveryFee, tax, grandTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('simulated_card');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    api
      .get('/users/addresses')
      .then(({ data }) => {
        const list = data.addresses || [];
        setAddresses(list);
        if (list.length > 0) {
          const def = list.find((a) => a.is_default) || list[0];
          setDeliveryAddress(`${def.street}, ${def.city}, ${def.state} ${def.postal_code}`);
        }
      })
      .catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Sign in to complete your order</h1>
        <p className="text-sm text-slate-500 mt-2">Your cart items are saved safely.</p>
        <Link to="/login" className="inline-block mt-6 px-6 py-3 rounded-full bg-orange-600 text-white font-bold text-sm">
          Sign In
        </Link>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
        <Link to="/restaurants" className="inline-block mt-4 text-orange-600 font-bold">
          Browse Restaurants
        </Link>
      </div>
    );
  }

  async function handlePlaceOrder(e) {
    e.preventDefault();
    setError('');
    if (!deliveryAddress.trim()) {
      setError('Please enter a delivery address');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        restaurant_id: cart.restaurant.id,
        restaurant_name: cart.restaurant.name,
        delivery_address: deliveryAddress,
        customer_phone: phone,
        payment_method: paymentMethod,
        special_instructions: specialInstructions,
        items: cart.items.map((i) => ({
          food_item_id: i.id,
          item_name: i.name,
          unit_price: i.price,
          quantity: i.quantity,
        })),
      };

      const { data: orderData } = await api.post('/orders', orderPayload);
      const createdOrder = orderData.order;

      const { data: payData } = await api.post('/payments/process', {
        order_id: createdOrder.id,
        amount: createdOrder.total_amount,
        payment_method: paymentMethod,
      });

      clearCart();
      navigate('/payment-result', {
        state: {
          order: createdOrder,
          payment: payData.payment,
          success: true,
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-6">Checkout</h1>

      {error && (
        <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-orange-600" /> Delivery Details
            </h2>

            {addresses.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {addresses.map((addr) => {
                  const formatted = `${addr.street}, ${addr.city}, ${addr.state} ${addr.postal_code}`;
                  return (
                    <button
                      type="button"
                      key={addr.id}
                      onClick={() => setDeliveryAddress(formatted)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        deliveryAddress === formatted
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {addr.label}: {addr.street}
                    </button>
                  );
                })}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Delivery Address</label>
              <textarea
                name="delivery_address"
                required
                rows={2}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Flat / House No, Street, City, PIN"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 outline-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contact Phone</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Delivery Instructions</label>
                <input
                  type="text"
                  name="special_instructions"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Leave at door / ring bell"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm outline-none"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-orange-600" /> Payment Method
            </h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { id: 'simulated_card', label: 'Simulated Card (Test)' },
                { id: 'upi', label: 'Instant UPI (Test)' },
                { id: 'razorpay_test', label: 'Razorpay Test Mode' },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className={`p-3.5 rounded-2xl border cursor-pointer text-sm font-semibold flex items-center gap-2 transition ${
                    paymentMethod === opt.id
                      ? 'border-orange-500 bg-orange-50 text-orange-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={opt.id}
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id)}
                    className="accent-orange-600"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Secure checkout. No card details are stored on our servers.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 h-fit space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>
          <p className="text-xs font-semibold text-orange-600">{cart.restaurant?.name}</p>
          <div className="divide-y divide-slate-100 text-sm">
            {cart.items.map((item) => (
              <div key={item.id} className="py-2 flex justify-between">
                <span className="text-slate-700">
                  {item.quantity}x {item.name}
                </span>
                <span className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span>₹{deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax (5%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-100">
              <span>Total</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid="place-order-btn"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-sm shadow-lg shadow-orange-500/20 hover:opacity-95 transition disabled:opacity-60"
          >
            {submitting ? 'Processing Payment...' : `Place Order • ₹${grandTotal.toFixed(2)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
