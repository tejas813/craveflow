require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.PAYMENT_SERVICE_PORT || 3004);

const server = app.listen(PORT, () => {
  console.log(`[payment-service] Listening on port ${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
