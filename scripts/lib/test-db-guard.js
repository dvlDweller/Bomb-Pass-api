function resolveEffectiveDatabaseName(baseName, nodeEnv) {
  if (nodeEnv === 'test' && baseName && !String(baseName).endsWith('_test')) {
    return `${baseName}_test`;
  }
  return baseName;
}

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

module.exports = { resolveEffectiveDatabaseName, assertSafeTestDatabase };
