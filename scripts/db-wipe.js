// Empties the database completely: every table, and the two lists that
// remember which migrations and seeders have run. Used by "npm run db:reset".
// It works while the API is running, and whatever rows the API has created.
const { sequelize } = require('../src/models');
const env = require('../src/config/env');
const { assertSafeDatabase } = require('./lib/test-db-guard');

async function main() {
  if (env.nodeEnv === 'production') {
    throw new Error('db:reset is for development only.');
  }
  const effectiveDbName = sequelize.config && sequelize.config.database ? String(sequelize.config.database) : null;
  if (!effectiveDbName) {
    throw new Error('Unable to determine the target database name.');
  }
  if (effectiveDbName === 'bomb_pass') {
    throw new Error('Refusing to wipe the protected bomb_pass database.');
  }
  if (env.nodeEnv === 'test' && !effectiveDbName.endsWith('_test')) {
    throw new Error('Refusing to wipe a non-test database in test mode.');
  }
  const effectiveHost = sequelize.config && sequelize.config.host ? String(sequelize.config.host) : null;
  assertSafeDatabase(effectiveDbName, env.nodeEnv, { host: effectiveHost });
  await sequelize.query('DROP SCHEMA public CASCADE');
  await sequelize.query('CREATE SCHEMA public');
  console.log(`Database ${env.db.name} is empty.`);
  await sequelize.close();
}

if (require.main === module) {
  main().catch((error) => {
    console.error('DB WIPE FAILED:', error.message);
    process.exit(1);
  });
}

module.exports = { main };
