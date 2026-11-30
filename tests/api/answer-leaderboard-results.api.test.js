const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

describe('Results and leaderboard API', () => {
  test('results requires the Hub key', async () => {
    const noKey = await request(app).get('/api/v1/results');
    expect(noKey.status).toBe(401);

    const withKey = await request(app).get('/api/v1/results').set('X-Hub-Key', process.env.HUB_API_KEY);
    expect(withKey.status).toBe(200);
    expect(Array.isArray(withKey.body.results)).toBe(true);
  });

  test('leaderboard rejects invalid limits', async () => {
    const res = await request(app).get('/api/v1/sessions/123456/leaderboard?limit=0');
    expect(res.status).toBe(400);
  });
});
