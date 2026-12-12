'use strict';

/*
 * M7 S4.2 Newman runner.
 *
 * Secret handling:
 * - HUB_API_KEY is read from the repository .env into memory only.
 * - It is supplied to Newman as an in-memory secret environment variable.
 * - It is never printed, written to an environment file, or included in the summary.
 */

const fs = require('node:fs');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..', '..');
process.chdir(repoRoot);
process.env.NO_COLOR = process.env.NO_COLOR || '1';

const collectionPath = path.join(
  repoRoot,
  'M7-Evidence',
  'S4.2',
  'bomb-pass-week-11-m7-s42.postman_collection.json'
);
const evidenceDir = path.join(repoRoot, 'M7-Evidence', 'S4.2');

function timestamp() {
  if (process.env.NEWMAN_RUN_TS && /^[0-9A-Za-z-]+$/.test(process.env.NEWMAN_RUN_TS)) {
    return process.env.NEWMAN_RUN_TS;
  }
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

const runTs = timestamp();
const junitPath = path.join(evidenceDir, `newman-junit-${runTs}.xml`);
const summaryPath = path.join(evidenceDir, `newman-summary-${runTs}.json`);

function fail(message) {
  console.error(`PREFLIGHT_FAILED: ${message}`);
  process.exitCode = 1;
}

function loadNewman() {
  const candidates = [
    'newman',
    path.join(process.env.APPDATA || '', 'npm', 'node_modules', 'newman'),
    'C:/Users/karls/AppData/Roaming/npm/node_modules/newman',
  ];
  let lastError = null;
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('Newman module not found');
}

function loadDotenv() {
  try {
    const dotenv = require('dotenv');
    dotenv.config({ path: path.join(repoRoot, '.env'), quiet: true });
  } catch (error) {
    throw new Error(`Unable to load dotenv: ${error.message}`);
  }
}

function countRequests(collection) {
  let count = 0;
  const walk = (items) => {
    for (const item of items || []) {
      if (item.item) walk(item.item);
      else if (item.request) count += 1;
    }
  };
  walk(collection.item);
  return count;
}

function countAssertions(collection) {
  const lines = [];
  const collectEvents = (events) => {
    for (const event of events || []) {
      for (const line of (event.script && event.script.exec) || []) lines.push(line);
    }
  };
  const walk = (items) => {
    for (const item of items || []) {
      if (item.item) walk(item.item);
      else if (item.request) collectEvents(item.event);
    }
  };
  collectEvents(collection.event);
  walk(collection.item);
  return (lines.join('\n').match(/pm\.test\(/g) || []).length;
}

function sanitizeText(value, secrets) {
  if (typeof value !== 'string') return value;
  let text = value;
  text = text.replace(
    /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g,
    '[REDACTED_JWT]'
  );
  text = text.replace(/Bearer\s+[A-Za-z0-9._~+/=-]{8,}/gi, 'Bearer [REDACTED]');
  text = text.replace(/PMAK-[A-Za-z0-9]{20,}/g, '[REDACTED_POSTMAN_KEY]');
  for (const secret of secrets) {
    if (typeof secret === 'string' && secret.length >= 6) {
      text = text.split(secret).join('[REDACTED]');
    }
  }
  return text;
}

function sanitizeFile(filePath, secrets) {
  if (!fs.existsSync(filePath)) return false;
  const original = fs.readFileSync(filePath, 'utf8');
  const sanitized = sanitizeText(original, secrets);
  if (sanitized !== original) {
    fs.writeFileSync(filePath, sanitized, 'utf8');
    return true;
  }
  return false;
}

function main() {
  if (!fs.existsSync(collectionPath)) {
    return fail(`collection not found: ${collectionPath}`);
  }

  let collection;
  try {
    collection = JSON.parse(fs.readFileSync(collectionPath, 'utf8'));
  } catch (error) {
    return fail(`collection is not valid JSON: ${error.message}`);
  }

  const requestCount = countRequests(collection);
  const assertionCount = countAssertions(collection);
  if (requestCount !== 98) return fail(`expected 98 requests, found ${requestCount}`);
  if (assertionCount !== 167) return fail(`expected 167 assertions, found ${assertionCount}`);

  const variables = collection.variable || [];
  const tokenVariables = variables.filter((v) => /Token$/.test(v.key) && v.key !== 'invalidToken');
  if (tokenVariables.length !== 10 || tokenVariables.some((v) => String(v.value || '').length > 0)) {
    return fail('one or more runtime token variables are not empty');
  }
  const invalidToken = variables.find((v) => v.key === 'invalidToken');
  if (!invalidToken || invalidToken.value !== 'invalid-token') {
    return fail('invalidToken dummy variable is missing or incorrect');
  }
  const hubVariable = variables.find((v) => v.key === 'hubKey');
  if (!hubVariable || String(hubVariable.value || '').length !== 0) {
    return fail('collection hubKey variable is not empty');
  }

  loadDotenv();
  const hubKey = process.env.HUB_API_KEY;
  if (!hubKey || hubKey.length === 0) {
    return fail('HUB_API_KEY is missing from the environment');
  }

  const knownPasswords = ['playerPassword', 'hostPassword']
    .map((key) => {
      const variable = variables.find((v) => v.key === key);
      return variable ? variable.value : null;
    })
    .filter((value) => typeof value === 'string' && value.length >= 6);

  const redactionSecrets = [hubKey, ...knownPasswords].filter(Boolean);

  let newman;
  try {
    newman = loadNewman();
  } catch (error) {
    return fail(`unable to load Newman: ${error.message}`);
  }

  const environment = {
    id: 'm7-s42-in-memory',
    name: 'M7 S4.2 in-memory environment',
    values: [
      { key: 'baseUrl', value: 'http://localhost:3001/api/v1', type: 'default', enabled: true },
      { key: 'hubKey', value: hubKey, type: 'secret', enabled: true },
    ],
  };

  console.log(`NEWMAN_START ts=${runTs}`);
  console.log(`COLLECTION=${collectionPath}`);
  console.log(`BASE_URL=http://localhost:3001/api/v1`);
  console.log(`HUB_KEY_PRESENT=true (value not shown)`);

  newman.run(
    {
      collection: collectionPath,
      environment,
      iterationCount: 1,
      reporters: ['cli', 'junit'],
      reporter: {
        junit: {
          export: junitPath,
        },
      },
      timeoutRequest: 30000,
      bail: false,
    },
    async (error, summary) => {
      // Give the JUnit reporter a moment to flush its export.
      await new Promise((resolve) => setTimeout(resolve, 250));

      const run = (summary && summary.run) || {};
      const stats = run.stats || {};
      const executions = Array.isArray(run.executions) ? run.executions : [];
      const failures = Array.isArray(run.failures) ? run.failures : [];

      const requestsTotal = Number(stats.requests && stats.requests.total) || 0;
      const requestsFailed = Number(stats.requests && stats.requests.failed) || 0;
      const assertionsTotal = Number(stats.assertions && stats.assertions.total) || 0;
      const assertionsFailed = Number(stats.assertions && stats.assertions.failed) || 0;
      const skipped = executions.reduce(
        (total, execution) =>
          total + (execution.assertions || []).filter((assertion) => assertion.skipped).length,
        0
      );
      const requestErrors = executions.filter((execution) => execution.requestError).length;
      const passed = Math.max(0, assertionsTotal - assertionsFailed - skipped);

      const safeFailures = failures.map((failure) => ({
        source: sanitizeText(failure.source, redactionSecrets),
        at: sanitizeText(failure.at, redactionSecrets),
        test: sanitizeText(failure.assertion, redactionSecrets),
        error: sanitizeText(
          failure.error
            ? `${failure.error.name || 'Error'}: ${failure.error.message || ''}`
            : 'Unknown failure',
          redactionSecrets
        ),
      }));

      const safeRequestErrors = executions
        .filter((execution) => execution.requestError)
        .map((execution) => ({
          request: sanitizeText(
            (execution.item && execution.item.name) || '(unknown request)',
            redactionSecrets
          ),
          error: sanitizeText(
            execution.requestError.message || execution.requestError.name || 'Request error',
            redactionSecrets
          ),
        }));

      const junitExists = fs.existsSync(junitPath);
      const junitSanitized = sanitizeFile(junitPath, redactionSecrets);

      const success =
        !error &&
        requestsTotal === 98 &&
        assertionsTotal === 167 &&
        assertionsFailed === 0 &&
        passed === 167 &&
        skipped === 0 &&
        requestErrors === 0 &&
        failures.length === 0 &&
        junitExists;

      const summaryData = {
        timestamp: runTs,
        collection: path.basename(collectionPath),
        environment: 'M7 S4.2 in-memory environment',
        expected: { requests: 98, assertions: 167, failures: 0, errors: 0, skipped: 0 },
        actual: {
          requests: requestsTotal,
          requestsFailed,
          assertions: assertionsTotal,
          passed,
          failed: assertionsFailed,
          requestErrors,
          skipped,
          failures: failures.length,
        },
        junit: {
          exists: junitExists,
          sanitized: junitSanitized,
          path: junitPath,
        },
        timings: run.timings || {},
        failures: safeFailures,
        requestErrors: safeRequestErrors,
        exitCode: success ? 0 : 1,
      };

      fs.writeFileSync(summaryPath, JSON.stringify(summaryData, null, 2) + '\n', 'utf8');

      console.log(
        `NEWMAN_RESULT requests=${requestsTotal} assertions=${assertionsTotal} passed=${passed} failed=${assertionsFailed} requestErrors=${requestErrors} skipped=${skipped} failures=${failures.length} exit=${success ? 0 : 1}`
      );
      console.log(`JUNIT=${junitPath}`);
      console.log(`SUMMARY=${summaryPath}`);

      if (error) {
        console.error(`NEWMAN_ERROR=${sanitizeText(error.message || String(error), redactionSecrets)}`);
      }
      for (const failure of safeFailures) {
        console.error(
          `FAILURE source=${failure.source || ''} at=${failure.at || ''} test=${failure.test || ''} error=${failure.error}`
        );
      }
      for (const requestError of safeRequestErrors) {
        console.error(`REQUEST_ERROR request=${requestError.request} error=${requestError.error}`);
      }

      process.exitCode = success ? 0 : 1;
    }
  );
}

try {
  main();
} catch (error) {
  fail(error.message || String(error));
}
