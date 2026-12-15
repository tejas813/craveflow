const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => ({
  pool: { query: jest.fn() },
  checkDbHealth: jest.fn().mockResolvedValue(true),
}));

const { pool } = require('../src/config/db');
const app = require('../src/app');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_32chars';

describe('Restaurant Service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.service).toBe('restaurant-service');
  });

  it('GET /api/restaurants returns restaurant list', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 1, name: 'Spice Garden Bistro', cuisine_type: 'North Indian' }],
    });

    const res = await request(app).get('/api/restaurants');
    expect(res.statusCode).toBe(200);
    expect(res.body.restaurants).toHaveLength(1);
    expect(res.body.restaurants[0].name).toBe('Spice Garden Bistro');
  });

  it('POST /api/restaurants forbids customer role', async () => {
    const token = jwt.sign({ id: 1, role: 'customer' }, JWT_SECRET);
    const res = await request(app)
      .post('/api/restaurants')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test Kitchen' });
    expect(res.statusCode).toBe(403);
  });
});
