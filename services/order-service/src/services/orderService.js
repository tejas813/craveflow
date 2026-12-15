const axios = require('axios');
const { pool } = require('../config/db');

const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006';
const DELIVERY_SERVICE_URL = process.env.DELIVERY_SERVICE_URL || 'http://delivery-service:3005';
const INTERNAL_KEY = process.env.INTERNAL_SERVICE_KEY || 'dev_internal_service_key';
const DELIVERY_FEE = 40.0;
const TAX_RATE = 0.05;

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function calculateOrderTotals(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw createHttpError(400, 'Order must contain at least one item');
  }

  let subtotal = 0;
  const normalizedItems = items.map((item) => {
    const unitPrice = Number(item.unit_price ?? item.price);
    const quantity = Number(item.quantity);
    if (!item.food_item_id || !item.item_name || Number.isNaN(unitPrice) || unitPrice <= 0 || Number.isNaN(quantity) || quantity <= 0) {
      throw createHttpError(400, 'Each order item must have valid food_item_id, item_name, positive price, and quantity');
    }
    const lineTotal = Number((unitPrice * quantity).toFixed(2));
    subtotal += lineTotal;
    return {
      food_item_id: Number(item.food_item_id),
      item_name: String(item.item_name).trim(),
      unit_price: Number(unitPrice.toFixed(2)),
      quantity,
      line_total: lineTotal,
    };
  });

  subtotal = Number(subtotal.toFixed(2));
  const tax_amount = Number((subtotal * TAX_RATE).toFixed(2));
  const delivery_fee = DELIVERY_FEE;
  const total_amount = Number((subtotal + tax_amount + delivery_fee).toFixed(2));

  return { normalizedItems, subtotal, delivery_fee, tax_amount, total_amount };
}

async function sendNotificationAsync(payload) {
  try {
    await axios.post(`${NOTIFICATION_SERVICE_URL}/api/notifications`, payload, {
      headers: { 'x-internal-key': INTERNAL_KEY },
      timeout: 3000,
    });
  } catch (err) {
    console.warn('[order-service] Notification dispatch failed (non-fatal):', err.message);
  }
}

async function assignDeliveryAsync(order) {
  try {
    await axios.post(
      `${DELIVERY_SERVICE_URL}/api/deliveries/assign`,
      {
        order_id: order.id,
        restaurant_id: order.restaurant_id,
        restaurant_name: order.restaurant_name,
        customer_id: order.user_id,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        delivery_address: order.delivery_address,
      },
      {
        headers: { 'x-internal-key': INTERNAL_KEY },
        timeout: 4000,
      }
    );
  } catch (err) {
    console.warn('[order-service] Delivery assignment failed (non-fatal):', err.message);
  }
}

