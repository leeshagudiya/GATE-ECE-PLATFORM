/**
 * GATE ECE Learning Hub - Database Migration Runner
 * Applies SQL schema migration files in sequential order.
 * Tracks applied migrations in a 'schema_migrations' table.
 */

const fs = require('fs');
const path = require('path');
const { pool, closePool } = require('../config/db');

async function runMigrations() {
  const client = await pool.connect();
  console.log('[Migration] Connected to PostgreSQL. Checking migration status...');

  try {
    // 1. Ensure migrations tracking table exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // 2. Read migration files from directory
    const migrationsDir = path.join(__dirname, 'migrations');
    if (!fs.existsSync(migrationsDir)) {
      console.log('[Migration] No migrations directory found. Exiting.');
      return;
    }

    const files = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort();

    // 3. Query already applied migrations
    const { rows: appliedRows } = await client.query('SELECT name FROM schema_migrations');
    const appliedSet = new Set(appliedRows.map(r => r.name));

    let appliedCount = 0;

    for (const file of files) {
      if (appliedSet.has(file)) {
        console.log(`[Migration] Already applied: ${file} (Skipping)`);
        continue;
      }

      console.log(`[Migration] Applying: ${file}...`);
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');

      // Execute within a safe database transaction
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (name) VALUES ($1)',
          [file]
        );
        await client.query('COMMIT');
        console.log(`[Migration] Successfully applied: ${file}`);
        appliedCount++;
      } catch (err) {
        await client.query('ROLLBACK');
        console.error(`[Migration Error] Failed to apply ${file}. Transaction rolled back.`);
        throw err;
      }
    }

    if (appliedCount === 0) {
      console.log('[Migration] Database schema is already up to date.');
    } else {
      console.log(`[Migration] Finished. Applied ${appliedCount} new migration(s).`);
    }
  } finally {
    client.release();
  }
}

// Allow running directly via CLI (npm run db:migrate)
if (require.main === module) {
  runMigrations()
    .then(async () => {
      await closePool();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[Migration Fatal Error]', err.message);
      await closePool();
      process.exit(1);
    });
}

module.exports = { runMigrations };
