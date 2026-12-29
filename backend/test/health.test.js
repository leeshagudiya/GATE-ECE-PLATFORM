/**
 * Automated test suite for the Health-Check endpoint and 404 handler
 * Uses Node.js's native test runner (node:test) and assertions (node:assert/strict).
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../server.js');
const { closePool } = require('../src/config/db');

let server;
let baseUrl;

// Set up server before tests
test.before(() => {
  return new Promise((resolve) => {
    // Port 0 tells the operating system to assign an available ephemeral port
    server = http.createServer(app);
    server.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

// Tear down server after tests
test.after(async () => {
  await closePool();
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health returns 200 OK with database status report', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200, 'Status code should be 200');

  const contentType = response.headers.get('content-type');
  assert.ok(contentType.includes('application/json'), 'Content-Type should be JSON');

  const body = await response.json();
  assert.ok(['ok', 'degraded'].includes(body.status), 'status should be ok or degraded');
  assert.ok(body.timestamp, 'timestamp property should be present');
  assert.ok(typeof body.uptimeSeconds === 'number', 'uptimeSeconds should be a number');

  // Database status check
  assert.ok(body.database, 'database object must be present in response');
  assert.ok(['connected', 'disconnected'].includes(body.database.status), 'database status must be connected or disconnected');
});

test('GET /api/nonexistent returns 404 with structured error JSON', async () => {
  const response = await fetch(`${baseUrl}/api/nonexistent`);
  assert.equal(response.status, 404, 'Status code should be 404');

  const body = await response.json();
  assert.equal(body.error, 'NotFound', 'error property should equal "NotFound"');
  assert.ok(body.message.includes('does not exist'), 'message should explain endpoint is missing');
});

test('GET /api/subjects returns 200 OK with the 10 GATE ECE subjects', async () => {
  const response = await fetch(`${baseUrl}/api/subjects`);
  assert.equal(response.status, 200, 'Status code should be 200');

  const contentType = response.headers.get('content-type');
  assert.ok(contentType.includes('application/json'), 'Content-Type should be JSON');

  const body = await response.json();
  assert.equal(body.status, 'ok', 'status should be "ok"');
  assert.ok(Array.isArray(body.data), 'data property should be an array');
  assert.equal(body.data.length, 10, 'Should return exactly 10 GATE ECE subjects');

  // Verify structure of the first subject
  const subject = body.data[0];
  assert.ok(subject.id, 'subject must have an id');
  assert.ok(subject.name, 'subject must have a name');
  assert.ok(subject.code, 'subject must have a code');
  assert.ok(subject.weightage, 'subject must have weightage');
});
