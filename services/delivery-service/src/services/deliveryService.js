const axios = require('axios');
const { pool } = require('../config/db');

const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://order-service:3003';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006';
const INTERNAL_KEY = process.env.INTERNAL_SERVICE_KEY || 'dev_internal_service_key';

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function syncOrderStatus(orderId, orderStatus) {
  try {
    await axios.patch(
      `${ORDER_SERVICE_URL}/api/orders/${orderId}/status`,
      { status: orderStatus },
      { headers: { 'x-internal-key': INTERNAL_KEY }, timeout: 4000 }
    );
  } catch (err) {
    console.warn('[delivery-service] Order status sync failed:', err.message);
  }
}

async function sendDeliveryNotification(payload) {
  try {
    await axios.post(`${NOTIFICATION_SERVICE_URL}/api/notifications`, payload, {
      headers: { 'x-internal-key': INTERNAL_KEY },
      timeout: 3000,
    });
  } catch (err) {
    console.warn('[delivery-service] Notification failed (non-fatal):', err.message);
  }
}

async function assignDelivery(payload) {
  const { order_id, restaurant_id, restaurant_name, customer_id, customer_name, customer_phone, delivery_address } = payload;
  if (!order_id || !restaurant_id || !customer_id || !delivery_address) {
    throw createHttpError(400, 'Missing required delivery assignment fields');
  }

  const existing = await pool.query('SELECT * FROM deliveries WHERE order_id = $1', [order_id]);
  if (existing.rows.length > 0) {
    return existing.rows[0];
  }

  const partnerRes = await pool.query(
    'SELECT * FROM delivery_partners WHERE is_available = TRUE ORDER BY active_deliveries_count ASC, id ASC LIMIT 1'
  );
  const partner = partnerRes.rows[0] || null;

  const delRes = await pool.query(
    `INSERT INTO deliveries (
      order_id, restaurant_id, restaurant_name, customer_id, customer_name,
      customer_phone, delivery_address, partner_id, status, estimated_minutes
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'assigned', 25)
    RETURNING *`,
    [
      Number(order_id),
      Number(restaurant_id),
      restaurant_name || 'Partner Restaurant',
      Number(customer_id),
      customer_name || 'Customer',
      customer_phone || '',
      delivery_address,
      partner ? partner.id : null,
    ]
  );

  if (partner) {
    await pool.query(
      'UPDATE delivery_partners SET active_deliveries_count = active_deliveries_count + 1, updated_at = NOW() WHERE id = $1',
      [partner.id]
    );
  }

  return delRes.rows[0];
}

async function getDeliveryByOrder(orderId) {
  const res = await pool.query(
    `SELECT d.*, p.full_name AS partner_name, p.phone AS partner_phone, p.vehicle_type, p.vehicle_number
     FROM deliveries d
     LEFT JOIN delivery_partners p ON d.partner_id = p.id
     WHERE d.order_id = $1`,
    [orderId]
  );
  if (res.rows.length === 0) {
    return null;
  }
  return res.rows[0];
}

async function ensurePartnerProfile(user) {
  const existing = await pool.query('SELECT * FROM delivery_partners WHERE user_id = $1', [user.id]);
  if (existing.rows.length > 0) return existing.rows[0];

  const created = await pool.query(
    `INSERT INTO delivery_partners (user_id, full_name, phone, vehicle_type, vehicle_number)
     VALUES ($1, $2, $3, 'Bike', 'KA-01-DEL-001')
     RETURNING *`,
    [user.id, user.full_name || 'Delivery Partner', '+91-9000000000']
  );
  return created.rows[0];
}

async function getPartnerDeliveries(user) {
  let deliveriesRes;
  if (user.role === 'devops_admin') {
    deliveriesRes = await pool.query(
      `SELECT d.*, p.full_name AS partner_name
       FROM deliveries d
       LEFT JOIN delivery_partners p ON d.partner_id = p.id
       ORDER BY d.created_at DESC`
    );
    return { partner: null, deliveries: deliveriesRes.rows };
  }

  const partner = await ensurePartnerProfile(user);
  deliveriesRes = await pool.query(
    'SELECT * FROM deliveries WHERE partner_id = $1 OR partner_id IS NULL ORDER BY created_at DESC',
    [partner.id]
  );
  return { partner, deliveries: deliveriesRes.rows };
}

async function updateDeliveryStatus(deliveryId, status, user) {
  const allowed = ['accepted', 'picked_up', 'in_transit', 'delivered', 'cancelled'];
  if (!allowed.includes(status)) {
    throw createHttpError(400, `Invalid delivery status: ${status}`);
  }

  const existing = await pool.query('SELECT * FROM deliveries WHERE id = $1', [deliveryId]);
  if (existing.rows.length === 0) {
    throw createHttpError(404, 'Delivery not found');
  }

  let partnerId = existing.rows[0].partner_id;
  if (!partnerId && user.role === 'delivery_partner') {
    const partner = await ensurePartnerProfile(user);
    partnerId = partner.id;
  }

  const res = await pool.query(
    `UPDATE deliveries
     SET status = $1,
         partner_id = COALESCE(partner_id, $2),
         picked_up_at = CASE WHEN $1 = 'picked_up' THEN NOW() ELSE picked_up_at END,
         delivered_at = CASE WHEN $1 = 'delivered' THEN NOW() ELSE delivered_at END,
         estimated_minutes = CASE WHEN $1 = 'delivered' THEN 0 WHEN $1 = 'in_transit' THEN 12 ELSE estimated_minutes END,
         updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [status, partnerId, deliveryId]
  );

  const delivery = res.rows[0];

  if (status === 'picked_up' || status === 'in_transit') {
    await syncOrderStatus(delivery.order_id, 'out_for_delivery');
  } else if (status === 'delivered') {
    await syncOrderStatus(delivery.order_id, 'delivered');
    if (delivery.partner_id) {
      await pool.query(
        'UPDATE delivery_partners SET active_deliveries_count = GREATEST(active_deliveries_count - 1, 0), updated_at = NOW() WHERE id = $1',
        [delivery.partner_id]
      );
    }
  }

  sendDeliveryNotification({
    user_id: delivery.customer_id,
    order_id: delivery.order_id,
    type: 'delivery_update',
    subject: `Delivery Update for Order #${delivery.order_id}`,
    message: `Your delivery status is now: ${status.replace(/_/g, ' ')}.`,
  });

  return delivery;
}

module.exports = {
  assignDelivery,
  getDeliveryByOrder,
  getPartnerDeliveries,
  updateDeliveryStatus,
};
