const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { checkDbHealth } = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', async (req, res) => {
  try {
    await checkDbHealth();
    res.json({ status: 'ok', service: 'user-service', db: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'error', service: 'user-service', db: 'disconnected', error: err.message });
  }
});

app.use('/api/users', userRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
