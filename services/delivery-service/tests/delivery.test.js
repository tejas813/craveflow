const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => ({
  pool: { query: jest.fn() },
  checkDbHealth: jest.fn().mockResolvedValue(true),
}));

const app = require('../src/app');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_32chars';

describe('Delivery Service', () => {
  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.service).toBe('delivery-service');
  });

  it('GET /api/deliveries/partner/my-deliveries forbids customer role', async () => {
    const token = jwt.sign({ id: 1, role: 'customer' }, JWT_SECRET);
    const res = await request(app)
      .get('/api/deliveries/partner/my-deliveries')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(403);
  });
});
