const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => ({
  pool: { query: jest.fn() },
  checkDbHealth: jest.fn().mockResolvedValue(true),
}));
jest.mock('axios', () => ({
  patch: jest.fn().mockResolvedValue({ data: {} }),
  post: jest.fn().mockResolvedValue({ data: {} }),
}));

const { pool } = require('../src/config/db');
const app = require('../src/app');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_32chars';

describe('Payment Service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.service).toBe('payment-service');
  });

  it('POST /api/payments/process succeeds in simulated mode', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          order_id: 10,
          amount: 500,
          status: 'success',
          transaction_ref: 'TXN_TEST_123',
        },
      ],
    });
    const token = jwt.sign({ id: 1, role: 'customer', email: 'a@b.com' }, JWT_SECRET);
    const res = await request(app)
      .post('/api/payments/process')
      .set('Authorization', `Bearer ${token}`)
      .send({ order_id: 10, amount: 500, payment_method: 'card' });

    expect(res.statusCode).toBe(201);
    expect(res.body.payment.status).toBe('success');
  });
});
