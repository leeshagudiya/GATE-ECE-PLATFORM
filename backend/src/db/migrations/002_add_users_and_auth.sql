-- =============================================================================
-- Migration 002: Student Authentication & Data Isolation
-- Adds users table, unique email indexing, and links study_sessions and mistakes
-- to specific students via user_id foreign keys.
-- =============================================================================

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Case-insensitive unique index for student emails
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));

-- 2. LINK STUDY SESSIONS TO STUDENT ACCOUNTS
-- Associates each quiz / study attempt with the student who took it
ALTER TABLE study_sessions 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_study_sessions_user_id ON study_sessions(user_id);

-- 3. LINK MISTAKES TO STUDENT ACCOUNTS
-- Associates each mistake log with the student who made it for personal revision
ALTER TABLE mistakes 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_mistakes_user_id ON mistakes(user_id);
