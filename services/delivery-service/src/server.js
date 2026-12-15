require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.DELIVERY_SERVICE_PORT || 3005);

const server = app.listen(PORT, () => {
  console.log(`[delivery-service] Listening on port ${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
