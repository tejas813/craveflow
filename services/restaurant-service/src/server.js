require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.RESTAURANT_SERVICE_PORT || 3002);

const server = app.listen(PORT, () => {
  console.log(`[restaurant-service] Listening on port ${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
