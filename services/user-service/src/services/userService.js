const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_32chars';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const ALLOWED_PUBLIC_ROLES = ['customer', 'restaurant_admin', 'delivery_partner'];

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function sanitizeUser(row) {
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    is_active: row.is_active,
    created_at: row.created_at,
  };
}

async function registerUser({ full_name, email, phone, password, role }) {
  if (!full_name || full_name.trim().length < 2) {
    throw createHttpError(400, 'Full name must be at least 2 characters');
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createHttpError(400, 'Valid email address is required');
  }
  if (!phone || phone.trim().length < 7) {
    throw createHttpError(400, 'Valid phone number is required');
  }
  if (!password || password.length < 6) {
    throw createHttpError(400, 'Password must be at least 6 characters');
  }

  const assignedRole = ALLOWED_PUBLIC_ROLES.includes(role) ? role : 'customer';
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rows.length > 0) {
    throw createHttpError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, full_name, email, phone, role, is_active, created_at`,
    [full_name.trim(), normalizedEmail, phone.trim(), passwordHash, assignedRole]
  );

  const user = sanitizeUser(result.rows[0]);
  const token = generateToken(user);
  return { user, token };
}

async function loginUser({ email, password }) {
  if (!email || !password) {
    throw createHttpError(400, 'Email and password are required');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const result = await pool.query(
    'SELECT id, full_name, email, phone, password_hash, role, is_active, created_at FROM users WHERE email = $1',
    [normalizedEmail]
  );

  if (result.rows.length === 0) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const row = result.rows[0];
  if (!row.is_active) {
    throw createHttpError(403, 'Account is deactivated');
  }

  const valid = await bcrypt.compare(password, row.password_hash);
  if (!valid) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const user = sanitizeUser(row);
  const token = generateToken(user);
  return { user, token };
}

async function getUserProfile(userId) {
  const userRes = await pool.query(
    'SELECT id, full_name, email, phone, role, is_active, created_at FROM users WHERE id = $1',
    [userId]
  );
  if (userRes.rows.length === 0) {
    throw createHttpError(404, 'User not found');
  }

  const addrRes = await pool.query(
    'SELECT id, label, street, city, state, postal_code, is_default, created_at FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, id DESC',
    [userId]
  );

  return {
    ...sanitizeUser(userRes.rows[0]),
    addresses: addrRes.rows,
  };
}

async function updateUserProfile(userId, { full_name, phone }) {
  if (!full_name || full_name.trim().length < 2) {
    throw createHttpError(400, 'Full name must be at least 2 characters');
  }
  if (!phone || phone.trim().length < 7) {
    throw createHttpError(400, 'Valid phone number is required');
  }

  const result = await pool.query(
    `UPDATE users SET full_name = $1, phone = $2, updated_at = NOW()
     WHERE id = $3
     RETURNING id, full_name, email, phone, role, is_active, created_at`,
    [full_name.trim(), phone.trim(), userId]
  );

  if (result.rows.length === 0) {
    throw createHttpError(404, 'User not found');
  }
  return sanitizeUser(result.rows[0]);
}

async function getAddresses(userId) {
  const res = await pool.query(
    'SELECT id, label, street, city, state, postal_code, is_default, created_at FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, id DESC',
    [userId]
  );
  return res.rows;
}

async function addAddress(userId, { label, street, city, state, postal_code, is_default }) {
  if (!street || !city || !state || !postal_code) {
    throw createHttpError(400, 'Street, city, state, and postal code are required');
  }

  if (is_default) {
    await pool.query('UPDATE addresses SET is_default = FALSE WHERE user_id = $1', [userId]);
  }

  const res = await pool.query(
    `INSERT INTO addresses (user_id, label, street, city, state, postal_code, is_default)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, label, street, city, state, postal_code, is_default, created_at`,
    [userId, (label || 'Home').trim(), street.trim(), city.trim(), state.trim(), postal_code.trim(), Boolean(is_default)]
  );
  return res.rows[0];
}

async function deleteAddress(userId, addressId) {
  const res = await pool.query(
    'DELETE FROM addresses WHERE id = $1 AND user_id = $2 RETURNING id',
    [addressId, userId]
  );
  if (res.rows.length === 0) {
    throw createHttpError(404, 'Address not found');
  }
  return { deleted: true, id: Number(addressId) };
}

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getAddresses,
  addAddress,
  deleteAddress,
};
