/**
 * Automated test suite for Student Authentication, Session Cookies, Rate Limiting,
 * and User Data Isolation in GATE ECE Learning Hub.
 * Uses Node.js native test runner (node:test) and assertions (node:assert/strict).
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../server.js');
const { closePool } = require('../src/config/db');

let server;
let baseUrl;

// Ephemeral server lifecycle
test.before(() => {
  return new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await closePool();
  await new Promise((resolve) => server.close(resolve));
});

test.describe('Student Registration (/api/auth/signup)', () => {

  test('Rejects signup with missing or short name', async () => {
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        email: 'test@example.com',
        password: 'password123',
        confirmPassword: 'password123'
      })
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error, 'ValidationError');
    assert.ok(body.message.includes('full name'));
  });

  test('Rejects signup with invalid email format', async () => {
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        email: 'not-a-valid-email',
        password: 'password123',
        confirmPassword: 'password123'
      })
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error, 'ValidationError');
    assert.ok(body.message.includes('valid email'));
  });

  test('Rejects signup with password shorter than 6 characters', async () => {
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        password: '123',
        confirmPassword: '123'
      })
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error, 'ValidationError');
    assert.ok(body.message.includes('at least 6 characters'));
  });

  test('Rejects signup with mismatched password confirmation', async () => {
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav Sharma',
        email: 'aarav@example.com',
        password: 'gatepassword2026',
        confirmPassword: 'differentpassword'
      })
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error, 'ValidationError');
    assert.ok(body.message.includes('do not match'));
  });

  test('Successfully creates student account and sets secure HTTP-only cookie', async () => {
    const uniqueEmail = `student_${Date.now()}@gate.test`;
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ananya Gupta',
        email: uniqueEmail,
        password: 'securePass2026',
        confirmPassword: 'securePass2026'
      })
    });

    assert.equal(res.status, 201);
    const setCookie = res.headers.get('set-cookie');
    assert.ok(setCookie, 'Set-Cookie header must be present');
    assert.ok(setCookie.includes('gate_token='), 'Cookie must contain session token');
    assert.ok(setCookie.toLowerCase().includes('httponly'), 'Cookie must be marked HttpOnly');

    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.ok(body.user.id, 'User object must contain id');
    assert.equal(body.user.name, 'Ananya Gupta');
    assert.equal(body.user.email, uniqueEmail);
    // CRITICAL SECURITY: Never return password or password_hash
    assert.equal(body.user.password, undefined);
    assert.equal(body.user.password_hash, undefined);
  });

  test('Rejects duplicate registration with identical email', async () => {
    const email = `duplicate_${Date.now()}@gate.test`;
    
    // First signup
    await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'First User',
        email,
        password: 'pass123456',
        confirmPassword: 'pass123456'
      })
    });

    // Duplicate signup attempt
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Second User',
        email: email.toUpperCase(), // Test case insensitivity
        password: 'pass123456',
        confirmPassword: 'pass123456'
      })
    });

    assert.equal(res.status, 409);
    const body = await res.json();
    assert.equal(body.error, 'Conflict');
    assert.ok(body.message.includes('already exists'));
  });

});

test.describe('Student Login, Logout & Session Management', () => {
  const testEmail = `login_user_${Date.now()}@gate.test`;
  const testPassword = 'GatePassword2026!';
  let authCookie = null;

  test.before(async () => {
    // Register test student
    const res = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Rohan Verma',
        email: testEmail,
        password: testPassword,
        confirmPassword: testPassword
      })
    });
    authCookie = res.headers.get('set-cookie');
  });

  test('Rejects login with non-existent email using safe non-revealing error', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'doesnotexist@gate.test',
        password: 'anyPassword'
      })
    });

    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.error, 'InvalidCredentials');
    assert.equal(body.message, 'Invalid email or password.');
  });

  test('Rejects login with incorrect password using identical non-revealing error', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'WrongPassword123'
      })
    });

    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.error, 'InvalidCredentials');
    assert.equal(body.message, 'Invalid email or password.');
  });

  test('Successfully logs in with valid credentials and sets session cookie', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword
      })
    });

    assert.equal(res.status, 200);
    const setCookie = res.headers.get('set-cookie');
    assert.ok(setCookie);
    assert.ok(setCookie.includes('gate_token='));

    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.user.email, testEmail);
    assert.equal(body.user.name, 'Rohan Verma');
  });

  test('GET /api/auth/me rejects unauthenticated request with 401', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(res.status, 401);
    const body = await res.json();
    assert.equal(body.error, 'Unauthorized');
  });

  test('GET /api/auth/me returns student profile with valid cookie', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { 'Cookie': authCookie }
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.user.email, testEmail);
    assert.equal(body.user.name, 'Rohan Verma');
  });

  test('POST /api/auth/logout clears the session cookie', async () => {
    const res = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST'
    });

    assert.equal(res.status, 200);
    const setCookie = res.headers.get('set-cookie');
    // Clearing a cookie sets empty value and an expired date (Thu, 01 Jan 1970)
    assert.ok(setCookie.includes('gate_token=;') || setCookie.toLowerCase().includes('1970'));
  });

  test('Enforces rate limiting after 5 consecutive failed login attempts', async () => {
    const victimEmail = `rate_limit_test_${Date.now()}@gate.test`;

    for (let i = 0; i < 5; i++) {
      await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: victimEmail,
          password: 'wrong_password'
        })
      });
    }

    // 6th attempt should trigger 429 Too Many Requests
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: victimEmail,
        password: 'wrong_password'
      })
    });

    assert.equal(res.status, 429);
    const body = await res.json();
    assert.equal(body.error, 'TooManyRequests');
    assert.ok(body.message.includes('Too many failed login attempts'));
  });

});

test.describe('Student Data Isolation (Quiz Attempts & Mistakes)', () => {

  test('Records quiz attempts under authenticated student account and isolates from other students', async () => {
    // 1. Create Student A
    const resA = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Student Alpha',
        email: `alpha_${Date.now()}@gate.test`,
        password: 'PasswordAlpha1',
        confirmPassword: 'PasswordAlpha1'
      })
    });
    const cookieA = resA.headers.get('set-cookie');

    // 2. Create Student B
    const resB = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Student Beta',
        email: `beta_${Date.now()}@gate.test`,
        password: 'PasswordBeta1',
        confirmPassword: 'PasswordBeta1'
      })
    });
    const cookieB = resB.headers.get('set-cookie');

    // 3. Student A submits a quiz
    const quizSubmitRes = await fetch(`${baseUrl}/api/quiz/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieA
      },
      body: JSON.stringify({
        subjectId: 'eng_math',
        durationSeconds: 45,
        answers: {
          'em_q001': 'B' // Suppose wrong answer to generate mistake as well
        }
      })
    });
    assert.equal(quizSubmitRes.status, 200);

    // 4. Student A retrieves their history -> must have 1 record
    const histResA = await fetch(`${baseUrl}/api/user/history`, {
      headers: { 'Cookie': cookieA }
    });
    assert.equal(histResA.status, 200);
    const histA = await histResA.json();
    assert.equal(histA.count, 1, 'Student A should have 1 quiz session recorded');

    // 5. Student B retrieves their history -> must have 0 records (Data Isolation verified!)
    const histResB = await fetch(`${baseUrl}/api/user/history`, {
      headers: { 'Cookie': cookieB }
    });
    assert.equal(histResB.status, 200);
    const histB = await histResB.json();
    assert.equal(histB.count, 0, 'Student B must NOT see Student A records');
  });

});
