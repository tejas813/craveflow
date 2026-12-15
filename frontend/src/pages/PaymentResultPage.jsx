import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

export default function PaymentResultPage() {
  const { state } = useLocation();
  const order = state?.order;
  const payment = state?.payment;
  const success = state?.success && payment?.status === 'success';

  if (!order || !payment) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">No payment session found</h1>
        <Link to="/orders" className="inline-block mt-4 text-orange-600 font-bold">
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xl p-8 text-center">
        {success ? (
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" />
          </div>
        ) : (
          <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-9 h-9" />
          </div>
        )}

        <h1 data-testid="payment-status-heading" className="text-2xl font-extrabold text-slate-900">
          {success ? 'Payment Successful!' : 'Payment Failed'}
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          {success
            ? `Your order #${order.id} from ${order.restaurant_name} is confirmed.`
            : payment.failure_reason || 'Unable to process payment.'}
        </p>

        <div className="mt-6 bg-slate-50 rounded-2xl p-4 text-left text-sm space-y-2 border border-slate-100">
          <div className="flex justify-between">
            <span className="text-slate-500">Order ID</span>
            <span className="font-bold text-slate-900">#{order.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Transaction Ref</span>
            <span className="font-mono text-xs font-bold text-slate-800">{payment.transaction_ref}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Amount Paid</span>
            <span className="font-bold text-slate-900">₹{Number(payment.amount).toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Gateway</span>
            <span className="font-semibold text-slate-700 capitalize">{payment.gateway}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link
            to={`/orders/${order.id}/track`}
            data-testid="track-order-btn"
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold text-sm flex items-center justify-center gap-1.5"
          >
            Track Order <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/orders"
            className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50"
          >
            My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}