async function createOrder(user, payload) {
  const { restaurant_id, restaurant_name, delivery_address, customer_phone, payment_method, special_instructions, items } = payload;

  if (!restaurant_id || !restaurant_name) {
    throw createHttpError(400, 'Restaurant ID and name are required');
  }
  if (!delivery_address || delivery_address.trim().length < 5) {
    throw createHttpError(400, 'Valid delivery address is required');
  }

  const { normalizedItems, subtotal, delivery_fee, tax_amount, total_amount } = calculateOrderTotals(items);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const orderRes = await client.query(
      `INSERT INTO orders (
        user_id, restaurant_id, restaurant_name, customer_name, customer_phone,
        delivery_address, subtotal, delivery_fee, tax_amount, total_amount,
        payment_method, payment_status, status, special_instructions
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending', 'pending', $12)
      RETURNING *`,
      [
        user.id,
        Number(restaurant_id),
        restaurant_name.trim(),
        user.full_name || 'Customer',
        customer_phone || '',
        delivery_address.trim(),
        subtotal,
        delivery_fee,
        tax_amount,
        total_amount,
        payment_method || 'simulated_card',
        (special_instructions || '').trim(),
      ]
    );

    const order = orderRes.rows[0];
    const insertedItems = [];
    for (const item of normalizedItems) {
      const itemRes = await client.query(
        `INSERT INTO order_items (order_id, food_item_id, item_name, unit_price, quantity, line_total)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [order.id, item.food_item_id, item.item_name, item.unit_price, item.quantity, item.line_total]
      );
      insertedItems.push(itemRes.rows[0]);
    }
    await client.query('COMMIT');

    sendNotificationAsync({
      user_id: user.id,
      order_id: order.id,
      type: 'order_confirmation',
      recipient_email: user.email,
      subject: `Order #${order.id} Placed at ${order.restaurant_name}`,
      message: `Your order #${order.id} for Rs. ${order.total_amount} has been received and is awaiting payment confirmation.`,
    });

    return { order: { ...order, items: insertedItems } };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function attachOrderItems(orders) {
  if (orders.length === 0) return [];
  const ids = orders.map((o) => o.id);
  const itemsRes = await pool.query('SELECT * FROM order_items WHERE order_id = ANY($1::int[]) ORDER BY id ASC', [ids]);
  const map = new Map();
  for (const row of itemsRes.rows) {
    if (!map.has(row.order_id)) map.set(row.order_id, []);
    map.get(row.order_id).push(row);
  }
  return orders.map((o) => ({ ...o, items: map.get(o.id) || [] }));
}

async function getMyOrders(userId) {
  const res = await pool.query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
  return attachOrderItems(res.rows);
}

async function getRestaurantOrders(restaurantId) {
  const res = await pool.query('SELECT * FROM orders WHERE restaurant_id = $1 ORDER BY created_at DESC', [restaurantId]);
  const orders = await attachOrderItems(res.rows);
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled' && o.status !== 'rejected')
    .reduce((acc, o) => acc + Number(o.total_amount), 0);

  return {
    orders,
    stats: {
      total_orders: orders.length,
      total_revenue: Number(totalRevenue.toFixed(2)),
      pending_orders: orders.filter((o) => ['pending', 'confirmed'].includes(o.status)).length,
      active_orders: orders.filter((o) => ['preparing', 'ready_for_pickup', 'out_for_delivery'].includes(o.status)).length,
    },
  };
}

async function getOrderById(orderId, requester) {
  const res = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
  if (res.rows.length === 0) {
    throw createHttpError(404, 'Order not found');
  }
  const order = res.rows[0];
  if (requester && requester.role === 'customer' && order.user_id !== requester.id) {
    throw createHttpError(403, 'Forbidden: you can only view your own orders');
  }
  const [enriched] = await attachOrderItems([order]);
  return enriched;
}

const VALID_STATUSES = [
  'pending',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'rejected',
];

async function updateOrderStatus(orderId, status) {
  if (!VALID_STATUSES.includes(status)) {
    throw createHttpError(400, `Invalid order status: ${status}`);
  }

  const res = await pool.query(
    'UPDATE orders SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [status, orderId]
  );
  if (res.rows.length === 0) {
    throw createHttpError(404, 'Order not found');
  }

  const order = res.rows[0];
  if (status === 'ready_for_pickup') {
    await assignDeliveryAsync(order);
  }

  sendNotificationAsync({
    user_id: order.user_id,
    order_id: order.id,
    type: 'order_status_update',
    subject: `Order #${order.id} Status: ${status.replace(/_/g, ' ').toUpperCase()}`,
    message: `Your order #${order.id} from ${order.restaurant_name} is now ${status.replace(/_/g, ' ')}.`,
  });

  return order;
}

async function updatePaymentStatus(orderId, paymentStatus) {
  if (!['pending', 'paid', 'failed', 'refunded'].includes(paymentStatus)) {
    throw createHttpError(400, 'Invalid payment status');
  }

  const res = await pool.query(
    `UPDATE orders
     SET payment_status = $1,
         status = CASE WHEN $1 = 'paid' AND status = 'pending' THEN 'confirmed' ELSE status END,
         updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [paymentStatus, orderId]
  );
  if (res.rows.length === 0) {
    throw createHttpError(404, 'Order not found');
  }
  return res.rows[0];
}

async function cancelOrder(orderId, userId) {
  const existing = await pool.query('SELECT * FROM orders WHERE id = $1', [orderId]);
  if (existing.rows.length === 0) {
    throw createHttpError(404, 'Order not found');
  }
  const order = existing.rows[0];
  if (order.user_id !== userId) {
    throw createHttpError(403, 'Forbidden: you can only cancel your own orders');
  }
  if (!['pending', 'confirmed'].includes(order.status)) {
    throw createHttpError(400, 'Order can only be cancelled while pending or confirmed');
  }

  const res = await pool.query(
    "UPDATE orders SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *",
    [orderId]
  );
  return res.rows[0];
}

module.exports = {
  calculateOrderTotals,
  createOrder,
  getMyOrders,
  getRestaurantOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  cancelOrder,
};
