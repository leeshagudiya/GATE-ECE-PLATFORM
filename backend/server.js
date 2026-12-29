/**
 * GATE ECE Learning Hub - Backend Server
 * Express REST API with PostgreSQL connectivity, secure student authentication,
 * session cookies, rate-limited login, and user data isolation.
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

const { checkConnection, query } = require('./src/config/db');
const { SUBJECTS_SEED } = require('./src/db/seeds/001_subjects');
const { QUESTIONS_SEED } = require('./src/db/seeds/002_questions');

// 1. Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Security Secrets & Session Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'gate_ece_session_secret_key_development_2026';
const COOKIE_NAME = 'gate_token';
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days session lifetime

/**
 * Helper returning cookie options compatible with local development and production.
 * In development (HTTP localhost), secure must be false so the browser accepts the cookie.
 * In production (HTTPS), secure is true.
 * httpOnly: true prevents client JavaScript from accessing session tokens (XSS protection).
 * sameSite: 'lax' balances CSRF defense with seamless navigation.
 */
function getCookieOptions() {
  return {
    httpOnly: true,
    secure: NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE_MS,
    path: '/'
  };
}

// 2. Global Middleware
// Enables CORS with credentials (cookies) support for local development and production frontends
const allowedOrigins = process.env.CLIENT_URL
  ? [process.env.CLIENT_URL]
  : ['http://localhost:4173', 'http://127.0.0.1:4173', 'http://localhost:3000', 'http://localhost:5000', 'http://127.0.0.1:5000'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. mobile apps, curl, server-side tests)
    if (!origin) return callback(null, true);
    // Allow recognized local development origins or configured CLIENT_URL
    if (
      allowedOrigins.includes(origin) ||
      origin.startsWith('http://localhost:') ||
      origin.startsWith('http://127.0.0.1:')
    ) {
      return callback(null, true);
    }
    // Fallback for dev environment flexibility
    return callback(null, true);
  },
  credentials: true, // REQUIRED for HTTP-only cookies to be stored and sent across origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept']
}));

// Parses incoming JSON request bodies (available under req.body)
app.use(express.json());

// Parses incoming HTTP-only cookies (available under req.cookies)
app.use(cookieParser());

// ----------------------------------------------------------------------------
// Rate Limiter for Login Protection
// ----------------------------------------------------------------------------
// Protects against brute-force credential stuffing attacks
const loginAttempts = new Map(); // key (ip_email) -> { count, firstAttemptAt, lockedUntil }
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15-minute sliding window
const MAX_FAILED_ATTEMPTS = 5; // Lockout threshold

function checkLoginRateLimit(key) {
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (!record) return { allowed: true };

  // If currently locked out
  if (record.lockedUntil && now < record.lockedUntil) {
    const minutesLeft = Math.ceil((record.lockedUntil - now) / 60000);
    return {
      allowed: false,
      message: `Too many failed login attempts. Please try again in ${minutesLeft} minute${minutesLeft > 1 ? 's' : ''}.`
    };
  }

  // If window expired, reset
  if (now - record.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.delete(key);
    return { allowed: true };
  }

  return { allowed: true };
}

function recordFailedLogin(key) {
  const now = Date.now();
  const record = loginAttempts.get(key) || { count: 0, firstAttemptAt: now };

  if (now - record.firstAttemptAt > RATE_LIMIT_WINDOW_MS) {
    record.count = 1;
    record.firstAttemptAt = now;
    delete record.lockedUntil;
  } else {
    record.count += 1;
  }

  if (record.count >= MAX_FAILED_ATTEMPTS) {
    record.lockedUntil = now + RATE_LIMIT_WINDOW_MS;
  }

  loginAttempts.set(key, record);
}

function clearLoginAttempts(key) {
  loginAttempts.delete(key);
}

// ----------------------------------------------------------------------------
// In-Memory Fallback Storage (Resilient offline / degraded database mode)
// ----------------------------------------------------------------------------
const inMemoryUsers = new Map(); // email.toLowerCase() -> { id, name, email, password_hash, created_at }
const inMemorySessions = []; // { id, user_id, activity_type, subject_id, total_questions, score, accuracy, duration_seconds, created_at }
const inMemoryMistakes = []; // { id, user_id, question_id, subject_id, user_answer, created_at }

