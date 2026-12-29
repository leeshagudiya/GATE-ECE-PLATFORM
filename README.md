# GATE ECE Learning Hub (Full-Stack Architecture)

> A beginner-friendly, full-stack educational web application designed to help students prepare for the GATE Electronics and Communication Engineering (ECE) examination.

---

## 1. System Architecture: How the Pieces Connect

The application uses a **three-tier client-server architecture**:

```
+-------------------------------------------------------------+
|                     1. CLIENT (Browser)                     |
|  - HTML5 (Structure)                                        |
|  - CSS3 (Navy/Cyan Engineering Theme)                       |
|  - Vanilla JavaScript (UI Events & Fetch API)               |
+-------------------------------------------------------------+
                              |
                              | HTTP / HTTPS (REST JSON)
                              v
+-------------------------------------------------------------+
|                 2. BACKEND API (Node.js + Express)          |
|  - Port 5000 (default)                                      |
|  - RESTful Endpoints (/api/health, /api/subjects, etc.)     |
|  - Business Logic & Answer Evaluation                       |
|  - Database Driver ('pg' Pool)                              |
+-------------------------------------------------------------+
                              |
                              | SQL Queries (SELECT, INSERT, UPDATE)
                              v
+-------------------------------------------------------------+
|                3. DATABASE (PostgreSQL)                     |
|  - Port 5432 (default)                                      |
|  - Relational Tables: Users, Subjects, Questions, Attempts, |
|    Flashcards, Mistakes, Mock Exams                         |
+-------------------------------------------------------------+
```

### Communication Flow:
1. **The User Clicks an Action**: A student selects a quiz or opens a subject.
2. **The Frontend Sends an HTTP Request**: The browser uses JavaScript `fetch('http://localhost:5000/api/subjects')`.
3. **The Express Backend Receives the Request**: It validates the incoming parameters and issues a SQL query to PostgreSQL via the connection pool.
4. **PostgreSQL Executes the Query**: It retrieves the relevant rows and returns them to Express.
5. **The Express Backend Formats the Response**: It sends a structured JSON response (e.g., `{ success: true, data: [...] }`) back to the browser.
6. **The Frontend Renders the Data**: Vanilla JavaScript updates the DOM dynamically without requiring full-page reloads.

---

## 2. Directory Structure

```
GATE ECE LEARNING PLATFORM/
├── .env.example                # Template for environment variables (copy to .env)
├── .gitignore                  # Prevents secrets, node_modules, and logs from being committed
├── README.md                   # Project documentation & setup instructions
├── backend/                    # Node.js + Express REST API
│   ├── package.json            # Node project configuration & dependencies
│   ├── .env.example            # Backend-specific environment template
│   ├── src/                    # Source code (to be built in upcoming phases)
│   │   ├── config/             # Database connection pool
│   │   ├── controllers/        # Request handling logic
│   │   ├── routes/             # API route definitions (/api/health, /api/quizzes, etc.)
│   │   └── db/                 # SQL schema & migration scripts
│   └── server.js               # Express application entry point (upcoming)
└── frontend/                   # Client-side user interface
    ├── index.html              # Main HTML markup
    ├── style.css               # Engineering design system & responsive styling
    ├── js/                     # Client-side UI & fetch logic
    └── data/                   # Initial reference datasets
```

---

## 3. Prerequisites & Software Setup (Windows)

To run this full-stack application, you need two core software packages installed on your Windows computer:

### 1. Node.js (JavaScript Runtime)
- **Status**: You already have **Node.js v20.18.0** installed.
- **Verification Command** (PowerShell or Command Prompt):
  ```powershell
  node -v
  npm -v
  ```

