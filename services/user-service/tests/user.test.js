const request = require('supertest');
const bcrypt = require('bcryptjs');

jest.mock('../src/config/db', () => ({
  pool: { query: jest.fn() },
  checkDbHealth: jest.fn().mockResolvedValue(true),
}));

const { pool } = require('../src/config/db');
const app = require('../src/app');

describe('User Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.service).toBe('user-service');
  });

  it('POST /api/users/register validates short password', async () => {
    const res = await request(app).post('/api/users/register').send({
      full_name: 'Test User',
      email: 'test@example.com',
      phone: '9876543210',
      password: '123',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/Password/i);
  });

  it('POST /api/users/register creates user and returns JWT', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [
          {
            id: 10,
            full_name: 'Test User',
            email: 'test@example.com',
            phone: '9876543210',
            role: 'customer',
            is_active: true,
            created_at: new Date().toISOString(),
          },
        ],
      });

    const res = await request(app).post('/api/users/register').send({
      full_name: 'Test User',
      email: 'test@example.com',
      phone: '9876543210',
      password: 'Password@123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('test@example.com');
  });

  it('POST /api/users/login succeeds with valid credentials', async () => {
    const hash = await bcrypt.hash('Password@123', 10);
    pool.query.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          full_name: 'Aarav',
          email: 'aarav@example.com',
          phone: '9876543210',
          password_hash: hash,
          role: 'customer',
          is_active: true,
          created_at: new Date().toISOString(),
        },
      ],
    });

    const res = await request(app).post('/api/users/login').send({
      email: 'aarav@example.com',
      password: 'Password@123',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('POST /api/users/login rejects wrong password with 401', async () => {
    const hash = await bcrypt.hash('Password@123', 10);
    pool.query.mockResolvedValueOnce({
      rows: [
        {
          id: 1,
          full_name: 'Aarav',
          email: 'aarav@example.com',
          phone: '9876543210',
          password_hash: hash,
          role: 'customer',
          is_active: true,
        },
      ],
    });

    const res = await request(app).post('/api/users/login').send({
      email: 'aarav@example.com',
      password: 'WrongPassword',
    });

    expect(res.statusCode).toBe(401);
  });
});
