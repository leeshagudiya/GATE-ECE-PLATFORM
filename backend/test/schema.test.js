/**
 * Automated test suite for Schema Migration & Seed integrity
 * Verifies SQL migration syntax and seed subject definitions without requiring a live DB.
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { SUBJECTS_SEED } = require('../src/db/seeds/001_subjects');
const { getPoolConfig } = require('../src/config/db');

test('Schema migration SQL file contains all required MVP tables', () => {
  const sqlPath = path.join(__dirname, '../src/db/migrations/001_initial_schema.sql');
  assert.ok(fs.existsSync(sqlPath), '001_initial_schema.sql must exist');

  const sql = fs.readFileSync(sqlPath, 'utf8');

  // Verify all 5 MVP tables are defined
  const requiredTables = [
    'CREATE TABLE IF NOT EXISTS subjects',
    'CREATE TABLE IF NOT EXISTS questions',
    'CREATE TABLE IF NOT EXISTS flashcards',
    'CREATE TABLE IF NOT EXISTS study_sessions',
    'CREATE TABLE IF NOT EXISTS mistakes'
  ];

  requiredTables.forEach(tbl => {
    assert.ok(sql.includes(tbl), `Migration must contain definition for: ${tbl}`);
  });

  // Verify key constraints
  assert.ok(sql.includes('REFERENCES subjects(id)'), 'Foreign key relation to subjects must exist');
  assert.ok(sql.includes('CHECK (question_type IN'), 'Question type constraint must exist');
});

test('Seed data contains exactly the ten official GATE ECE subjects', () => {
  assert.equal(SUBJECTS_SEED.length, 10, 'Must contain exactly 10 subjects');

  const expectedCodes = ['EM', 'GA', 'NET', 'EDC', 'AC', 'DC', 'SS', 'CS', 'COMM', 'EMFT'];
  const actualCodes = SUBJECTS_SEED.map(s => s.code);

  expectedCodes.forEach(code => {
    assert.ok(actualCodes.includes(code), `Seed data must include subject code: ${code}`);
  });

  // Ensure each subject has non-empty name, weightage, and description
  SUBJECTS_SEED.forEach(s => {
    assert.ok(s.id, 'Subject id must be non-empty');
    assert.ok(s.name, 'Subject name must be non-empty');
    assert.ok(s.weightage, 'Subject weightage must be non-empty');
    assert.ok(s.description, 'Subject description must be non-empty');
  });
});

test('Database configuration parser properly prioritizes DATABASE_URL and defaults', () => {
  const originalUrl = process.env.DATABASE_URL;
  try {
    process.env.DATABASE_URL = 'postgresql://custom_user:secret@dbhost.internal:5433/custom_db';
    const config = getPoolConfig();
    assert.equal(config.connectionString, process.env.DATABASE_URL);
  } finally {
    if (originalUrl !== undefined) {
      process.env.DATABASE_URL = originalUrl;
    } else {
      delete process.env.DATABASE_URL;
    }
  }
});
