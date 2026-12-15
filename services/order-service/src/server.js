require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.ORDER_SERVICE_PORT || 3003);

const server = app.listen(PORT, () => {
  console.log(`[order-service] Listening on port ${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
