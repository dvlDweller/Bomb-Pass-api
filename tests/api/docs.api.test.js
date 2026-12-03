// HTTP tests of the Week 15 documentation endpoints.
const fs = require('fs');
const path = require('path');
const { app, request } = require('../setup/helpers');
const { sequelize } = require('../../src/models');

afterAll(() => sequelize.close());

const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'];

const EXPECTED_OPERATIONS = [
  'GET /health',
  'GET /game-info',
  'GET /results',
  'POST /auth/register',
  'POST /auth/login',
  'GET /auth/me',
  'GET /users',
  'PATCH /users/{id}/role',
  'GET /question-sets',
  'GET /question-sets/{id}',
  'POST /question-sets',
  'PATCH /question-sets/{id}',
  'DELETE /question-sets/{id}',
  'PUT /question-sets/{id}/cover',
  'GET /question-sets/{id}/questions',
  'POST /question-sets/{id}/questions',
  'PATCH /question-sets/{id}/questions/{questionId}',
  'DELETE /question-sets/{id}/questions/{questionId}',
  'POST /sessions',
  'GET /sessions/{code}',
  'PATCH /sessions/{code}',
  'POST /sessions/{code}/players',
  'GET /sessions/{code}/players',
  'GET /sessions/{code}/question',
  'POST /sessions/{code}/answers',
  'GET /sessions/{code}/leaderboard',
];

const EXPECTED_SECURITY = {
  'GET /health': 'public',
  'GET /game-info': 'public',
  'GET /results': 'hubKey',
  'POST /auth/register': 'public',
  'POST /auth/login': 'public',
  'GET /auth/me': 'bearer',
  'GET /users': 'bearer',
  'PATCH /users/{id}/role': 'bearer',
  'GET /question-sets': 'bearer',
  'GET /question-sets/{id}': 'bearer',
  'POST /question-sets': 'bearer',
  'PATCH /question-sets/{id}': 'bearer',
  'DELETE /question-sets/{id}': 'bearer',
  'PUT /question-sets/{id}/cover': 'bearer',
  'GET /question-sets/{id}/questions': 'bearer',
  'POST /question-sets/{id}/questions': 'bearer',
  'PATCH /question-sets/{id}/questions/{questionId}': 'bearer',
  'DELETE /question-sets/{id}/questions/{questionId}': 'bearer',
  'POST /sessions': 'bearer',
  'GET /sessions/{code}': 'public',
  'PATCH /sessions/{code}': 'bearer',
  'POST /sessions/{code}/players': 'bearer',
  'GET /sessions/{code}/players': 'public',
  'GET /sessions/{code}/question': 'public',
  'POST /sessions/{code}/answers': 'bearer',
  'GET /sessions/{code}/leaderboard': 'public',
};

let openapiStatus;
let spec;
let operations;

function collectOperations(document) {
  return Object.entries(document.paths || {}).flatMap(([url, pathItem]) =>
    Object.entries(pathItem)
      .filter(([method]) => HTTP_METHODS.includes(method))
      .map(([method, op]) => ({
        method,
        url,
        pathItem,
        name: `${method.toUpperCase()} ${url}`,
        op,
      }))
  );
}

function resolveRef(document, ref) {
  if (!ref.startsWith('#/')) return null;
  const parts = ref.slice(2).split('/').map((part) => part.replace(/~1/g, '/').replace(/~0/g, '~'));
  let node = document;
  for (const part of parts) {
    if (node == null || typeof node !== 'object' || !(part in node)) return null;
    node = node[part];
  }
  return node;
}

function collectRefs(node, refs = []) {
  if (node == null || typeof node !== 'object') return refs;
  if (typeof node.$ref === 'string') refs.push(node.$ref);
  for (const value of Object.values(node)) collectRefs(value, refs);
  return refs;
}

beforeAll(async () => {
  const res = await request(app).get('/api/v1/openapi.json');
  openapiStatus = res.status;
  spec = res.body;
  operations = collectOperations(spec);
});

test('GET /openapi.json is an OpenAPI 3 document with the package version', () => {
  expect(openapiStatus).toBe(200);
  expect(spec.openapi).toMatch(/^3\./);
  expect(spec.info.title).toBe('Bomb Pass API');
  expect(spec.info.version).toBe(require('../../package.json').version);
});

test('documents exactly 26 operations', () => {
  expect(operations).toHaveLength(26);
});

test('documents every expected method and path', () => {
  const actual = operations.map(({ name }) => name);
  expect(new Set(actual)).toEqual(new Set(EXPECTED_OPERATIONS));
  expect(actual).toHaveLength(EXPECTED_OPERATIONS.length);
});

test('uses a unique operationId for every operation', () => {
  const ids = operations.map(({ op }) => op.operationId);
  expect(ids.every(Boolean)).toBe(true);
  expect(new Set(ids).size).toBe(operations.length);
});

