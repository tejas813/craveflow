require('dotenv').config();
const bcrypt = require('bcryptjs');
const app = require('./app');
const { pool } = require('./config/db');

const PORT = Number(process.env.USER_SERVICE_PORT || 3001);

async function ensureDemoUsers() {
  try {
    const hash = await bcrypt.hash('Password@123', 10);
    const demoEmails = [
      'customer@craveflow.com',
      'admin@spicegarden.com',
      'delivery@craveflow.com',
      'devops@craveflow.com',
    ];
    await pool.query(
      'UPDATE users SET password_hash = $1 WHERE email = ANY($2::text[])',
      [hash, demoEmails]
    );
  } catch (err) {
    console.warn('[user-service] Demo user sync skipped:', err.message);
  }
}

const server = app.listen(PORT, () => {
  console.log(`[user-service] Listening on port ${PORT}`);
  ensureDemoUsers();
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
