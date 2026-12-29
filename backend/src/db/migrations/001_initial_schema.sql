-- =============================================================================
-- Migration 001: Initial Schema for GATE ECE Learning Hub MVP
-- Tables: subjects, questions, flashcards, study_sessions, mistakes
-- =============================================================================

-- Enable UUID extension if available (PostgreSQL 13+ includes gen_random_uuid natively)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. SUBJECTS TABLE
CREATE TABLE IF NOT EXISTS subjects (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  weightage VARCHAR(50) NOT NULL,
  avg_questions INTEGER DEFAULT 5,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. QUESTIONS TABLE
CREATE TABLE IF NOT EXISTS questions (
  id VARCHAR(50) PRIMARY KEY,
  subject_id VARCHAR(50) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  topic VARCHAR(100),
  question_text TEXT NOT NULL,
  question_type VARCHAR(20) NOT NULL CHECK (question_type IN ('MCQ', 'NAT', 'MSQ')),
  marks NUMERIC(3,1) DEFAULT 1.0,
  difficulty VARCHAR(30) DEFAULT 'GATE Standard',
  options JSONB,
  correct_answer TEXT NOT NULL,
  tolerance NUMERIC(8,4),
  explanation TEXT,
  source VARCHAR(100) DEFAULT 'Original Standard Drill',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for efficient quiz filtering
CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject_id);
CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(question_type);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);

-- 3. FLASHCARDS TABLE
CREATE TABLE IF NOT EXISTS flashcards (
  id VARCHAR(50) PRIMARY KEY,
  subject_id VARCHAR(50) NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  topic VARCHAR(100),
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_flashcards_subject ON flashcards(subject_id);

-- 4. STUDY SESSIONS TABLE (User-independent activity records for MVP)
CREATE TABLE IF NOT EXISTS study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  activity_type VARCHAR(50) NOT NULL, -- 'quiz', 'mock_exam', 'flashcards', 'formula_challenge'
  subject_id VARCHAR(50) REFERENCES subjects(id) ON DELETE SET NULL,
  total_questions INTEGER DEFAULT 0,
  score NUMERIC(5,2),
  accuracy NUMERIC(5,2),
  duration_seconds INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_sessions_activity ON study_sessions(activity_type);
CREATE INDEX IF NOT EXISTS idx_study_sessions_created ON study_sessions(created_at);

-- 5. MISTAKES TABLE (Error log and concept notebook)
CREATE TABLE IF NOT EXISTS mistakes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id VARCHAR(50) REFERENCES questions(id) ON DELETE SET NULL,
  subject_id VARCHAR(50) REFERENCES subjects(id) ON DELETE SET NULL,
  user_answer TEXT,
  notes TEXT,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mistakes_resolved ON mistakes(resolved);
CREATE INDEX IF NOT EXISTS idx_mistakes_subject ON mistakes(subject_id);