// ----------------------------------------------------------------------------
// Authentication Middleware
// ----------------------------------------------------------------------------
function extractToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  return null;
}

/**
 * Strict authentication middleware.
 * Verifies JWT token from HTTP-only cookie or Bearer header.
 * Rejects unauthenticated requests with HTTP 401.
 */
function authenticateUser(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication required. Please log in to access this resource.'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, name, email, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Your session has expired or is invalid. Please sign in again.'
    });
  }
}

/**
 * Optional authentication middleware.
 * Attaches req.user if a valid token is present; otherwise allows request to proceed.
 */
function optionalAuthenticateUser(req, res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      // Ignore invalid token for optional endpoints
    }
  }
  next();
}

// Helper to mask correct answers and explanations before submission
function maskQuestion(q) {
  const options = typeof q.options === 'string' ? JSON.parse(q.options) : q.options;
  return {
    id: q.id,
    subject_id: q.subject_id || q.subjectId,
    topic: q.topic,
    question_text: q.question_text || q.questionText,
    question_type: q.question_type || q.questionType,
    marks: Number(q.marks) || 1.0,
    difficulty: q.difficulty,
    options: options,
    source: q.source
  };
}

// ============================================================================
// 3. Health-Check Endpoint with Database Connectivity Verification
// ============================================================================
app.get('/api/health', async (req, res) => {
  const dbHealth = await checkConnection();

  const isHealthy = dbHealth.connected;
  const statusCode = 200; // Return 200 with 'degraded' status if DB is pending setup

  res.status(statusCode).json({
    status: isHealthy ? 'ok' : 'degraded',
    message: isHealthy 
      ? 'GATE ECE Learning Hub API and database are fully operational'
      : 'API server is running, but database connection is unavailable',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: NODE_ENV,
    database: {
      status: dbHealth.connected ? 'connected' : 'disconnected',
      ...(dbHealth.connected ? {
        name: dbHealth.database,
        latencyMs: dbHealth.latencyMs,
        serverTime: dbHealth.serverTime
      } : {
        error: dbHealth.error
      })
    }
  });
});

// ============================================================================
// 4. Authentication Endpoints (Signup, Login, Logout, Me)
// ============================================================================

/**
 * POST /api/auth/signup
 * Registers a new student account with validated name, email, password, and confirmation.
 * Never stores plaintext passwords; hashes using bcrypt with 10 salt rounds.
 */