test('gives every operation a tag, summary, and at least one response', () => {
  const knownTags = new Set((spec.tags || []).map((tag) => tag.name));

  operations.forEach(({ name, op }) => {
    const tags = Array.isArray(op.tags) ? op.tags : [];
    expect({ name, tags: tags.length > 0 }).toEqual({ name, tags: true });
    expect({ name, knownTags: tags.every((tag) => knownTags.has(tag)) }).toEqual({ name, knownTags: true });
    expect({ name, summary: typeof op.summary === 'string' && op.summary.trim().length > 0 }).toEqual({ name, summary: true });
    expect({ name, responses: Object.keys(op.responses || {}).length > 0 }).toEqual({ name, responses: true });
  });
});

test('resolves every local $ref', () => {
  const refs = collectRefs(spec);
  expect(refs.length).toBeGreaterThan(0);
  const unresolved = refs.filter((ref) => ref.startsWith('#/') && !resolveRef(spec, ref));
  expect(unresolved).toEqual([]);
});

test('declares every path parameter used in a path template', () => {
  const problems = [];

  for (const [url, pathItem] of Object.entries(spec.paths || {})) {
    const templateNames = [...url.matchAll(/\{([^}]+)\}/g)].map((match) => match[1]);
    for (const [method, op] of Object.entries(pathItem)) {
      if (!HTTP_METHODS.includes(method)) continue;

      const parameters = [...(pathItem.parameters || []), ...(op.parameters || [])]
        .map((parameter) => (parameter.$ref ? resolveRef(spec, parameter.$ref) : parameter))
        .filter(Boolean);
      const pathParameters = parameters.filter((parameter) => parameter.in === 'path');

      for (const name of templateNames) {
        const parameter = pathParameters.find((candidate) => candidate.name === name);
        if (!parameter) problems.push(`${method.toUpperCase()} ${url} does not declare ${name}`);
        else if (parameter.required !== true) problems.push(`${method.toUpperCase()} ${url} does not require ${name}`);
      }

      for (const parameter of pathParameters) {
        if (!templateNames.includes(parameter.name)) {
          problems.push(`${method.toUpperCase()} ${url} declares unused path parameter ${parameter.name}`);
        }
      }
    }
  }

  expect(problems).toEqual([]);
});

test('configures bearerAuth as HTTP Bearer JWT', () => {
  expect(spec.components.securitySchemes.bearerAuth).toMatchObject({
    type: 'http',
    scheme: 'bearer',
    bearerFormat: 'JWT',
  });
});

test('configures hubKey as the X-Hub-Key header', () => {
  expect(spec.components.securitySchemes.hubKey).toMatchObject({
    type: 'apiKey',
    in: 'header',
    name: 'X-Hub-Key',
  });
});

test('uses the correct security requirement for every operation', () => {
  const problems = [];

  operations.forEach(({ name, op }) => {
    const expected = EXPECTED_SECURITY[name];
    if (!expected) {
      problems.push(`${name} has no expected security entry`);
      return;
    }

    const security = op.security;
    if (!Array.isArray(security)) {
      problems.push(`${name} has no security array`);
      return;
    }

    if (expected === 'public' && security.length !== 0) problems.push(`${name} should be public`);
    if (expected === 'hubKey' && !security.some((entry) => Array.isArray(entry.hubKey))) {
      problems.push(`${name} should use hubKey`);
    }
    if (expected === 'bearer' && !security.some((entry) => Array.isArray(entry.bearerAuth))) {
      problems.push(`${name} should use bearerAuth`);
    }
  });

  expect(problems).toEqual([]);
});

test('documents the possible 401 response for routes after currentUser', () => {
  const componentRef = '#/components/responses/InvalidToken';
  const affected = [
    'POST /auth/register',
    'GET /sessions/{code}',
    'GET /sessions/{code}/players',
    'GET /sessions/{code}/question',
    'GET /sessions/{code}/leaderboard',
  ];

  const problems = [];

  const component = resolveRef(spec, componentRef);
  if (!component) {
    problems.push(`${componentRef} does not resolve`);
  } else {
    const example = component.content && component.content['application/json'] && component.content['application/json'].example;
    const code = example && example.error && example.error.code;
    if (code !== 'INVALID_TOKEN') problems.push(`${componentRef} example does not use INVALID_TOKEN`);
  }

  affected.forEach((name) => {
    const operation = operations.find((entry) => entry.name === name);
    if (!operation) {
      problems.push(`${name} is missing`);
      return;
    }

    const response = operation.op.responses && operation.op.responses['401'];
    if (!response) problems.push(`${name} has no 401 response`);
    else if (response.$ref !== componentRef) problems.push(`${name} 401 does not use ${componentRef}`);
  });

  const login = operations.find((entry) => entry.name === 'POST /auth/login');
  const login401 = login && login.op.responses && login.op.responses['401'];
  if (!login401) {
    problems.push('POST /auth/login has no 401 response');
  } else {
    const resolved = login401.$ref ? resolveRef(spec, login401.$ref) : login401;
    const description = resolved && resolved.description ? String(resolved.description) : '';
    if (!description.includes('INVALID_CREDENTIALS') || !description.includes('INVALID_TOKEN')) {
      problems.push('POST /auth/login 401 does not describe INVALID_CREDENTIALS and INVALID_TOKEN');
    }
  }

  expect(problems).toEqual([]);
});

