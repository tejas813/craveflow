import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, subtotal, tax, deliveryFee, grandTotal, updateQuantity, removeItem, clearCart } = useCart();

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
        <p className="text-sm text-slate-500 mt-2">Add delicious dishes from our partner restaurants to get started.</p>
        <Link
          to="/restaurants"
          className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full bg-orange-600 text-white font-bold text-sm hover:bg-orange-700 transition"
        >
          Browse Restaurants <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Shopping Cart</h1>
          <p className="text-sm text-slate-500">Ordering from {cart.restaurant?.name}</p>
        </div>
        <button onClick={clearCart} className="text-xs font-bold text-red-600 hover:underline">
          Clear Cart
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.id}
              data-testid={`cart-item-${item.id}`}
              className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 min-w-0">
                {item.image_url && (
                  <img src={item.image_url} alt={item.name} className="w-16 h-16 rounded-xl object-cover bg-slate-100" />
                )}
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 truncate">{item.name}</h3>
                  <p className="text-sm text-slate-500">₹{item.price.toFixed(2)} each</p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="inline-flex items-center gap-2 bg-slate-100 rounded-xl px-2 py-1">
                  <button
                    onClick={() => updateQuantity(item.id, -1)}
                    data-testid={`qty-minus-${item.id}`}
                    className="p-1 hover:bg-white rounded-lg text-slate-700"
                    aria-label="Decrease"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span data-testid={`qty-value-${item.id}`} className="text-sm font-bold min-w-[20px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, 1)}
                    data-testid={`qty-plus-${item.id}`}
                    className="p-1 hover:bg-white rounded-lg text-slate-700"
                    aria-label="Increase"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="font-extrabold text-slate-900 w-20 text-right">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
                <button
                  onClick={() => removeItem(item.id)}
                  className="p-2 text-slate-400 hover:text-red-600 transition"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 h-fit space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Bill Summary</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Item Subtotal</span>
              <span data-testid="cart-subtotal">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Fee</span>
              <span>₹{deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Taxes (5%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-extrabold text-slate-900">
              <span>Grand Total</span>
              <span data-testid="cart-grand-total">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            data-testid="proceed-checkout-btn"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 hover:opacity-95 transition"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
