require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.API_GATEWAY_PORT || 8000);

const server = app.listen(PORT, () => {
  console.log(`[api-gateway] Listening on port ${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
});
