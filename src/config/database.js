// Database settings for BOTH the running API and sequelize-cli.
const env = require('./env');

function effectiveDatabaseName() {
  if (env.nodeEnv === 'test' && env.db.name && !env.db.name.endsWith('_test')) {
    return `${env.db.name}_test`;
  }
  return env.db.name;
}

function sslOptions() {
  return env.db.ssl ? { ssl: { require: true, rejectUnauthorized: false } } : {};
}

function buildSettings() {
  if (env.db.url && env.nodeEnv !== 'test') {
    return {
      use_env_variable: 'DATABASE_URL',
      dialect: 'postgres',
      logging: false,
      seederStorage: 'sequelize',
      pool: { max: 10, min: 0, idle: 10000 },
      dialectOptions: sslOptions(),
    };
  }

  return {
    username: env.db.user,
    password: env.db.password,
    database: effectiveDatabaseName(),
    host: env.db.host,
    port: env.db.port,
    dialect: 'postgres',
    logging: false,
    seederStorage: 'sequelize',
    pool: { max: 10, min: 0, idle: 10000 },
    dialectOptions: sslOptions(),
  };
}

const settings = buildSettings();

module.exports = {
  development: settings,
  test: settings,
  production: settings,
};
