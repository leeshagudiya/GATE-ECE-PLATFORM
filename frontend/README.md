# GATE ECE Learning Hub - Frontend Application

This directory contains the responsive client-side interface built with **HTML5, Vanilla CSS3, and Vanilla JavaScript**.

---

## 1. Features Implemented in this Phase

- **Responsive Student Dashboard**: Clean navy/cyan engineering aesthetic tailored for GATE aspirants.
- **Live System Health Monitor**: Connects to the Express REST API (`GET /api/health`) and displays live uptime and PostgreSQL database connectivity status (online, degraded, or offline).
- **The 10 GATE ECE Subjects**: Displays the ten official curriculum areas (Engineering Math, Aptitude, Networks, EDC, Analog, Digital, Signals, Controls, Communications, EMFT) with real-time keyword filtering and an interactive syllabus inspector modal.
- **Planned Feature Entry Points**: Dedicated, honest cards for all 9 upcoming modules (Quizzes, Flashcards, Mock Exams, Learning Games, Mistake Notebook, Formula Library, Progress Analytics, Revision Scheduler, Settings) labeled with their planned development phases. Zero fake progress or mock student scores.
- **Accessible & Responsive**: Keyboard navigable (`Tab`, `Enter`, `Escape`), semantic HTML5 elements, and mobile collapsible drawer.

---

## 2. How to Open the Frontend Locally

### Option A: Open directly in your browser
Simply double-click `frontend/index.html` or open it from your browser:
```
file:///C:/Users/leesh/OneDrive/Desktop/GATE%20ECE%20LEARNING%20PLATFORM/frontend/index.html
```

### Option B: Serve using a local development server
If you prefer running a local HTTP server:
```powershell
# Using Python 3 (built-in):
python -m http.server 3000 --directory "c:\Users\leesh\OneDrive\Desktop\GATE ECE LEARNING PLATFORM\frontend"

# Then open in your browser:
http://localhost:3000
```

---

## 3. Connecting to the Backend

By default, the frontend sends requests to:
```
http://localhost:5000/api
```
- If your backend server is running (`npm start` in `backend/`), the health pill in the topbar will turn **Green** ("System Operational") and display the live database name and latency.
- If the backend is running but PostgreSQL is not connected yet, the pill will turn **Amber** ("DB Offline").
- If the backend server is not running, the pill will show **Red** ("API Offline") with clear instructions on how to start it.
