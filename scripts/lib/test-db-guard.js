function resolveEffectiveDatabaseName(baseName, nodeEnv) {
  if (nodeEnv === 'test' && baseName && !String(baseName).endsWith('_test')) {
    return `${baseName}_test`;
  }
  return baseName;
}

const PROTECTED_DATABASES = new Set([
  'bomb_pass',
  'bomb_pass_test',
  'bomb_pass_m4_rehearsal',
  'bomb_pass_m4_rehearsal_test',
]);

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);

function assertSafeTestDatabase(effectiveName, nodeEnv) {
  if (nodeEnv !== 'test') {
    throw new Error('Database setup is only permitted in test mode.');
  }
  if (!effectiveName) {
    throw new Error('Unable to determine the effective test database name.');
  }
  if (effectiveName !== 'bomb_pass_m4_rehearsal_test') {
    throw new Error('Refusing to use a database other than bomb_pass_m4_rehearsal_test.');
  }
}

function assertSafeDevelopmentDatabase(effectiveName, host) {
  if (!effectiveName) {
    throw new Error('Unable to determine the effective development database name.');
  }
  if (String(effectiveName).endsWith('_test')) {
    throw new Error('Refusing to wipe a test database in development mode.');
  }
  if (!LOCAL_HOSTS.has(host)) {
    throw new Error('Refusing to wipe a database on a non-local host.');
  }
  if (PROTECTED_DATABASES.has(effectiveName)) {
    throw new Error('Refusing to wipe a protected database in development mode.');
  }
}

function assertSafeDatabase(effectiveName, nodeEnv, options = {}) {
  if (nodeEnv === 'test') {
    assertSafeTestDatabase(effectiveName, nodeEnv);
    return;
  }
  if (nodeEnv === 'development') {
    assertSafeDevelopmentDatabase(effectiveName, options.host);
    return;
  }
  throw new Error('Refusing to wipe a database in an unsupported environment.');
}

module.exports = {
  resolveEffectiveDatabaseName,
  assertSafeTestDatabase,
  assertSafeDevelopmentDatabase,
  assertSafeDatabase,
};
