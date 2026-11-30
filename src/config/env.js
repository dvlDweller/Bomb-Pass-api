// Loads .env once and fails fast when a required key is missing.
require('dotenv').config({ quiet: true });

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
const isTest = (process.env.NODE_ENV || 'development') === 'test';

const requiredBase = ['HUB_API_KEY', 'JWT_SECRET', 'CORS_ORIGINS'];
const requiredDb = hasDatabaseUrl && !isTest
  ? []
  : ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

const REQUIRED = [...requiredBase, ...requiredDb];
const missing = REQUIRED.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing required .env keys: ${missing.join(', ')}. ` +
      'Copy .env.example to .env and fill in your own values.'
  );
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3001,
  hubApiKey: process.env.HUB_API_KEY,
  bcryptRounds: 10,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  db: {
    url: process.env.DATABASE_URL || null,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: process.env.DB_SSL === 'true',
  },
};
