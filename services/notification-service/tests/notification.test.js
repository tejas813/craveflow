const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => ({
  pool: { query: jest.fn() },
  checkDbHealth: jest.fn().mockResolvedValue(true),
}));

const { pool } = require('../src/config/db');
const app = require('../src/app');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_32chars';

describe('Notification Service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.service).toBe('notification-service');
  });

  it('POST /api/notifications creates notification with internal key', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, user_id: 1, type: 'order_confirmation', status: 'sent' }],
    });

    const res = await request(app)
      .post('/api/notifications')
      .set('x-internal-key', process.env.INTERNAL_SERVICE_KEY || 'dev_internal_service_key')
      .send({
        user_id: 1,
        order_id: 1,
        type: 'order_confirmation',
        subject: 'Order Confirmed',
        message: 'Your order is confirmed',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.notification.status).toBe('sent');
  });

  it('GET /api/notifications/my returns user notifications', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, subject: 'Order Confirmed' }] });
    const token = jwt.sign({ id: 1, role: 'customer' }, JWT_SECRET);
    const res = await request(app)
      .get('/api/notifications/my')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.notifications).toHaveLength(1);
  });
});
