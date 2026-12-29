# GATE ECE Backend API & Database Documentation

This document describes the backend architecture, database schema, student authentication, session management, quiz evaluation, and migration instructions.

---

## 1. Student Authentication & Session Management

All student authentication routes use **secure HTTP-only cookies** (`gate_token`) storing signed JSON Web Tokens (JWT). Passwords are never stored in plaintext and are hashed using **bcrypt** with 10 salt rounds.

### Security Highlights
- **HTTP-Only Cookies**: Prevents client-side script access (`document.cookie`), mitigating Cross-Site Scripting (XSS) session theft.
- **SameSite Protection**: Set to `Lax` to balance CSRF defense with seamless top-level browser navigation.
- **Development vs. Production**: In local development (`http://localhost`), `secure: false` is used so browsers accept the cookie over HTTP. In production (`NODE_ENV=production`), `secure: true` enforces HTTPS delivery.
- **Login Rate Limiting**: Enforces a strict lockout after 5 consecutive failed attempts per 15 minutes (HTTP `429 Too Many Requests`).
- **Non-Revealing Errors**: Invalid emails and incorrect passwords return an identical generic error message (`Invalid email or password.`) to prevent account enumeration.

---

### `POST /api/auth/signup`
Creates a new student account, hashes the password, issues a JWT session token, and sets the secure HTTP-only cookie.

- **URL**: `/api/auth/signup`
- **Method**: `POST`
- **Request Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Aarav Sharma",
    "email": "aarav.sharma@example.com",
    "password": "SecurePassword2026",
    "confirmPassword": "SecurePassword2026"
  }
  ```
- **Validation Rules**:
  - `name`: String, minimum 2 characters.
  - `email`: Normalized to lowercase, trimmed, validated against standard email format.
  - `password`: String, minimum 6 characters.
  - `confirmPassword`: Must match `password` exactly.
- **Success Response**:
  - **Code**: `201 Created`
  - **Headers**: `Set-Cookie: gate_token=...; HttpOnly; Path=/; SameSite=Lax`
  - **Body**:
    ```json
    {
      "status": "ok",
      "message": "Student account created successfully",
      "user": {
        "id": "e4b3c2a1-0000-0000-0000-000000000001",
        "name": "Aarav Sharma",
        "email": "aarav.sharma@example.com"
      }
    }
    ```
- **Error Responses**:
  - `400 Bad Request`: Missing field, short password, or confirmation mismatch (`ValidationError`).
  - `409 Conflict`: An account with this email address already exists (`Conflict`).

---

### `POST /api/auth/login`
Authenticates a student using email and password. Rate-limited to max 5 failed attempts per 15 minutes.

- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "email": "aarav.sharma@example.com",
    "password": "SecurePassword2026"
  }
  ```
- **Success Response**:
  - **Code**: `200 OK`
  - **Headers**: `Set-Cookie: gate_token=...; HttpOnly; Path=/; SameSite=Lax`
  - **Body**:
    ```json
    {
      "status": "ok",
      "message": "Signed in successfully",
      "user": {
        "id": "e4b3c2a1-0000-0000-0000-000000000001",
        "name": "Aarav Sharma",
        "email": "aarav.sharma@example.com"
      }
    }
    ```
- **Error Responses**:
  - `400 Bad Request`: Email or password omitted.
  - `401 Unauthorized`: `{"error": "InvalidCredentials", "message": "Invalid email or password."}`
  - `429 Too Many Requests`: `{"error": "TooManyRequests", "message": "Too many failed login attempts. Please try again in 15 minutes."}`

---

### `POST /api/auth/logout`
Clears the session cookie by setting `Max-Age=0` and expired timestamp.

