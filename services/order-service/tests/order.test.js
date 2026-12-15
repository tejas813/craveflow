const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/db', () => ({
  pool: { query: jest.fn(), connect: jest.fn() },
  checkDbHealth: jest.fn().mockResolvedValue(true),
}));

const { calculateOrderTotals } = require('../src/services/orderService');
const app = require('../src/app');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production_32chars';

describe('Order Service', () => {
  it('calculateOrderTotals computes subtotal, 5% tax, delivery fee, and total', () => {
    const totals = calculateOrderTotals([
      { food_item_id: 1, item_name: 'Butter Chicken', price: 300, quantity: 2 },
    ]);
    expect(totals.subtotal).toBe(600);
    expect(totals.tax_amount).toBe(30);
    expect(totals.delivery_fee).toBe(40);
    expect(totals.total_amount).toBe(670);
  });

  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.service).toBe('order-service');
  });

  it('POST /api/orders rejects empty cart', async () => {
    const token = jwt.sign({ id: 1, role: 'customer', full_name: 'Aarav' }, JWT_SECRET);
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        restaurant_id: 1,
        restaurant_name: 'Spice Garden',
        delivery_address: '101 Main Street, Bengaluru',
        items: [],
      });
    expect(res.statusCode).toBe(400);
  });
});
