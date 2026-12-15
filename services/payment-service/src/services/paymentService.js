const crypto = require('crypto');
const axios = require('axios');
const { pool } = require('../config/db');

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://order-service:3003';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006';
const INTERNAL_KEY = process.env.INTERNAL_SERVICE_KEY || 'dev_internal_service_key';
const PAYMENT_MODE = process.env.PAYMENT_MODE || 'simulated';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function notifyOrderService(orderId, paymentStatus) {
  try {
    await axios.patch(
      `${ORDER_SERVICE_URL}/api/orders/${orderId}/payment-status`,
      { payment_status: paymentStatus },
      { headers: { 'x-internal-key': INTERNAL_KEY }, timeout: 4000 }
    );
  } catch (err) {
    console.warn('[payment-service] Failed to update order payment status:', err.message);
  }
}

async function sendPaymentNotification(payload) {
  try {
    await axios.post(`${NOTIFICATION_SERVICE_URL}/api/notifications`, payload, {
      headers: { 'x-internal-key': INTERNAL_KEY },
      timeout: 3000,
    });
  } catch (err) {
    console.warn('[payment-service] Notification dispatch failed (non-fatal):', err.message);
  }
}

async function processPayment(user, payload) {
  const { order_id, amount, payment_method, simulate_outcome } = payload;
  if (!order_id || !amount || Number(amount) <= 0) {
    throw createHttpError(400, 'Valid order_id and positive amount are required');
  }

  // Never store card details; only record non-sensitive method & transaction reference.
  const isFailure = simulate_outcome === 'fail';
  const status = isFailure ? 'failed' : 'success';
  const transactionRef = `TXN_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const gatewayOrderId = `GW_ORD_${order_id}_${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const failureReason = isFailure ? 'Simulated payment declined by test gateway' : null;

  const result = await pool.query(
    `INSERT INTO payments (order_id, user_id, amount, currency, gateway, payment_method, transaction_ref, gateway_order_id, status, failure_reason)
     VALUES ($1, $2, $3, 'INR', $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      Number(order_id),
      user.id,
      Number(amount),
      PAYMENT_MODE === 'razorpay_test' ? 'razorpay_test' : 'simulated',
      payment_method || 'card',
      transactionRef,
      gatewayOrderId,
      status,
      failureReason,
    ]
  );

  const payment = result.rows[0];
  await notifyOrderService(order_id, status === 'success' ? 'paid' : 'failed');

  sendPaymentNotification({
    user_id: user.id,
    order_id: Number(order_id),
    type: status === 'success' ? 'payment_confirmation' : 'payment_failed',
    recipient_email: user.email,
    subject:
      status === 'success'
        ? `Payment Confirmed for Order #${order_id}`
        : `Payment Failed for Order #${order_id}`,
    message:
      status === 'success'
        ? `Payment of Rs. ${Number(amount).toFixed(2)} succeeded (Ref: ${transactionRef}).`
        : `Payment of Rs. ${Number(amount).toFixed(2)} failed: ${failureReason}.`,
  });

  return { payment };
}

async function verifyRazorpaySignature({ order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature }) {
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw createHttpError(400, 'Missing Razorpay verification parameters');
  }
  const expectedSignature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET || 'test_secret')
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const verified = expectedSignature === razorpay_signature;
  if (!verified) {
    throw createHttpError(400, 'Invalid payment signature');
  }
  await notifyOrderService(order_id, 'paid');
  return { verified: true, order_id };
}

async function getPaymentByOrder(orderId) {
  const res = await pool.query('SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC LIMIT 1', [orderId]);
  if (res.rows.length === 0) {
    throw createHttpError(404, 'Payment record not found for this order');
  }
  return res.rows[0];
}

async function getPaymentHistory(userId) {
  const res = await pool.query('SELECT * FROM payments WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
  return res.rows;
}

module.exports = {
  processPayment,
  verifyRazorpaySignature,
  getPaymentByOrder,
  getPaymentHistory,
};