app.post('/api/auth/signup', async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};

    // 1. Validate full name
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Please enter your full name (minimum 2 characters).'
      });
    }

    // 2. Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || typeof email !== 'string' || !emailRegex.test(email.trim())) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Please enter a valid email address (e.g., student@example.com).'
      });
    }

    // 3. Validate password strength
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Password must be at least 6 characters long.'
      });
    }

    // 4. Validate password confirmation
    if (password !== confirmPassword) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Passwords do not match. Please verify your password confirmation.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    // 5. Check if email is already taken
    const dbHealth = await checkConnection();
    if (dbHealth.connected) {
      const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [normalizedEmail]);
      if (existing.rows && existing.rows.length > 0) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'An account with this email address already exists. Please sign in instead.'
        });
      }
    } else {
      if (inMemoryUsers.has(normalizedEmail)) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'An account with this email address already exists. Please sign in instead.'
        });
      }
    }

    // 6. Secure password hashing with bcrypt (10 rounds)
    const passwordHash = await bcrypt.hash(password, 10);

    // 7. Persist user account
    let createdUser;
    if (dbHealth.connected) {
      const result = await query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, created_at`,
        [cleanName, normalizedEmail, passwordHash]
      );
      createdUser = result.rows[0];
    } else {
      createdUser = {
        id: crypto.randomUUID(),
        name: cleanName,
        email: normalizedEmail,
        password_hash: passwordHash,
        created_at: new Date().toISOString()
      };
      inMemoryUsers.set(normalizedEmail, createdUser);
    }

    // 8. Sign persistent JWT session token
    const token = jwt.sign(
      { id: createdUser.id, name: createdUser.name, email: createdUser.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 9. Set secure HTTP-only cookie
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    // 10. Respond without exposing sensitive hashes
    return res.status(201).json({
      status: 'ok',
      message: 'Student account created successfully',
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/login
 * Authenticates a student using email and password.
 * Rate-limited to max 5 failed attempts per 15 minutes.
 * Uses safe, non-revealing error messages to protect student privacy.
 */
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const ip = req.ip || req.connection?.remoteAddress || '127.0.0.1';
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const rateLimitKey = `${ip}_${normalizedEmail}`;

    // 1. Rate-limit check
    const rateCheck = checkLoginRateLimit(rateLimitKey);
    if (!rateCheck.allowed) {
      return res.status(429).json({
        error: 'TooManyRequests',
        message: rateCheck.message
      });
    }

    // 2. Input presence check
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'Please provide both email and password.'
      });
    }

    // 3. Lookup user
    const dbHealth = await checkConnection();
    let user = null;

    if (dbHealth.connected) {
      const result = await query(
        'SELECT id, name, email, password_hash FROM users WHERE LOWER(email) = LOWER($1)',
        [normalizedEmail]
      );
      if (result.rows && result.rows.length > 0) {
        user = result.rows[0];
      }
    } else {
      user = inMemoryUsers.get(normalizedEmail) || null;
    }

    // 4. Safe non-revealing credential check (user existence)
    if (!user) {
      recordFailedLogin(rateLimitKey);
      return res.status(401).json({
        error: 'InvalidCredentials',
        message: 'Invalid email or password.'
      });
    }

    // 5. Compare password hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      recordFailedLogin(rateLimitKey);
      return res.status(401).json({
        error: 'InvalidCredentials',
        message: 'Invalid email or password.'
      });
    }

    // 6. Successful login: clear failed attempts
    clearLoginAttempts(rateLimitKey);

    // 7. Sign persistent JWT session token
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // 8. Set secure HTTP-only cookie
    res.cookie(COOKIE_NAME, token, getCookieOptions());

    return res.status(200).json({
      status: 'ok',
      message: 'Signed in successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/logout
 * Clears the secure HTTP-only session cookie.
 */
app.post('/api/auth/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
  });
  return res.status(200).json({
    status: 'ok',
    message: 'Logged out successfully'
  });
});

/**
 * GET /api/auth/me
 * Retrieves current signed-in student profile from verified session token.
 */
app.get('/api/auth/me', authenticateUser, (req, res) => {
  return res.status(200).json({
    status: 'ok',
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email
    }
  });
});

// ============================================================================
// 5. Subjects Endpoint
// Retrieves official GATE ECE curriculum subjects from PostgreSQL,
// with safe fallback to authoritative seed dataset if DB is pending setup.
// ============================================================================
app.get('/api/subjects', async (req, res, next) => {
  try {
    const dbHealth = await checkConnection();
    if (dbHealth.connected) {
      const result = await query(
        'SELECT id, name, code, weightage, avg_questions, description, icon, color FROM subjects ORDER BY id ASC'
      );
      if (result.rows && result.rows.length > 0) {
        return res.status(200).json({
          status: 'ok',
          source: 'database',
          count: result.rows.length,
          data: result.rows
        });
      }
    }

    // Resilient fallback: return the 10 official GATE ECE subjects if database is offline or not yet seeded
    return res.status(200).json({
      status: 'ok',
      source: 'seed_fallback',
      count: SUBJECTS_SEED.length,
      data: SUBJECTS_SEED
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 6. Question Bank Endpoint
// Returns questions filtered by subject and optional topic and difficulty.
// SECURITY: Strictly masks correct_answer and explanation to prevent answer leakage.
// ============================================================================
app.get('/api/questions', async (req, res, next) => {
  try {
    const { subject, topic, difficulty, limit } = req.query;
    const limitNum = Math.min(Math.max(parseInt(limit || '20', 10), 1), 50);

    const dbHealth = await checkConnection();
    if (dbHealth.connected) {
      const conditions = [];
      const params = [];

      if (subject) {
        params.push(subject.trim());
        conditions.push(`LOWER(subject_id) = LOWER($${params.length})`);
      }
      if (topic) {
        params.push(topic.trim());
        conditions.push(`LOWER(topic) = LOWER($${params.length})`);
      }
      if (difficulty) {
        params.push(difficulty.trim());
        conditions.push(`LOWER(difficulty) = LOWER($${params.length})`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      params.push(limitNum);

      const sql = `
        SELECT id, subject_id, topic, question_text, question_type, marks, difficulty, options, source
        FROM questions
        ${whereClause}
        ORDER BY id ASC
        LIMIT $${params.length}
      `;

      const result = await query(sql, params);
      if (result.rows && result.rows.length > 0) {
        const masked = result.rows.map(r => ({
          ...r,
          marks: Number(r.marks),
          options: typeof r.options === 'string' ? JSON.parse(r.options) : r.options
        }));
        return res.status(200).json({
          status: 'ok',
          source: 'database',
          count: masked.length,
          data: masked
        });
      }
    }

    // Graceful fallback to seed questions if database is offline or not yet seeded
    let filtered = [...QUESTIONS_SEED];
    if (subject) {
      filtered = filtered.filter(q => q.subject_id.toLowerCase() === subject.trim().toLowerCase());
    }
    if (topic) {
      filtered = filtered.filter(q => q.topic.toLowerCase() === topic.trim().toLowerCase());
    }
    if (difficulty) {
      filtered = filtered.filter(q => q.difficulty.toLowerCase() === difficulty.trim().toLowerCase());
    }
    const masked = filtered.slice(0, limitNum).map(maskQuestion);

    return res.status(200).json({
      status: 'ok',
      source: 'seed_fallback',
      count: masked.length,
      data: masked
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 7. Quiz Session Start Endpoint
// Initializes a quiz for a subject and returns questions without answers.
// ============================================================================
app.post('/api/quiz/start', async (req, res, next) => {
  try {
    const { subjectId, count = 5, difficulty } = req.body || {};

    if (!subjectId || typeof subjectId !== 'string' || subjectId.trim() === '') {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'A valid subjectId is required to start a quiz.'
      });
    }

    const questionCount = Math.min(Math.max(parseInt(count, 10) || 5, 1), 20);

    const dbHealth = await checkConnection();
    let questions = [];
    let dataSource = 'seed_fallback';

    if (dbHealth.connected) {
      const params = [subjectId.trim()];
      let difficultyFilter = '';
      if (difficulty) {
        params.push(difficulty.trim());
        difficultyFilter = `AND LOWER(difficulty) = LOWER($${params.length})`;
      }
      params.push(questionCount);

      const sql = `
        SELECT id, subject_id, topic, question_text, question_type, marks, difficulty, options, source
        FROM questions
        WHERE LOWER(subject_id) = LOWER($1) ${difficultyFilter}
        ORDER BY id ASC
        LIMIT $${params.length}
      `;

      const result = await query(sql, params);
      if (result.rows && result.rows.length > 0) {
        questions = result.rows.map(r => ({
          ...r,
          marks: Number(r.marks),
          options: typeof r.options === 'string' ? JSON.parse(r.options) : r.options
        }));
        dataSource = 'database';
      }
    }

    if (questions.length === 0) {
      // Fallback to seed data
      let filtered = QUESTIONS_SEED.filter(q => q.subject_id.toLowerCase() === subjectId.trim().toLowerCase());
      if (difficulty) {
        filtered = filtered.filter(q => q.difficulty.toLowerCase() === difficulty.trim().toLowerCase());
      }
      questions = filtered.slice(0, questionCount).map(maskQuestion);
    }

    if (questions.length === 0) {
      return res.status(404).json({
        error: 'NotFound',
        message: `No questions found for subject "${subjectId}".`
      });
    }

    const sessionId = `quiz_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    return res.status(200).json({
      status: 'ok',
      source: dataSource,
      sessionId,
      subjectId,
      totalQuestions: questions.length,
      questions
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 8. Quiz Submission & Evaluation Endpoint
// Evaluates answers with standard GATE negative marking, associates user_id
// when authenticated, and logs session & mistakes under the student's account.
// ============================================================================
app.post('/api/quiz/submit', optionalAuthenticateUser, async (req, res, next) => {
  try {
    const { subjectId, answers, durationSeconds = 0 } = req.body || {};
    const userId = req.user ? req.user.id : null;

    if (!subjectId || typeof subjectId !== 'string') {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'A valid subjectId is required to submit a quiz.'
      });
    }

    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'The answers parameter must be a key-value object of { questionId: answer }.'
      });
    }

    const submittedQuestionIds = Object.keys(answers);
    if (submittedQuestionIds.length === 0) {
      return res.status(400).json({
        error: 'ValidationError',
        message: 'At least one question must be submitted in the answers object.'
      });
    }

    const dbHealth = await checkConnection();
    let questionsMap = new Map();

    if (dbHealth.connected) {
      const result = await query(
        `SELECT id, subject_id, topic, question_text, question_type, marks, difficulty, options, correct_answer, explanation, source
         FROM questions
         WHERE id = ANY($1)`,
        [submittedQuestionIds]
      );
      if (result.rows && result.rows.length > 0) {
        result.rows.forEach(q => {
          questionsMap.set(q.id, {
            ...q,
            marks: Number(q.marks),
            options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options
          });
        });
      }
    }

    // Complement from seed data if any missing
    for (const qId of submittedQuestionIds) {
      if (!questionsMap.has(qId)) {
        const seedQ = QUESTIONS_SEED.find(q => q.id === qId);
        if (seedQ) {
          questionsMap.set(qId, {
            ...seedQ,
            marks: Number(seedQ.marks),
            options: typeof seedQ.options === 'string' ? JSON.parse(seedQ.options) : seedQ.options
          });
        }
      }
    }

    let rawScore = 0;
    let totalMarks = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let skippedCount = 0;
    const review = [];
    const mistakesToRecord = [];

    for (const qId of submittedQuestionIds) {
      const question = questionsMap.get(qId);
      if (!question) continue;

      const marks = question.marks || 1.0;
      totalMarks += marks;

      const userAnswer = answers[qId] !== undefined && answers[qId] !== null && String(answers[qId]).trim() !== ''
        ? String(answers[qId]).trim()
        : null;

      const correctAnswer = String(question.correct_answer).trim();
      let isCorrect = false;
      let marksAwarded = 0;

      if (userAnswer === null) {
        skippedCount++;
        marksAwarded = 0;
      } else if (userAnswer.toUpperCase() === correctAnswer.toUpperCase()) {
        isCorrect = true;
        correctCount++;
        marksAwarded = marks;
        rawScore += marks;
      } else {
        wrongCount++;
        // Standard GATE MCQ negative marking rule: - (marks / 3)
        const negativePenalty = Number((marks / 3).toFixed(2));
        marksAwarded = -negativePenalty;
        rawScore -= negativePenalty;

        mistakesToRecord.push({
          questionId: question.id,
          subjectId: question.subject_id,
          userAnswer: userAnswer
        });
      }

      review.push({
        id: question.id,
        topic: question.topic,
        question_text: question.question_text,
        question_type: question.question_type,
        marks,
        marks_awarded: marksAwarded,
        options: question.options,
        user_answer: userAnswer,
        correct_answer: correctAnswer,
        is_correct: isCorrect,
        explanation: question.explanation,
        source: question.source
      });
    }

    const totalEvaluated = review.length;
    const finalScore = Number(rawScore.toFixed(2));
    const accuracy = (correctCount + wrongCount) > 0
      ? Number(((correctCount / (correctCount + wrongCount)) * 100).toFixed(1))
      : 0;

    // Persist session and mistakes under student's account
    if (dbHealth.connected) {
      try {
        await query(
          `INSERT INTO study_sessions (activity_type, subject_id, total_questions, score, accuracy, duration_seconds, user_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          ['quiz', subjectId, totalEvaluated, Math.max(finalScore, 0), accuracy, parseInt(durationSeconds, 10) || 0, userId]
        );

        for (const mistake of mistakesToRecord) {
          await query(
            `INSERT INTO mistakes (question_id, subject_id, user_answer, user_id)
             VALUES ($1, $2, $3, $4)`,
            [mistake.questionId, mistake.subjectId, mistake.userAnswer, userId]
          );
        }
      } catch (dbErr) {
        console.warn('[Quiz Persistence] Note: Could not record session to database:', dbErr.message);
      }
    } else {
      // In-memory fallback
      inMemorySessions.push({
        id: crypto.randomUUID(),
        user_id: userId,
        activity_type: 'quiz',
        subject_id: subjectId,
        total_questions: totalEvaluated,
        score: Math.max(finalScore, 0),
        accuracy,
        duration_seconds: parseInt(durationSeconds, 10) || 0,
        created_at: new Date().toISOString()
      });

      for (const mistake of mistakesToRecord) {
        inMemoryMistakes.push({
          id: crypto.randomUUID(),
          user_id: userId,
          question_id: mistake.questionId,
          subject_id: mistake.subjectId,
          user_answer: mistake.userAnswer,
          resolved: false,
          created_at: new Date().toISOString()
        });
      }
    }

    return res.status(200).json({
      status: 'ok',
      results: {
        score: finalScore,
        totalMarks: Number(totalMarks.toFixed(2)),
        accuracy,
        totalQuestions: totalEvaluated,
        correctCount,
        wrongCount,
        skippedCount,
        durationSeconds: parseInt(durationSeconds, 10) || 0,
        review
      }
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 9. Student History & Mistakes Endpoints (Strict Data Isolation)
// Users can only view records belonging to their own user_id.
// ============================================================================

/**
 * GET /api/user/history
 * Returns quiz sessions completed by the authenticated student.
 */
app.get('/api/user/history', authenticateUser, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const dbHealth = await checkConnection();

    if (dbHealth.connected) {
      const result = await query(
        `SELECT id, activity_type, subject_id, total_questions, score, accuracy, duration_seconds, created_at
         FROM study_sessions
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT 50`,
        [userId]
      );
      return res.status(200).json({
        status: 'ok',
        source: 'database',
        count: result.rows.length,
        data: result.rows
      });
    }

    const userSessions = inMemorySessions
      .filter(s => s.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return res.status(200).json({
      status: 'ok',
      source: 'memory_fallback',
      count: userSessions.length,
      data: userSessions
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/user/mistakes
 * Returns mistake notebook logs recorded for the authenticated student.
 */
app.get('/api/user/mistakes', authenticateUser, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const dbHealth = await checkConnection();

    if (dbHealth.connected) {
      const result = await query(
        `SELECT m.id, m.question_id, m.subject_id, m.user_answer, m.notes, m.resolved, m.created_at,
                q.question_text, q.correct_answer, q.explanation
         FROM mistakes m
         LEFT JOIN questions q ON m.question_id = q.id
         WHERE m.user_id = $1
         ORDER BY m.created_at DESC
         LIMIT 50`,
        [userId]
      );
      return res.status(200).json({
        status: 'ok',
        source: 'database',
        count: result.rows.length,
        data: result.rows
      });
    }

    const userMistakes = inMemoryMistakes
      .filter(m => m.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return res.status(200).json({
      status: 'ok',
      source: 'memory_fallback',
      count: userMistakes.length,
      data: userMistakes
    });
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// 10. 404 Handler for Unknown Routes
// Intercepts any request that did not match an existing endpoint
// ============================================================================
app.use((req, res, next) => {
  res.status(404).json({
    error: 'NotFound',
    message: `Cannot ${req.method} ${req.originalUrl}. The requested endpoint does not exist.`
  });
});

// ============================================================================
// 11. Centralized Error Handler
// Catches any errors passed via next(err) or thrown in route handlers
// ============================================================================
app.use((err, req, res, next) => {
  console.error(`[Error] ${err.stack || err.message}`);

  const statusCode = err.statusCode || err.status || 500;
  res.status(statusCode).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'An unexpected error occurred on the server.'
  });
});

// ============================================================================
// 12. Start Server (only when run directly, not when required by automated tests)
// ============================================================================
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[GATE ECE API] Server running in ${NODE_ENV} mode on port ${PORT}`);
    console.log(`[GATE ECE API] Health check available at: http://localhost:${PORT}/api/health`);
  });
}

module.exports = app;