### 2. PostgreSQL (Relational Database)
- **Recommended Version**: PostgreSQL 16 or 17 (LTS).
- **Download**: Official Windows installer from [https://www.postgresql.org/download/windows/](https://www.postgresql.org/download/windows/) (provided by EnterpriseDB).
- **Installation Steps**:
  1. Download the installer `.exe` and run it.
  2. Select all default components (*PostgreSQL Server*, *pgAdmin 4*, *Command Line Tools*).
  3. Set a password for the default `postgres` superuser (remember this password for your `.env` file!).
  4. Keep the default port as `5432`.
  5. Select default locale (`[Default locale]`) and finish installation.
- **Verification Command**:
  ```powershell
  psql -U postgres -V
  ```

---

## 4. Environment Variables & Security Rules

> **CRITICAL SECURITY RULE:** Never put real passwords, database secrets, or API keys into files tracked by Git.

1. Locate `.env.example` in the project root.
2. Create a local copy named `.env`:
   ```powershell
   copy .env.example .env
   ```
3. Update `.env` with your local database credentials:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=gate_ece_db
   DB_USER=postgres
   DB_PASSWORD=your_actual_password_here
   ```
4. `.env` is already included in `.gitignore` so your secret credentials will never be exposed.

---

## 5. Backend & Database Setup & Verification

Follow these steps to set up, migrate, and test the backend and PostgreSQL database locally:

### Step 1: Open a Terminal & Navigate to `backend`
```powershell
cd "c:\Users\leesh\OneDrive\Desktop\GATE ECE LEARNING PLATFORM\backend"
```

### Step 2: Install Required Dependencies
Installs `express`, `cors`, `dotenv`, and the official PostgreSQL driver `pg`:
```powershell
npm install
```

### Step 3: Create the Local PostgreSQL Database
Ensure your PostgreSQL service is running, then create the `gate_ece_db` database:
```powershell
createdb -U postgres gate_ece_db
```
*(Or create it visually in pgAdmin 4 by right-clicking Databases > Create > Database...)*

### Step 4: Run Database Migrations
Creates the 5 core tables (`subjects`, `questions`, `flashcards`, `study_sessions`, `mistakes`) in your database:
```powershell
npm run db:migrate
```

### Step 5: Seed the Official GATE ECE Subjects & Sample Question Bank
Populates the `subjects` table with the ten official syllabus areas and seeds initial sample practice questions:
```powershell
npm run db:seed
```

### Step 6: Safe Local Database Reset
> ⚠️ **WARNING: DESTRUCTIVE ACTION (LOCAL DEVELOPMENT ONLY)**  
> Drops all application tables and re-executes all migrations and seeds from scratch.
```powershell
npm run db:reset
```

### Step 7: Run Automated Tests
Runs the test suite using Node.js's native test runner (tests server health, 404 handling, subjects endpoint, question bank filtering, answer masking, scoring, negative marking, and schema/seed integrity):
```powershell
npm test
```
**Expected Output:**
```text
✔ GET /api/health returns 200 OK with database status report
✔ GET /api/nonexistent returns 404 with structured error JSON
✔ GET /api/subjects returns 200 OK with the 10 GATE ECE subjects
✔ GET /api/questions returns 200 OK and filters questions by subject
✔ GET /api/questions strictly masks correct_answer and explanation
✔ POST /api/quiz/start rejects missing subjectId with 400 Bad Request
✔ POST /api/quiz/start initializes session and returns questions without answers
✔ POST /api/quiz/submit evaluates correct answers, negative marking, and reveals explanations
✔ POST /api/quiz/submit rejects invalid input with 400 Bad Request
✔ Schema migration SQL file contains all required MVP tables
✔ Seed data contains exactly the ten official GATE ECE subjects
✔ Database configuration parser properly prioritizes DATABASE_URL and defaults
ℹ tests 12
ℹ pass 12
ℹ fail 0
```

### Step 8: Start the Server & Verify
- **Production / Regular Start**:
  ```powershell
  npm start
  ```
- **Development Mode** (auto-reloads on file changes):
  ```powershell
  npm run dev
  ```
- **Open in Browser**:
  Navigate to `http://localhost:5000/api/health` to confirm the server and database are both connected:
  ```json
  {
    "status": "ok",
    "message": "GATE ECE Learning Hub API and database are fully operational",
    "timestamp": "2026-10-15T21:35:00.000Z",
    "uptimeSeconds": 14,
    "environment": "development",
    "database": {
      "status": "connected",
      "name": "gate_ece_db",
      "latencyMs": 3
    }
  }
  ```

---

## 6. Running the Frontend Application

The responsive student dashboard is located inside the `frontend/` directory and connects to the backend Express API:

### Option 1: Direct File Open
Double-click `frontend/index.html` or open it in your browser:
```
file:///C:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/frontend/index.html
```

### Option 2: Local Static Server (Recommended)
You can run a lightweight static file server in a separate terminal:
```powershell
python -m http.server 3000 --directory "c:\Users\leesh\OneDrive\Desktop\GATE ECE LEARNING PLATFORM\frontend"
```
Then open:
```
http://localhost:3000
```

### Live Status Indicators in the Frontend:
- **Green Pill ("System Operational")**: Backend is running on port 5000 and PostgreSQL database is connected. Shows live latency in milliseconds.
- **Amber Pill ("DB Offline")**: Backend is running on port 5000, but local PostgreSQL is pending startup or configuration. In this state, the frontend automatically falls back to authoritative syllabus data so you can study uninterrupted!
- **Red Pill ("API Offline")**: Backend server is offline. Click "Refresh Status" once you run `npm start` in the `backend/` folder.

---

## 7. Common Startup Errors & How to Diagnose Them

If you encounter an error when starting the backend or connecting from the frontend, follow this diagnosis guide:

### 1. `connect ECONNREFUSED 127.0.0.1:5432`
- **Cause**: The PostgreSQL database service is not running on your computer.
- **Diagnosis**: The API server will start in "degraded" mode and report `DB Offline` on the frontend.
- **Fix**:
  1. Press `Win + R`, type `services.msc`, and press Enter.
  2. Scroll down to find **postgresql-x64-16** (or your version number).
  3. Right-click it and select **Start**.
  4. Or in an Administrator PowerShell prompt, run:
     ```powershell
     net start postgresql-x64-16
     ```

### 2. `password authentication failed for user "postgres"`
- **Cause**: The password specified in `backend/.env` does not match your PostgreSQL installation password.
- **Diagnosis**: `npm run db:migrate` or `npm run db:seed` fails with authentication error.
- **Fix**:
  1. Open `backend/.env`.
  2. Ensure `DB_PASSWORD` or the password inside `DATABASE_URL` matches the password you entered during PostgreSQL installation:
     ```env
     DATABASE_URL=postgresql://postgres:your_actual_password@localhost:5432/gate_ece_db
     DB_PASSWORD=your_actual_password
     ```

### 3. `database "gate_ece_db" does not exist`
- **Cause**: The database hasn't been created in PostgreSQL yet.
- **Diagnosis**: Migration runner errors with `database "gate_ece_db" does not exist`.
- **Fix**:
  Run the PostgreSQL database creation command:
  ```powershell
  createdb -U postgres gate_ece_db
  ```
  *(Or open pgAdmin 4 > Right-click Databases > Create > Database... > name it `gate_ece_db`).*

### 4. `EADDRINUSE: address already in use :::5000`
- **Cause**: Another process (or a previous instance of `node`) is already using port 5000.
- **Diagnosis**: Express fails to start with error code `EADDRINUSE`.
- **Fix**:
  1. Find the PID using port 5000:
     ```powershell
     Get-NetTCPConnection -LocalPort 5000 | Select-Object OwningProcess
     ```
  2. Terminate that process or change the port in `backend/.env`:
     ```env
     PORT=5001
     ```

### 5. Frontend shows "API Offline" despite backend running
- **Cause**: The frontend is trying to reach a different port, or browser has blocked the request.
- **Diagnosis**: Browser developer console (`F12`) displays `Failed to fetch`.
- **Fix**:
  1. Verify the backend is listening on `http://localhost:5000/api/health` by opening it directly in your browser.
  2. If using a custom port (e.g. 5001), update `window.API_BASE_URL` in `frontend/app.js` or set it in the console:
     ```javascript
     window.API_BASE_URL = 'http://localhost:5001/api';
     App.checkHealth();
     ```

---

## 8. How to Use the Subject-Wise Quiz Zone

The platform features an authentic, interactive question bank and quiz engine with standard GATE marking rules.

### Features:
- **Official Subject Drills**: Filter and practice across all 10 GATE ECE subjects (Engineering Mathematics, Network Theory, Digital Circuits, Signals & Systems, Control Systems, etc.).
- **Authentic GATE Scoring**:
  - Correct Answer: `+marks` (e.g. +1.0 or +2.0)
  - Incorrect Answer: `- (marks / 3)` negative marking penalty (e.g. -0.33 or -0.66)
  - Skipped Question: `0` marks (no penalty)
- **Zero Answer Leakage**: The Question Bank API strictly strips `correct_answer` and `explanation` from quiz sessions so answers cannot be inspected before submission.
- **Instant Derivations**: Upon quiz submission, the complete step-by-step engineering derivations and solutions are revealed alongside your raw score, accuracy percentage, and incorrect answer analysis.

### How to Start a Quiz:
1. Open the frontend (`http://localhost:3000` or `frontend/index.html`).
2. Click **Quiz Zone** in the sidebar navigation or click **Start Practice Quiz** on the dashboard.
3. Select your desired subject, difficulty level, and number of questions.
4. Click **Start Quiz Drill**.
5. Select your choices (Option A, B, C, or D) using your mouse or keyboard. Use **Previous**, **Next**, or **Clear Selection** as needed.
6. Click **Submit Quiz** to receive your calculated scorecard and review all step-by-step derivations!

---

## 9. Development Roadmap

- [x] **Phase 1: Project Architecture & Environment Setup**
- [x] **Phase 2: Express Server & Health-Check Verification**
- [x] **Phase 3: PostgreSQL Database Support & Initial Schema**
  - Database connection pool ([backend/src/config/db.js](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/src/config/db.js))
  - 5 MVP tables schema ([001_initial_schema.sql](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/src/db/migrations/001_initial_schema.sql))
  - Migration runner ([backend/src/db/migrate.js](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/src/db/migrate.js))
  - 10 subjects seed ([backend/src/db/seed.js](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/src/db/seed.js))
  - Safe reset script ([backend/src/db/reset.js](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/src/db/reset.js))
- [x] **Phase 4: Responsive Frontend & Student Dashboard**
  - Responsive dashboard ([frontend/index.html](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/frontend/index.html))
  - Engineering design system with Navy/Cyan theme ([frontend/style.css](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/frontend/style.css))
  - Client logic with live health checking & 10 subjects browser ([frontend/app.js](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/frontend/app.js))
  - Transparent "Coming Soon" entry points with zero fake data
  - Accessible modal dialogs and keyboard navigation
- [x] **Phase 5: Question Bank & Quiz Zone API Integration** (Current Completed Phase)
  - Filtered Question Bank API (`GET /api/questions`) with answer masking
  - Quiz session initialization (`POST /api/quiz/start`)
  - Evaluation & scoring engine (`POST /api/quiz/submit`) with GATE negative marking
  - Seed dataset with sample engineering practice questions ([002_questions.js](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/src/db/seeds/002_questions.js))
  - Interactive student quiz runner, scorecard, and review derivations
  - 6 dedicated automated quiz tests passing in suite ([quiz.test.js](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/test/quiz.test.js))
- [x] **Phase 6: Student Authentication, Session Handling & User Data Isolation** (Current Completed Phase)
  - Secure student registration (`POST /api/auth/signup`) with bcrypt password hashing (10 salt rounds)
  - Rate-limited student login (`POST /api/auth/login`) with non-revealing error messages (max 5 failed attempts per 15 min)
  - Persistent, secure HTTP-only cookies (`gate_token`) with SameSite=Lax
  - Clean logout endpoint (`POST /api/auth/logout`)
  - Session verification endpoint (`GET /api/auth/me`)
  - Protected dashboard and student features: unauthenticated visitors are automatically redirected to `#login`
  - Topbar student account menu with student name, email, and sign-out action
  - Strict user data isolation: each student's quiz attempts and mistake logs are recorded under their `user_id`
  - Automated authentication & data isolation test suite passing 30/30 checks ([auth.test.js](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/test/auth.test.js))
  - Database schema migration for users and account foreign keys ([002_add_users_and_auth.sql](file:///c:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/backend/src/db/migrations/002_add_users_and_auth.sql))
- [ ] **Phase 7: Flashcard Studio & Mistake Notebook Active Recall Engine**
- [ ] **Phase 8: Full-Length 3-Hour CBT Mock Exam Simulator**
- [ ] **Phase 9: Final End-to-End Production Deployment**

---

## 10. Student Account & Authentication Guide

### Creating Your Account & Signing In Locally:
1. **Open the App**: Navigate to `http://localhost:4173/` in your browser.
2. **Automatic Redirect**: Because student features are protected, unauthenticated visitors are automatically routed to the **Student Portal** (`#login`).
3. **Register**:
   - Click the **Create Account** tab.
   - Enter your **Full Name** (e.g. `Aarav Sharma`), **Email Address** (e.g. `aarav@example.com`), **Password** (minimum 6 characters), and confirm your password.
   - Click **Create Student Account**.
4. **Sign In**:
   - The platform automatically logs you in and directs you to the personalized student dashboard.
   - You can also sign in anytime using the **Sign In** tab with your email and password.
5. **Account Menu**:
   - Click your student badge in the top-right corner of the topbar to view your profile details or click **Sign Out**.
6. **Data Isolation**:
   - Every quiz drill you take is saved strictly under your account (`user_id`). Other students cannot see your attempts or mistakes.

