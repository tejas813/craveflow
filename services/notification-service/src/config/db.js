const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: Number(process.env.POSTGRES_PORT || 5432),
  user: process.env.POSTGRES_USER || 'foodapp_admin',
  password: process.env.POSTGRES_PASSWORD || 'change_me_strong_password',
  database: process.env.NOTIFICATION_DB || 'notification_service_db',
  max: 10,
  idleTimeoutMillis: 30000,
});

async function checkDbHealth() {
  await pool.query('SELECT 1');
  return true;
}

module.exports = { pool, checkDbHealth };
