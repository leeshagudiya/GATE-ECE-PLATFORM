/**
 * Automated test suite for the Question Bank & Quiz REST API
 * Tests question filtering, answer masking, quiz start, submission evaluation,
 * negative marking, and input validation.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../server.js');
const { closePool } = require('../src/config/db');

let server;
let baseUrl;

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

test.after(async () => {
  await closePool();
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/questions returns 200 OK and filters questions by subject', async () => {
  const response = await fetch(`${baseUrl}/api/questions?subject=networks`);
  assert.equal(response.status, 200, 'Status should be 200');

  const body = await response.json();
  assert.equal(body.status, 'ok', 'Status should be ok');
  assert.ok(Array.isArray(body.data), 'Data should be an array');
  assert.ok(body.data.length > 0, 'Should find network questions');

  // Verify all returned questions belong to the requested subject
  body.data.forEach((q) => {
    assert.equal(q.subject_id.toLowerCase(), 'networks', 'Subject must match filter');
  });
});

test('GET /api/questions strictly masks correct_answer and explanation', async () => {
  const response = await fetch(`${baseUrl}/api/questions`);
  assert.equal(response.status, 200);

  const body = await response.json();
  assert.ok(body.data.length > 0);

  // Security Verification: Answers must never be exposed before submission
  body.data.forEach((q) => {
    assert.equal(q.correct_answer, undefined, 'correct_answer must be undefined');
    assert.equal(q.correctAnswer, undefined, 'correctAnswer must be undefined');
    assert.equal(q.explanation, undefined, 'explanation must be undefined');
    assert.ok(q.id, 'Question must have an id');
    assert.ok(q.question_text, 'Question must have question text');
    assert.ok(Array.isArray(q.options), 'Options must be an array');
  });
});

test('POST /api/quiz/start rejects missing subjectId with 400 Bad Request', async () => {
  const response = await fetch(`${baseUrl}/api/quiz/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });

  assert.equal(response.status, 400, 'Status should be 400');
  const body = await response.json();
  assert.equal(body.error, 'ValidationError');
  assert.ok(body.message.includes('subjectId is required'));
});

test('POST /api/quiz/start initializes session and returns questions without answers', async () => {
  const response = await fetch(`${baseUrl}/api/quiz/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectId: 'networks', count: 3 })
  });

  assert.equal(response.status, 200, 'Status should be 200');
  const body = await response.json();
  assert.equal(body.status, 'ok');
  assert.ok(body.sessionId, 'Session ID must be generated');
  assert.equal(body.subjectId, 'networks');
  assert.ok(Array.isArray(body.questions), 'Questions must be an array');
  assert.ok(body.questions.length > 0);

  // Check masking in start quiz
  body.questions.forEach((q) => {
    assert.equal(q.correct_answer, undefined, 'Must not leak correct answer');
    assert.equal(q.explanation, undefined, 'Must not leak explanation');
  });
});

test('POST /api/quiz/submit evaluates correct answers, negative marking, and reveals explanations', async () => {
  // We know NET_SAMPLE_01 correct answer is "A" (2 marks), and NET_SAMPLE_02 correct answer is "B" (1 mark)
  const submitPayload = {
    subjectId: 'networks',
    answers: {
      NET_SAMPLE_01: 'A', // Correct! (+2.0)
      NET_SAMPLE_02: 'C', // Wrong! (- 1.0 / 3 = -0.33)
      NET_SAMPLE_03: null // Skipped (0)
    },
    durationSeconds: 42
  };

  const response = await fetch(`${baseUrl}/api/quiz/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submitPayload)
  });

  assert.equal(response.status, 200, 'Status should be 200');
  const body = await response.json();
  assert.equal(body.status, 'ok');
  assert.ok(body.results, 'Results object must be present');

  const { results } = body;
  assert.equal(results.correctCount, 1, 'Should have 1 correct answer');
  assert.equal(results.wrongCount, 1, 'Should have 1 wrong answer');
  assert.equal(results.skippedCount, 1, 'Should have 1 skipped question');
  assert.equal(results.totalQuestions, 3, 'Should have 3 questions evaluated');

  // Verify calculated score: 2.0 - 0.33 = 1.67
  assert.equal(results.score, 1.67, 'Score should reflect correct marks minus negative penalty');

  // Verify review item details & revealed explanations
  const q1Review = results.review.find((r) => r.id === 'NET_SAMPLE_01');
  assert.ok(q1Review, 'NET_SAMPLE_01 must be in review');
  assert.equal(q1Review.is_correct, true);
  assert.equal(q1Review.correct_answer, 'A');
  assert.ok(q1Review.explanation.includes('Maximum Power Transfer'), 'Explanation should be revealed');

  const q2Review = results.review.find((r) => r.id === 'NET_SAMPLE_02');
  assert.ok(q2Review, 'NET_SAMPLE_02 must be in review');
  assert.equal(q2Review.is_correct, false);
  assert.equal(q2Review.marks_awarded, -0.33, 'Negative penalty should be -0.33 for 1 mark question');
  assert.equal(q2Review.correct_answer, 'B');
});

test('POST /api/quiz/submit rejects invalid input with 400 Bad Request', async () => {
  const response1 = await fetch(`${baseUrl}/api/quiz/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers: { NET_SAMPLE_01: 'A' } }) // Missing subjectId
  });
  assert.equal(response1.status, 400);

  const response2 = await fetch(`${baseUrl}/api/quiz/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectId: 'networks', answers: [] }) // Invalid answers format
  });
  assert.equal(response2.status, 400);
});

test('Subject Mapping: All 10 official subjects return valid question bank queries', async () => {
  const subjects = [
    'eng_math', 'general_aptitude', 'networks', 'edc', 'analog',
    'digital', 'signals', 'control', 'communications', 'emft'
  ];

  for (const subId of subjects) {
    const res = await fetch(`${baseUrl}/api/questions?subject=${subId}`);
    assert.equal(res.status, 200, `Subject ${subId} must return 200 OK`);
    const data = await res.json();
    assert.ok(data.count > 0, `Subject ${subId} must have at least 1 practice question`);
    data.data.forEach(q => {
      assert.equal(q.subject_id.toLowerCase(), subId.toLowerCase());
      assert.equal(q.correct_answer, undefined, 'Must not leak correct answer');
    });
  }
});

test('Requested question count: Respects count parameter up to available question limit', async () => {
  // Request count 1
  const res1 = await fetch(`${baseUrl}/api/quiz/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectId: 'analog', count: 1 })
  });
  assert.equal(res1.status, 200);
  const data1 = await res1.json();
  assert.equal(data1.questions.length, 1, 'Should return exactly 1 question');

  // Request count 3
  const res3 = await fetch(`${baseUrl}/api/quiz/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectId: 'analog', count: 3 })
  });
  assert.equal(res3.status, 200);
  const data3 = await res3.json();
  assert.equal(data3.questions.length, 3, 'Should return exactly 3 questions');
});

test('Empty Results: Returns 404 NotFound when no questions exist for non-existent subject', async () => {
  const res = await fetch(`${baseUrl}/api/quiz/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectId: 'non_existent_subject_xyz', count: 5 })
  });
  assert.equal(res.status, 404, 'Must return 404 when no questions exist');
  const data = await res.json();
  assert.equal(data.error, 'NotFound');
  assert.ok(data.message.includes('No questions found'));
});

test('Answer Submission: Handles skipped (null) questions gracefully without penalty', async () => {
  const submitPayload = {
    subjectId: 'analog',
    answers: {
      AN_SAMPLE_01: null, // Skipped
      AN_SAMPLE_02: null  // Skipped
    },
    durationSeconds: 15
  };

  const res = await fetch(`${baseUrl}/api/quiz/submit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submitPayload)
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.results.skippedCount, 2);
  assert.equal(data.results.correctCount, 0);
  assert.equal(data.results.wrongCount, 0);
  assert.equal(data.results.score, 0);
  assert.equal(data.results.review.length, 2);
});

test('Question Filtering: Engineering Mathematics questions by difficulty tier', async () => {
  // 1. Easy difficulty: exactly 1 question exists in development seed bank (MATH_SAMPLE_02)
  const resEasy = await fetch(`${baseUrl}/api/questions?subject=eng_math&difficulty=Easy`);
  assert.equal(resEasy.status, 200);
  const dataEasy = await resEasy.json();
  assert.equal(dataEasy.count, 1, 'Engineering Mathematics Easy tier should have exactly 1 question');
  assert.equal(dataEasy.data[0].id, 'MATH_SAMPLE_02');
  assert.equal(dataEasy.data[0].difficulty, 'Easy');

  // 2. Medium difficulty: exactly 1 question (MATH_SAMPLE_03)
  const resMed = await fetch(`${baseUrl}/api/questions?subject=eng_math&difficulty=Medium`);
  assert.equal(resMed.status, 200);
  const dataMed = await resMed.json();
  assert.equal(dataMed.count, 1, 'Engineering Mathematics Medium tier should have exactly 1 question');
  assert.equal(dataMed.data[0].id, 'MATH_SAMPLE_03');
  assert.equal(dataMed.data[0].difficulty, 'Medium');

  // 3. GATE Standard difficulty: exactly 1 question (MATH_SAMPLE_01)
  const resGate = await fetch(`${baseUrl}/api/questions?subject=eng_math&difficulty=GATE%20Standard`);
  assert.equal(resGate.status, 200);
  const dataGate = await resGate.json();
  assert.equal(dataGate.count, 1, 'Engineering Mathematics GATE Standard tier should have exactly 1 question');
  assert.equal(dataGate.data[0].id, 'MATH_SAMPLE_01');
  assert.equal(dataGate.data[0].difficulty, 'GATE Standard');

  // 4. All difficulties: returns all 3 Engineering Mathematics questions
  const resAll = await fetch(`${baseUrl}/api/questions?subject=eng_math`);
  assert.equal(resAll.status, 200);
  const dataAll = await resAll.json();
  assert.equal(dataAll.count, 3, 'Engineering Mathematics All Difficulties should return all 3 questions');
  const returnedIds = dataAll.data.map(q => q.id);
  assert.ok(returnedIds.includes('MATH_SAMPLE_01'));
  assert.ok(returnedIds.includes('MATH_SAMPLE_02'));
  assert.ok(returnedIds.includes('MATH_SAMPLE_03'));
});

test('Requested Drill Size: Caps gracefully at available questions without duplicating or inventing questions', async () => {
  // When requesting a 3-question drill for Easy Engineering Mathematics (where only 1 exists):
  const res = await fetch(`${baseUrl}/api/quiz/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectId: 'eng_math', difficulty: 'Easy', count: 3 })
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.totalQuestions, 1, 'totalQuestions must accurately report 1 available question');
  assert.equal(data.questions.length, 1, 'Must return exactly 1 question without duplicating');
  assert.equal(data.questions[0].id, 'MATH_SAMPLE_02');

  // When requesting 3 questions without difficulty filter (All Difficulties):
  const resAll = await fetch(`${baseUrl}/api/quiz/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectId: 'eng_math', count: 3 })
  });

  assert.equal(resAll.status, 200);
  const dataAll = await resAll.json();
  assert.equal(dataAll.totalQuestions, 3, 'All Difficulties should fulfill full 3-question drill');
  assert.equal(dataAll.questions.length, 3, 'Should deliver 3 distinct questions');
  const distinctIds = new Set(dataAll.questions.map(q => q.id));
  assert.equal(distinctIds.size, 3, 'All questions in the drill must be unique');
});


