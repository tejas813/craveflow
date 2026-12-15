const { pool } = require('../config/db');

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

async function createNotification(payload) {
  const { user_id, order_id, type, recipient_email, subject, message } = payload;
  if (!user_id || !type || !subject || !message) {
    throw createHttpError(400, 'user_id, type, subject, and message are required');
  }

  const channel = process.env.NOTIFICATION_MODE === 'smtp' ? 'smtp' : 'simulated_email';

  const res = await pool.query(
    `INSERT INTO notifications (user_id, order_id, type, channel, recipient_email, subject, message, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'sent')
     RETURNING *`,
    [Number(user_id), order_id ? Number(order_id) : null, type, channel, recipient_email || null, subject, message]
  );

  console.log(`[notification-service] [${channel}] To user=${user_id} (${recipient_email || 'n/a'}): ${subject}`);
  return res.rows[0];
}

async function getUserNotifications(userId) {
  const res = await pool.query(
    'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
    [userId]
  );
  return res.rows;
}

async function markAsRead(notificationId, userId) {
  const res = await pool.query(
    'UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2 RETURNING *',
    [notificationId, userId]
  );
  if (res.rows.length === 0) {
    throw createHttpError(404, 'Notification not found');
  }
  return res.rows[0];
}

module.exports = { createNotification, getUserNotifications, markAsRead };
