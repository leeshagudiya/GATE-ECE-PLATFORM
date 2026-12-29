/**
 * GATE ECE Learning Hub - Database Reset Script
 * ⚠️ WARNING: DESTRUCTIVE ACTION - LOCAL DEVELOPMENT ONLY!
 * Drops all tables and re-executes migrations and seeds from scratch.
 * Strictly forbidden in production.
 */

const { pool, closePool } = require('../config/db');
const { runMigrations } = require('./migrate');
const { runSeeds } = require('./seed');

async function resetDatabase() {
  if (process.env.NODE_ENV === 'production') {
    console.error('⛔ FATAL: Cannot run database reset in production mode!');
    process.exit(1);
  }

  console.log('================================================================');
  console.log('⚠️  DESTRUCTIVE ACTION: RESETTING LOCAL DEVELOPMENT DATABASE');
  console.log('================================================================');

  const client = await pool.connect();
  try {
    console.log('[Reset] Dropping existing application tables...');
    await client.query('BEGIN');

    await client.query(`
      DROP TABLE IF EXISTS mistakes CASCADE;
      DROP TABLE IF EXISTS study_sessions CASCADE;
      DROP TABLE IF EXISTS flashcards CASCADE;
      DROP TABLE IF EXISTS questions CASCADE;
      DROP TABLE IF EXISTS subjects CASCADE;
      DROP TABLE IF EXISTS schema_migrations CASCADE;
    `);

    await client.query('COMMIT');
    console.log('[Reset] All tables successfully dropped.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Reset Error] Failed to drop tables:', err.message);
    throw err;
  } finally {
    client.release();
  }

  // Run migrations
  console.log('\n[Reset] Running fresh schema migrations...');
  await runMigrations();

  // Run seeds
  console.log('\n[Reset] Running fresh subject seeds...');
  await runSeeds();

  console.log('\n================================================================');
  console.log('✅ DATABASE RESET COMPLETE: Fresh schema and subjects seeded!');
  console.log('================================================================');
}

if (require.main === module) {
  resetDatabase()
    .then(async () => {
      await closePool();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[Reset Fatal Error]', err.message);
      await closePool();
      process.exit(1);
    });
}

module.exports = { resetDatabase };
