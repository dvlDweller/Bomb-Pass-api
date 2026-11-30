const {
  resolveEffectiveDatabaseName,
  assertSafeTestDatabase,
  assertSafeDevelopmentDatabase,
  assertSafeDatabase,
} = require('../../scripts/lib/test-db-guard');

describe('test database guard', () => {
  test('resolves effective names', () => {
    expect(resolveEffectiveDatabaseName('bomb_pass', 'test')).toBe('bomb_pass_test');
    expect(resolveEffectiveDatabaseName('bomb_pass_test', 'test')).toBe('bomb_pass_test');
    expect(resolveEffectiveDatabaseName('bomb_pass_m4_rehearsal', 'test')).toBe('bomb_pass_m4_rehearsal_test');
  });

  test('rejects bomb_pass', () => {
    expect(() => assertSafeTestDatabase('bomb_pass', 'test')).toThrow();
  });

  test('rejects bomb_pass_test', () => {
    expect(() => assertSafeTestDatabase('bomb_pass_test', 'test')).toThrow();
  });

  test('rejects bomb_pass_m4_rehearsal', () => {
    expect(() => assertSafeTestDatabase('bomb_pass_m4_rehearsal', 'test')).toThrow();
  });

  test('rejects another database', () => {
    expect(() => assertSafeTestDatabase('another_database_test', 'test')).toThrow();
  });

  test('rejects missing name', () => {
    expect(() => assertSafeTestDatabase(null, 'test')).toThrow();
  });

  test('rejects non-test mode', () => {
    expect(() => assertSafeTestDatabase('bomb_pass_m4_rehearsal_test', 'production')).toThrow();
  });

  test('allows the approved target', () => {
    expect(() => assertSafeTestDatabase('bomb_pass_m4_rehearsal_test', 'test')).not.toThrow();
  });
});

describe('development database guard', () => {
  test('allows ci_game on localhost', () => {
    expect(() => assertSafeDevelopmentDatabase('ci_game', '127.0.0.1')).not.toThrow();
    expect(() => assertSafeDevelopmentDatabase('ci_game', 'localhost')).not.toThrow();
  });

  test('rejects protected databases', () => {
    expect(() => assertSafeDevelopmentDatabase('bomb_pass', '127.0.0.1')).toThrow();
    expect(() => assertSafeDevelopmentDatabase('bomb_pass_test', '127.0.0.1')).toThrow();
    expect(() => assertSafeDevelopmentDatabase('bomb_pass_m4_rehearsal', '127.0.0.1')).toThrow();
    expect(() => assertSafeDevelopmentDatabase('bomb_pass_m4_rehearsal_test', '127.0.0.1')).toThrow();
  });

  test('rejects non-local hosts', () => {
    expect(() => assertSafeDevelopmentDatabase('ci_game', 'db.example.com')).toThrow();
  });

  test('rejects missing database', () => {
    expect(() => assertSafeDevelopmentDatabase(null, '127.0.0.1')).toThrow();
  });

  test('rejects arbitrary test database in development mode', () => {
    expect(() => assertSafeDevelopmentDatabase('scratch_test', '127.0.0.1')).toThrow(/test database in development mode/);
  });
});

describe('combined database guard', () => {
  test('test mode allows only bomb_pass_m4_rehearsal_test', () => {
    expect(() => assertSafeDatabase('bomb_pass_m4_rehearsal_test', 'test', { host: '127.0.0.1' })).not.toThrow();
    expect(() => assertSafeDatabase('bomb_pass_test', 'test', { host: '127.0.0.1' })).toThrow();
  });

  test('development mode validates local host and protected names', () => {
    expect(() => assertSafeDatabase('ci_game', 'development', { host: 'localhost' })).not.toThrow();
    expect(() => assertSafeDatabase('bomb_pass', 'development', { host: 'localhost' })).toThrow();
  });

  test('production rejects', () => {
    expect(() => assertSafeDatabase('bomb_pass_m4_rehearsal_test', 'production', { host: '127.0.0.1' })).toThrow();
  });

  test('unknown environment rejects', () => {
    expect(() => assertSafeDatabase('bomb_pass_m4_rehearsal_test', 'staging', { host: '127.0.0.1' })).toThrow();
  });
});

describe('host selection regression', () => {
  test('rejects a remote actual Sequelize host even when DB_HOST is local', () => {
    expect(() => assertSafeDevelopmentDatabase('ci_game', 'db.example.com')).toThrow(/non-local host/);
  });
});
