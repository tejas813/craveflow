require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.NOTIFICATION_SERVICE_PORT || 3006);

const server = app.listen(PORT, () => {
  console.log(`[notification-service] Listening on port ${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
