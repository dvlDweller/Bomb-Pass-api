// Week 14: the first ADMIN account on a server that has no seed data.
// On Render it runs on every start (see "start:render" in package.json) and does
// nothing once the account exists. It reads two settings you type in the Render
// dashboard, never in a file:  ADMIN_SCHOOL_ID  and  ADMIN_PASSWORD.
const { User, sequelize } = require('../src/models');
const password = require('../src/security/password');

function redactionCandidates(value) {
  if (!value) return [];
  const variants = new Set([String(value)]);
  try {
    variants.add(encodeURIComponent(String(value)));
  } catch {
    // Ignore encoding failures and keep the literal value.
  }
  try {
    variants.add(encodeURI(String(value)));
  } catch {
    // Ignore encoding failures and keep the literal value.
  }

  // Percent-encoding may use either hexadecimal case.
  for (const variant of [...variants]) {
    variants.add(variant.replace(/%[0-9a-fA-F]{2}/g, (match) => match.toUpperCase()));
    variants.add(variant.replace(/%[0-9a-fA-F]{2}/g, (match) => match.toLowerCase()));
  }

  return [...variants];
}

function databaseUrlComponents() {
  const url = process.env.DATABASE_URL;
  if (!url) return [];
  try {
    const parsed = new URL(url);
    return [parsed.username, parsed.password]
      .filter(Boolean)
      .flatMap((component) => {
        try {
          return [component, decodeURIComponent(component)];
        } catch {
          return [component];
        }
      });
  } catch {
    return [];
  }
}

function redact(value) {
  let result = value == null ? '' : String(value);
  const secrets = [
    process.env.ADMIN_SCHOOL_ID,
    process.env.ADMIN_PASSWORD,
    process.env.DB_PASSWORD,
    process.env.DATABASE_URL,
    ...databaseUrlComponents(),
  ].filter(Boolean);

  const candidates = secrets
    .flatMap((secret) => redactionCandidates(secret))
    .sort((a, b) => b.length - a.length);

  for (const candidate of candidates) {
    result = result.split(candidate).join('[redacted]');
  }
  return result;
}

function diagnostic(error) {
  const name = redact(error && error.name ? error.name : 'Error');
  const message = redact(
    error && typeof error.message === 'string' && error.message.length > 0
      ? error.message
      : '(empty message)'
  );
  const parts = [`${name}: ${message}`];

  const underlying = error && (error.parent || error.original);
  if (underlying) {
    const underlyingName = redact(underlying.name || 'Error');
    const underlyingMessage = redact(
      typeof underlying.message === 'string' && underlying.message.length > 0
        ? underlying.message
        : '(empty message)'
    );
    parts.push(`underlying=${underlyingName}: ${underlyingMessage}`);
  }

  if (error && error.code != null) {
    parts.push(`code=${redact(error.code)}`);
  }
  if (error && error.constraint != null) {
    parts.push(`constraint=${redact(error.constraint)}`);
  }

  return parts.join('; ');
}

async function main() {
  const schoolId = process.env.ADMIN_SCHOOL_ID;
  const plain = process.env.ADMIN_PASSWORD;
  if (!schoolId || !plain) {
    console.log('create-admin: ADMIN_SCHOOL_ID or ADMIN_PASSWORD is not set. Skipped.');
    return;
  }
  if (plain.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
  const [, created] = await User.findOrCreate({
    where: { school_id: schoolId },
    defaults: {
      full_name: 'Library Administrator',
      email: `${schoolId}@admin.invalid`,
      role: 'ADMIN',
      password_hash: await password.hash(plain),
    },
  });
  console.log(created ? `create-admin: created ADMIN ${schoolId}.` : `create-admin: ${schoolId} already exists.`);
}

async function run() {
  try {
    await main();
  } catch (error) {
    console.error('create-admin failed:', diagnostic(error));
    process.exitCode = 1;
  } finally {
    try {
      await sequelize.close();
    } catch (error) {
      console.error('create-admin cleanup failed:', diagnostic(error));
      process.exitCode = 1;
    }
  }
}

run();
