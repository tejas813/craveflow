const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_32chars';

describe('API Gateway', () => {
  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('api-gateway');
  });

  it('GET /api/orders/my-orders rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/orders/my-orders');
    expect(res.statusCode).toBe(401);
  });

  it('GET /api/devops/status rejects customer role with 403', async () => {
    const token = jwt.sign({ id: 1, role: 'customer' }, JWT_SECRET);
    const res = await request(app)
      .get('/api/devops/status')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(403);
  });
});
