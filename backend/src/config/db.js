/**
 * GATE ECE Learning Hub - Database Configuration & Connection Pool
 * Connects to PostgreSQL using 'pg' Pool with support for DATABASE_URL
 * or discrete connection variables. Uses parameterized queries for security.
 */

const { Pool } = require('pg');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

/**
 * Validates and constructs the PostgreSQL connection configuration.
 * Fails fast with clear, beginner-friendly instructions if required settings are missing.
 */
function getPoolConfig() {
  // Option 1: Full DATABASE_URL string (e.g. postgresql://user:password@localhost:5432/gate_ece_db)
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    };
  }

  // Option 2: Discrete connection parameters
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT || '5432', 10);
  const database = process.env.DB_NAME || 'gate_ece_db';
  const user = process.env.DB_USER || 'postgres';
  const password = process.env.DB_PASSWORD;

  // Validation: In production or strict mode, ensure credentials are provided
  if (!password && process.env.NODE_ENV === 'production') {
    throw new Error(
      '[Database Config Error] DB_PASSWORD or DATABASE_URL must be set in production environment variables.'
    );
  }

  return {
    host,
    port,
    database,
    user,
    password: password || undefined,
    max: 10, // Maximum pool connections
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
  };
}

let pool;

try {
  pool = new Pool(getPoolConfig());

  // Error listener to prevent unhandled pool errors from crashing the process
  pool.on('error', (err) => {
    console.error('[PostgreSQL Pool Unexpected Error]', err.message);
  });
} catch (err) {
  console.error('[Database Pool Initialization Failed]', err.message);
}

/**
 * Executes a parameterized SQL query safely.
 * NEVER concatenate user input into the SQL string.
 *
 * @param {string} text - SQL query with parameter placeholders ($1, $2, etc.)
 * @param {Array} [params] - Values array matching placeholders
 */
async function query(text, params = []) {
  if (!pool) {
    throw new Error('Database connection pool is not initialized. Check your environment configuration.');
  }

  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV === 'development') {
      // Optional query debug trace (excludes sensitive params)
      // console.log(`[SQL Query] (${duration}ms) rows=${res.rowCount}`);
    }
    return res;
  } catch (err) {
    console.error('[SQL Error]', { text, error: err.message });
    throw err;
  }
}

/**
 * Health check helper to test database connectivity.
 * Returns latency and timestamp if connected, or error details if disconnected.
 */
async function checkConnection() {
  if (!pool) {
    return {
      connected: false,
      error: 'Database pool is not configured.'
    };
  }

  const start = Date.now();
  try {
    const res = await pool.query('SELECT NOW() as current_time, current_database() as db_name');
    const latencyMs = Date.now() - start;
    return {
      connected: true,
      database: res.rows[0].db_name,
      serverTime: res.rows[0].current_time,
      latencyMs
    };
  } catch (err) {
    return {
      connected: false,
      error: err.message
    };
  }
}

/**
 * Gracefully shuts down the connection pool (used during tests or process termination).
 */
async function closePool() {
  if (pool) {
    await pool.end();
  }
}

module.exports = {
  pool,
  query,
  checkConnection,
  closePool,
  getPoolConfig
};