- **URL**: `/api/auth/logout`
- **Method**: `POST`
- **Success Response**:
  - **Code**: `200 OK`
  - **Headers**: `Set-Cookie: gate_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
  - **Body**:
    ```json
    {
      "status": "ok",
      "message": "Logged out successfully"
    }
    ```

---

### `GET /api/auth/me`
Retrieves current authenticated student profile. Requires active session cookie.

- **URL**: `/api/auth/me`
- **Method**: `GET`
- **Success Response**:
  - **Code**: `200 OK`
  - **Body**:
    ```json
    {
      "status": "ok",
      "user": {
        "id": "e4b3c2a1-0000-0000-0000-000000000001",
        "name": "Aarav Sharma",
        "email": "aarav.sharma@example.com"
      }
    }
    ```
- **Error Response**:
  - `401 Unauthorized`: If cookie is missing, tampered with, or expired.

---

## 2. Student Data Isolation Endpoints

These endpoints enforce strict record ownership (`WHERE user_id = $1`). Students cannot inspect or modify records belonging to other users.

### `GET /api/user/history`
Returns past quiz attempts completed by the authenticated student.

- **URL**: `/api/user/history`
- **Method**: `GET`
- **Security**: Requires authenticated student session.
- **Success Response**:
  - **Code**: `200 OK`
  - **Body Example**:
    ```json
    {
      "status": "ok",
      "source": "database",
      "count": 1,
      "data": [
        {
          "id": "7f8b9c0d-1111-2222-3333-444455556666",
          "activity_type": "quiz",
          "subject_id": "eng_math",
          "total_questions": 5,
          "score": "4.67",
          "accuracy": "80.00",
          "duration_seconds": 120,
          "created_at": "2026-10-15T22:00:00.000Z"
        }
      ]
    }
    ```

### `GET /api/user/mistakes`
Returns logged incorrect questions for revision. Strictly isolated per student.

- **URL**: `/api/user/mistakes`
- **Method**: `GET`
- **Security**: Requires authenticated student session.

---

## 3. Curriculum & Quiz Drills Endpoints

### `GET /api/health`
Checks whether Express server is running and tests live PostgreSQL database connectivity.

- **URL**: `/api/health`
- **Method**: `GET`
- **Code**: `200 OK` (returns `status: "ok"` when connected, `status: "degraded"` when offline)

### `GET /api/subjects`
Retrieves the 10 official GATE ECE syllabus subjects.

- **URL**: `/api/subjects`
- **Method**: `GET`
- **Code**: `200 OK`

### `GET /api/questions`
Retrieves questions filtered by subject, topic, and difficulty.
> **Security Note:** `correct_answer` and `explanation` are strictly stripped from response to prevent client inspection before submission.

### `POST /api/quiz/start`
Initializes a quiz drill for a subject and returns questions with options masked.

### `POST /api/quiz/submit`
Evaluates student answers, calculates negative marking (`-1/3` per incorrect MCQ), reveals step-by-step derivations, and associates the attempt with the student's `user_id` when authenticated.

---

## 4. PostgreSQL Database Migrations

### Migration Files
1. `backend/src/db/migrations/001_initial_schema.sql`: Initial MVP schema (`subjects`, `questions`, `flashcards`, `study_sessions`, `mistakes`).
2. `backend/src/db/migrations/002_add_users_and_auth.sql`: Adds `users` table, unique email index, and `user_id` foreign keys on `study_sessions` and `mistakes`.

### Running Migrations:
```powershell
npm run db:migrate
```

### Seeding Curriculum & Questions:
```powershell
npm run db:seed
```

---

## 5. Automated Tests

Run the complete test suite:
```powershell
npm test
```

Covers:
- Health check and 404 handler
- Subject listing and question bank filters
- Answer masking and scoring derivations
- Student registration validation (name, email format, password length, confirmation match)
- Duplicate email prevention
- Login rate limiting (429 lockout after 5 failed attempts)
- Generic safe error messages on invalid credentials
- Session persistence with secure HTTP-only cookies
- User data isolation (records belonging to Student A are never visible to Student B)

---

## 6. Future Security Roadmap (Planned Extensions)

The following enterprise security features are designed as future upgrades:
1. **Email Verification**: Sending verification tokens via transactional email (SendGrid / SMTP) before enabling full account privileges.
2. **Password Reset Flow**: Cryptographically secure, single-use, time-limited reset tokens delivered via email.
3. **Multi-Factor Authentication (MFA)**: Time-based One-Time Password (TOTP) using authenticator apps like Google Authenticator or 1Password.
4. **Social OAuth 2.0**: Optional login with Google / GitHub using passport.js or OpenID Connect.