test('GET /docs/ serves Swagger UI', async () => {
  const res = await request(app).get('/api/v1/docs/');
  expect(res.status).toBe(200);
  expect(res.text).toMatch(/swagger/i);
  expect(res.text).toContain('Bomb Pass API docs');
});

test('keeps documentation public even with an invalid Bearer token', async () => {
  const specRes = await request(app)
    .get('/api/v1/openapi.json')
    .set('Authorization', 'Bearer not-a-real-token');
  const docsRes = await request(app)
    .get('/api/v1/docs/')
    .set('Authorization', 'Bearer not-a-real-token');

  expect(specRes.status).toBe(200);
  expect(docsRes.status).toBe(200);
});

test('contains no starter placeholders or AklatArena references', () => {
  const raw = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'docs', 'openapi.yaml'), 'utf8');
  const serialized = JSON.stringify(spec);
  const forbidden = /CHANGE_ME|AklatArena|aklatarena|aklat-arena-api|your-game-slug|Your group \(3-1\)|your-github-username/i;

  expect(raw).not.toMatch(forbidden);
  expect(serialized).not.toMatch(forbidden);
});

test('never exposes correct_index in the public CurrentQuestion schema', () => {
  expect(spec.components.schemas.CurrentQuestion.properties).not.toHaveProperty('correct_index');
  expect(spec.components.schemas.Question.properties).toHaveProperty('correct_index');

  const gameplay = operations.find(({ name }) => name === 'GET /sessions/{code}/question');
  expect(gameplay).toBeDefined();
  expect(gameplay.op.responses['200'].content['application/json'].schema.$ref)
    .toBe('#/components/schemas/CurrentQuestionResponse');
});

test('includes created_at in the User schema', () => {
  expect(spec.components.schemas.User.properties).toHaveProperty('created_at');
});

test('uses only valid OpenAPI response fields', () => {
  const allowedFields = new Set(['$ref', 'description', 'headers', 'content', 'links']);
  const problems = [];

  function checkResponse(label, response) {
    if (!response || typeof response !== 'object') {
      problems.push(`${label} is not an object`);
      return;
    }

    for (const key of Object.keys(response)) {
      if (!allowedFields.has(key)) problems.push(`${label} has invalid field ${key}`);
    }

    const resolved = response.$ref ? resolveRef(spec, response.$ref) : response;
    if (!resolved) {
      problems.push(`${label} has an unresolved $ref`);
      return;
    }

    for (const key of Object.keys(resolved)) {
      if (!allowedFields.has(key)) problems.push(`${label} has invalid field ${key}`);
    }
    if (!resolved.$ref && typeof resolved.description !== 'string') {
      problems.push(`${label} has no description`);
    }
    if (resolved.content) {
      for (const [mediaType, mediaObject] of Object.entries(resolved.content)) {
        if (!mediaObject.schema) problems.push(`${label} ${mediaType} has no schema`);
      }
    }
  }

  for (const [name, response] of Object.entries(spec.components.responses || {})) {
    checkResponse(`components.responses.${name}`, response);
  }

  for (const { name, op } of operations) {
    for (const [code, response] of Object.entries(op.responses || {})) {
      if (!/^[1-9]\d\d$/.test(code) && code !== 'default') {
        problems.push(`${name} has invalid response key ${code}`);
      }
      checkResponse(`${name} ${code}`, response);
    }
  }

  expect(problems).toEqual([]);
});

test('gives request bodies a schema and an example where applicable', () => {
  const problems = [];

  for (const { name, op } of operations) {
    if (!op.requestBody) continue;

    const content = op.requestBody.content || {};
    if (Object.keys(content).length === 0) problems.push(`${name} has no request body content`);

    for (const [mediaType, mediaObject] of Object.entries(content)) {
      if (!mediaObject.schema) {
        problems.push(`${name} ${mediaType} has no schema`);
        continue;
      }

      const schema = mediaObject.schema.$ref ? resolveRef(spec, mediaObject.schema.$ref) : mediaObject.schema;
      const isBinaryUpload = mediaType === 'multipart/form-data'
        && schema
        && schema.properties
        && Object.values(schema.properties).some((property) => property.format === 'binary');

      if (!isBinaryUpload && !mediaObject.example && !mediaObject.examples && !schema.example) {
        problems.push(`${name} ${mediaType} has no example`);
      }
    }
  }

  expect(problems).toEqual([]);
});
