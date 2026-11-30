const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

describe('CORS', () => {
  const allowed = process.env.CORS_ORIGINS.split(',')[0].trim();

  test('approved origin receives Access-Control-Allow-Origin', async () => {
    const res = await request(app)
      .get('/api/v1/__m4_cors_probe__')
      .set('Origin', allowed);
    expect(res.status).toBe(404);
    expect(res.headers['access-control-allow-origin']).toBe(allowed);
  });

  test('unapproved origin does not receive Access-Control-Allow-Origin', async () => {
    const res = await request(app)
      .get('/api/v1/__m4_cors_probe__')
      .set('Origin', 'http://evil.test');
    expect(res.status).toBe(404);
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  test('request without Origin is not rejected', async () => {
    const res = await request(app).get('/api/v1/__m4_cors_probe__');
    expect(res.status).toBe(404);
  });

  test('OPTIONS preflight for an allowed origin is accepted', async () => {
    const res = await request(app)
      .options('/api/v1/__m4_cors_probe__')
      .set('Origin', allowed)
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'Content-Type');
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe(allowed);
    expect(res.headers['access-control-allow-methods']).toMatch(/GET/i);
    expect(res.headers['access-control-allow-headers']).toMatch(/Content-Type/i);
  });
});
