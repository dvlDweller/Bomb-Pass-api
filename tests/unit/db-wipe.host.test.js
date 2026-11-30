jest.mock('../../src/models', () => {
  const sequelize = {
    config: { database: 'ci_game', host: 'db.example.com' },
    query: jest.fn(),
    close: jest.fn(),
  };
  return { sequelize };
});
jest.mock('../../src/config/env', () => ({
  nodeEnv: 'development',
  db: { host: '127.0.0.1', name: 'ci_game' },
}));

const { main } = require('../../scripts/db-wipe');
const { sequelize } = require('../../src/models');

describe('db-wipe host integration', () => {
  beforeEach(() => jest.clearAllMocks());

  test('Sequelize resolves the host from a PostgreSQL URI without connecting', () => {
    const { Sequelize } = require('sequelize');
    const instance = new Sequelize('postgres://user:pass@db.example.com:5432/ci_game', {
      dialect: 'postgres',
      logging: false,
    });
    expect(instance.config.host).toBe('db.example.com');
    expect(instance.config.port).toBe('5432');
    expect(instance.config.database).toBe('ci_game');
  });

  test('uses the resolved Sequelize host and rejects before DROP SCHEMA', async () => {
    await expect(main()).rejects.toThrow(/non-local host/);
    expect(sequelize.query).not.toHaveBeenCalled();
  });
});
