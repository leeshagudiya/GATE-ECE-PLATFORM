/**
 * GATE ECE Learning Hub - Database Seed Runner
 * Inserts the ten official GATE ECE subjects using parameterized queries.
 * Safe and idempotent: Uses ON CONFLICT to avoid duplicate key errors.
 */

const { pool, closePool } = require('../config/db');
const { SUBJECTS_SEED } = require('./seeds/001_subjects');
const { QUESTIONS_SEED } = require('./seeds/002_questions');

async function runSeeds() {
  const client = await pool.connect();
  console.log('[Seeding] Connected to PostgreSQL. Seeding subjects and question bank...');

  try {
    await client.query('BEGIN');

    // 1. Seed Official GATE ECE Subjects
    const insertSubjectSql = `
      INSERT INTO subjects (id, name, code, weightage, avg_questions, description, icon, color)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        code = EXCLUDED.code,
        weightage = EXCLUDED.weightage,
        avg_questions = EXCLUDED.avg_questions,
        description = EXCLUDED.description,
        icon = EXCLUDED.icon,
        color = EXCLUDED.color;
    `;

    for (const sub of SUBJECTS_SEED) {
      await client.query(insertSubjectSql, [
        sub.id,
        sub.name,
        sub.code,
        sub.weightage,
        sub.avg_questions,
        sub.description,
        sub.icon,
        sub.color
      ]);
    }
    console.log(`[Seeding] Processed ${SUBJECTS_SEED.length} official GATE ECE subjects.`);

    // 2. Seed Sample Practice Questions
    const insertQuestionSql = `
      INSERT INTO questions (id, subject_id, topic, question_text, question_type, marks, difficulty, options, correct_answer, tolerance, explanation, source)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      ON CONFLICT (id) DO UPDATE SET
        subject_id = EXCLUDED.subject_id,
        topic = EXCLUDED.topic,
        question_text = EXCLUDED.question_text,
        question_type = EXCLUDED.question_type,
        marks = EXCLUDED.marks,
        difficulty = EXCLUDED.difficulty,
        options = EXCLUDED.options,
        correct_answer = EXCLUDED.correct_answer,
        tolerance = EXCLUDED.tolerance,
        explanation = EXCLUDED.explanation,
        source = EXCLUDED.source;
    `;

    for (const q of QUESTIONS_SEED) {
      await client.query(insertQuestionSql, [
        q.id,
        q.subject_id,
        q.topic,
        q.question_text,
        q.question_type,
        q.marks,
        q.difficulty,
        q.options,
        q.correct_answer,
        q.tolerance,
        q.explanation,
        q.source
      ]);
    }
    console.log(`[Seeding] Processed ${QUESTIONS_SEED.length} sample practice drill questions.`);

    await client.query('COMMIT');
    console.log(`[Seeding] Successfully completed database seeding.`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Seeding Error] Seeding failed. Transaction rolled back:', err.message);
    throw err;
  } finally {
    client.release();
  }
}

// Allow running directly via CLI (npm run db:seed)
if (require.main === module) {
  runSeeds()
    .then(async () => {
      await closePool();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[Seeding Fatal Error]', err.message);
      await closePool();
      process.exit(1);
    });
}

module.exports = { runSeeds };
