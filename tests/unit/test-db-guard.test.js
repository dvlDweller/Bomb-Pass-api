const { resolveEffectiveDatabaseName, assertSafeTestDatabase } = require('../../scripts/lib/test-db-guard');

describe('test database guard', () => {
  test('resolves effective names', () => {
    expect(resolveEffectiveDatabaseName('bomb_pass', 'test')).toBe('bomb_pass_test');
    expect(resolveEffectiveDatabaseName('bomb_pass_test', 'test')).toBe('bomb_pass_test');
    expect(resolveEffectiveDatabaseName('bomb_pass_m4_rehearsal', 'test')).toBe('bomb_pass_m4_rehearsal_test');
  });

  test('rejects bomb_pass', () => {
    expect(() => assertSafeTestDatabase('bomb_pass_test', 'test')).toThrow();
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
