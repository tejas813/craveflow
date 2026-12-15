const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { requireAuth } = require('./middleware/auth');
const devopsRoutes = require('./routes/devopsRoutes');

const app = express();

app.use(helmet());
app.use(cors());

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again shortly.' },
});

app.use('/api', apiLimiter);

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
  });
});

// DevOps dashboard endpoints (parsed JSON locally)
app.use('/api/devops', express.json({ limit: '1mb' }), devopsRoutes);

const proxyOptions = (target) => ({
  target,
  changeOrigin: true,
  onError: (err, _req, res) => {
    console.error(`[api-gateway] Proxy error for ${target}:`, err.message);
    if (!res.headersSent) {
      res.status(502).json({ error: 'Upstream microservice unavailable' });
    }
  },
});

const USER_SERVICE_URL = process.env.USER_SERVICE_URL || 'http://user-service:3001';
const RESTAURANT_SERVICE_URL = process.env.RESTAURANT_SERVICE_URL || 'http://restaurant-service:3002';
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://order-service:3003';
const PAYMENT_SERVICE_URL = process.env.PAYMENT_SERVICE_URL || 'http://payment-service:3004';
const DELIVERY_SERVICE_URL = process.env.DELIVERY_SERVICE_URL || 'http://delivery-service:3005';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:3006';

// Public auth routes vs protected user routes
app.use('/api/users/register', createProxyMiddleware(proxyOptions(USER_SERVICE_URL)));
app.use('/api/users/login', createProxyMiddleware(proxyOptions(USER_SERVICE_URL)));
app.use('/api/users', requireAuth, createProxyMiddleware(proxyOptions(USER_SERVICE_URL)));

// Restaurants: GET public, mutations authenticated
app.use('/api/restaurants', (req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/admin')) {
    return next();
  }
  return requireAuth(req, res, next);
}, createProxyMiddleware(proxyOptions(RESTAURANT_SERVICE_URL)));

// Protected domain services
app.use('/api/orders', requireAuth, createProxyMiddleware(proxyOptions(ORDER_SERVICE_URL)));
app.use('/api/payments', requireAuth, createProxyMiddleware(proxyOptions(PAYMENT_SERVICE_URL)));
app.use('/api/deliveries', requireAuth, createProxyMiddleware(proxyOptions(DELIVERY_SERVICE_URL)));
app.use('/api/notifications', requireAuth, createProxyMiddleware(proxyOptions(NOTIFICATION_SERVICE_URL)));

app.use((req, res) => {
  res.status(404).json({ error: `Gateway route not found: ${req.method} ${req.originalUrl}` });
});

module.exports = app;
