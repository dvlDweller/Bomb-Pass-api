const { app, request, bearer } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

describe('Auth API', () => {
  test('registers a player and does not expose password hash', async () => {
    const schoolId = `2099-${Math.floor(1000 + Math.random() * 9000)}`;
    const res = await request(app).post('/api/v1/auth/register').send({
      school_id: schoolId,
      full_name: 'API Test User',
      email: `api-${Date.now()}@bombpass.test`,
      password: 'BombPass-Demo-2026!',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('PLAYER');
    expect(JSON.stringify(res.body)).not.toMatch(/password_hash/);
  });

  test('rejects a weak password', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      school_id: '2099-9999',
      full_name: 'Weak Password',
      email: 'weak@bombpass.test',
      password: 'abc',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
  });

  test('returns the same 401 for wrong password and unknown school ID', async () => {
    const wrong = await request(app).post('/api/v1/auth/login').send({ school_id: '2099-0001', password: 'Wrong-Pass-2026!' });
    const unknown = await request(app).post('/api/v1/auth/login').send({ school_id: '2099-9999', password: 'Wrong-Pass-2026!' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.code).toBe(unknown.body.error.code);
    expect(wrong.body.error.message).toBe(unknown.body.error.message);
  });

  test('returns the authenticated account for /auth/me', async () => {
    const auth = await bearer('2099-0001');
    const res = await request(app).get('/api/v1/auth/me').set('Authorization', auth);
    expect(res.status).toBe(200);
    expect(res.body.user.school_id).toBe('2099-0001');
  });
});
