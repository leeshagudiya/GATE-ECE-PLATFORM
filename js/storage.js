/**
 * GATE ECE Learning Hub - Storage Manager
 * Centralized, robust localStorage state management with versioning,
 * export/import, streak tracking, activity tracking, and error handling.
 */

const STORAGE_KEYS = {
  USER_PROFILE: "gate_ece_user_profile",
  QUIZ_HISTORY: "gate_ece_quiz_history",
  ATTEMPTED_QUESTIONS: "gate_ece_attempted_questions",
  MISTAKES: "gate_ece_mistakes",
  FLASHCARD_PROGRESS: "gate_ece_flashcard_progress",
  MOCK_EXAM_HISTORY: "gate_ece_mock_exam_history",
  GAME_SCORES: "gate_ece_game_scores",
  FORMULA_PROGRESS: "gate_ece_formula_progress",
  REVISION_QUEUE: "gate_ece_revision_queue",
  APP_SETTINGS: "gate_ece_settings",
  SCHEMA_VERSION: "gate_ece_schema_ver"
};

const CURRENT_SCHEMA_VERSION = "1.0.0";

const DEFAULT_PROFILE = {
  name: "GATE Aspirant",
  targetScore: 75,
  dailyGoalQuestions: 15,
  preferredSessionMin: 30,
  streak: 0,
  lastActiveDate: null,
  joinDate: new Date().toISOString()
};

const DEFAULT_SETTINGS = {
  theme: "navy-dark",
  soundEnabled: true,
  timerWarningSeconds: 120,
  showImmediateFeedback: true,
  dailyGoal: 15
};

const StorageManager = {
  // Safe JSON getter
  get(key, fallback = null) {
    try {
      const data = localStorage.getItem(key);
      if (data === null || data === undefined) return fallback;
      return JSON.parse(data);
    } catch (e) {
      console.warn(`[StorageManager] Failed to parse key ${key}:`, e);
      return fallback;
    }
  },

  // Safe JSON setter
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`[StorageManager] Failed to set key ${key}:`, e);
      return false;
    }
  },

  // Remove key
  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      return false;
    }
  },

  // Initialize storage & verify streak
  init() {
    const ver = this.get(STORAGE_KEYS.SCHEMA_VERSION);
    if (!ver) {
      this.set(STORAGE_KEYS.SCHEMA_VERSION, CURRENT_SCHEMA_VERSION);
    }

    if (!this.get(STORAGE_KEYS.USER_PROFILE)) {
      this.set(STORAGE_KEYS.USER_PROFILE, DEFAULT_PROFILE);
    }

    if (!this.get(STORAGE_KEYS.APP_SETTINGS)) {
      this.set(STORAGE_KEYS.APP_SETTINGS, DEFAULT_SETTINGS);
    }

    if (!this.get(STORAGE_KEYS.QUIZ_HISTORY)) {
      this.set(STORAGE_KEYS.QUIZ_HISTORY, []);
    }

    if (!this.get(STORAGE_KEYS.ATTEMPTED_QUESTIONS)) {
      this.set(STORAGE_KEYS.ATTEMPTED_QUESTIONS, {});
    }

    if (!this.get(STORAGE_KEYS.MISTAKES)) {
      this.set(STORAGE_KEYS.MISTAKES, []);
    }

    if (!this.get(STORAGE_KEYS.FLASHCARD_PROGRESS)) {
      this.set(STORAGE_KEYS.FLASHCARD_PROGRESS, {});
    }

    if (!this.get(STORAGE_KEYS.MOCK_EXAM_HISTORY)) {
      this.set(STORAGE_KEYS.MOCK_EXAM_HISTORY, []);
    }

    if (!this.get(STORAGE_KEYS.GAME_SCORES)) {
      this.set(STORAGE_KEYS.GAME_SCORES, {
        formulaChallenge: { highScore: 0, gamesPlayed: 0 },
        componentMatch: { highScore: 0, gamesPlayed: 0 },
        circuitQuiz: { highScore: 0, gamesPlayed: 0 }
      });
    }

    if (!this.get(STORAGE_KEYS.REVISION_QUEUE)) {
      this.set(STORAGE_KEYS.REVISION_QUEUE, []);
    }

    this.checkAndUpdateStreak();
  },

  // Get User Profile
  getProfile() {
    return this.get(STORAGE_KEYS.USER_PROFILE, DEFAULT_PROFILE);
  },

  // Update User Profile
  updateProfile(updates) {
    const current = this.getProfile();
    const updated = { ...current, ...updates };
    this.set(STORAGE_KEYS.USER_PROFILE, updated);
    return updated;
  },

  // Update and calculate consecutive study streak based on real dates
  checkAndUpdateStreak() {
    const profile = this.getProfile();
    const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
    const lastActive = profile.lastActiveDate;

    if (!lastActive) {
      profile.streak = 1;
      profile.lastActiveDate = today;
      this.set(STORAGE_KEYS.USER_PROFILE, profile);
      return profile.streak;
    }

    if (lastActive === today) {
      // Already counted today
      return profile.streak;
    }

    const lastDate = new Date(lastActive);
    const currentDate = new Date(today);
    const diffTime = Math.abs(currentDate - lastDate);
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Consecutive day!
      profile.streak = (profile.streak || 0) + 1;
    } else if (diffDays > 1) {
      // Streak broken, reset to 1
      profile.streak = 1;
    }
    profile.lastActiveDate = today;
    this.set(STORAGE_KEYS.USER_PROFILE, profile);
    return profile.streak;
  },

  // Log a question attempt
  recordQuestionAttempt(questionId, subjectId, topicId, isCorrect, userAnswer, timeSpentSec = 0) {
    const attempts = this.get(STORAGE_KEYS.ATTEMPTED_QUESTIONS, {});
    const today = new Date().toISOString().split("T")[0];

    if (!attempts[questionId]) {
      attempts[questionId] = {
        questionId,
        subjectId,
        topicId,
        attemptsCount: 0,
        correctCount: 0,
        lastAttemptDate: null,
        history: []
      };
    }

    attempts[questionId].attemptsCount += 1;
    if (isCorrect) {
      attempts[questionId].correctCount += 1;
    }
    attempts[questionId].lastAttemptDate = today;
    attempts[questionId].history.push({
      date: new Date().toISOString(),
      isCorrect,
      userAnswer,
      timeSpentSec
    });

    this.set(STORAGE_KEYS.ATTEMPTED_QUESTIONS, attempts);
    this.checkAndUpdateStreak();

    // If incorrect, automatically track in Mistake Notebook
    if (!isCorrect) {
      this.recordMistake({
        questionId,
        subjectId,
        topicId,
        userAnswer,
        date: new Date().toISOString()
      });
    }

    return attempts[questionId];
  },

  // Mistake Notebook records
  getMistakes() {
    return this.get(STORAGE_KEYS.MISTAKES, []);
  },

  recordMistake(mistakeData) {
    const mistakes = this.getMistakes();
    const existingIndex = mistakes.findIndex(m => m.questionId === mistakeData.questionId);

    if (existingIndex >= 0) {
      mistakes[existingIndex].userAnswer = mistakeData.userAnswer;
      mistakes[existingIndex].date = mistakeData.date;
      mistakes[existingIndex].resolved = false; // Mark unresolved again
      mistakes[existingIndex].attemptsCount = (mistakes[existingIndex].attemptsCount || 1) + 1;
    } else {
      mistakes.unshift({
        id: `mistake_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        questionId: mistakeData.questionId,
        subjectId: mistakeData.subjectId,
        topicId: mistakeData.topicId,
        userAnswer: mistakeData.userAnswer,
        date: mistakeData.date,
        resolved: false,
        attemptsCount: 1
      });
    }

    this.set(STORAGE_KEYS.MISTAKES, mistakes);
  },

  markMistakeResolved(questionId, isResolved = true) {
    const mistakes = this.getMistakes();
    const item = mistakes.find(m => m.questionId === questionId);
    if (item) {
      item.resolved = isResolved;
      item.resolvedDate = isResolved ? new Date().toISOString() : null;
      this.set(STORAGE_KEYS.MISTAKES, mistakes);
      return true;
    }
    return false;
  },

  // Save Quiz Result
  recordQuizResult(quizSummary) {
    const history = this.get(STORAGE_KEYS.QUIZ_HISTORY, []);
    const entry = {
      id: `quiz_${Date.now()}`,
      timestamp: new Date().toISOString(),
      dateStr: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }),
      ...quizSummary
    };
    history.unshift(entry);
    // Keep last 100 quizzes
    if (history.length > 100) history.pop();
    this.set(STORAGE_KEYS.QUIZ_HISTORY, history);
    this.checkAndUpdateStreak();
    return entry;
  },

  getQuizHistory() {
    return this.get(STORAGE_KEYS.QUIZ_HISTORY, []);
  },

  // Mock Exam History
  recordMockExamResult(examSummary) {
    const history = this.get(STORAGE_KEYS.MOCK_EXAM_HISTORY, []);
    const entry = {
      id: `mock_${Date.now()}`,
      timestamp: new Date().toISOString(),
      dateStr: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      ...examSummary
    };
    history.unshift(entry);
    this.set(STORAGE_KEYS.MOCK_EXAM_HISTORY, history);
    this.checkAndUpdateStreak();
    return entry;
  },

  getMockExamHistory() {
    return this.get(STORAGE_KEYS.MOCK_EXAM_HISTORY, []);
  },

  // Flashcards state
  getFlashcardProgress() {
    return this.get(STORAGE_KEYS.FLASHCARD_PROGRESS, {});
  },

  saveFlashcardProgress(cardId, status, nextReviewDays = 1) {
    const progress = this.getFlashcardProgress();
    const today = new Date();
    const nextDate = new Date();
    nextDate.setDate(today.getDate() + nextReviewDays);

    progress[cardId] = {
      cardId,
      status, // 'known', 'learning', 'revise'
      reviewsCount: ((progress[cardId]?.reviewsCount) || 0) + 1,
      lastReviewed: today.toISOString(),
      nextReviewDate: nextDate.toISOString().split("T")[0]
    };

    this.set(STORAGE_KEYS.FLASHCARD_PROGRESS, progress);
    this.checkAndUpdateStreak();
  },

  // Game Scores
  recordGameScore(gameKey, score, details = {}) {
    const scores = this.get(STORAGE_KEYS.GAME_SCORES, {});
    if (!scores[gameKey]) {
      scores[gameKey] = { highScore: 0, gamesPlayed: 0, history: [] };
    }

    scores[gameKey].gamesPlayed += 1;
    if (score > (scores[gameKey].highScore || 0)) {
      scores[gameKey].highScore = score;
    }
    if (!scores[gameKey].history) scores[gameKey].history = [];
    scores[gameKey].history.unshift({
      date: new Date().toISOString(),
      score,
      ...details
    });

    this.set(STORAGE_KEYS.GAME_SCORES, scores);
    this.checkAndUpdateStreak();
  },

  getGameScores() {
    return this.get(STORAGE_KEYS.GAME_SCORES, {});
  },

  // Aggregated Real Analytics Calculation
  getAggregatedStats() {
    const attempts = this.get(STORAGE_KEYS.ATTEMPTED_QUESTIONS, {});
    const quizHistory = this.get(STORAGE_KEYS.QUIZ_HISTORY, []);
    const mistakes = this.get(STORAGE_KEYS.MISTAKES, []);
    const flashcards = this.get(STORAGE_KEYS.FLASHCARD_PROGRESS, {});
    const mockExams = this.get(STORAGE_KEYS.MOCK_EXAM_HISTORY, []);
    const profile = this.getProfile();

    const todayStr = new Date().toISOString().split("T")[0];
    let questionsAttemptedToday = 0;
    let totalQuestionsAttempted = 0;
    let totalCorrect = 0;

    // Subject breakdown
    const subjectStats = {};
    if (typeof GATE_SUBJECTS !== "undefined") {
      GATE_SUBJECTS.forEach(sub => {
        subjectStats[sub.id] = {
          name: sub.name,
          code: sub.code,
          color: sub.color,
          attempted: 0,
          correct: 0,
          accuracy: 0
        };
      });
    }

    Object.values(attempts).forEach(item => {
      totalQuestionsAttempted += item.attemptsCount || 0;
      totalCorrect += item.correctCount || 0;

      // Count today's attempts
      if (item.history && Array.isArray(item.history)) {
        item.history.forEach(h => {
          if (h.date && h.date.startsWith(todayStr)) {
            questionsAttemptedToday += 1;
          }
        });
      }

      if (item.subjectId && subjectStats[item.subjectId]) {
        subjectStats[item.subjectId].attempted += item.attemptsCount || 0;
        subjectStats[item.subjectId].correct += item.correctCount || 0;
      }
    });

    // Calculate accuracies
    Object.keys(subjectStats).forEach(sId => {
      const s = subjectStats[sId];
      s.accuracy = s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0;
    });

    const overallAccuracy = totalQuestionsAttempted > 0 
      ? Math.round((totalCorrect / totalQuestionsAttempted) * 100) 
      : 0;

    const unresolvedMistakes = mistakes.filter(m => !m.resolved).length;
    
    // Flashcard stats
    const totalCardsReviewed = Object.keys(flashcards).length;
    const cardsDueToday = Object.values(flashcards).filter(c => {
      return c.nextReviewDate && c.nextReviewDate <= todayStr;
    }).length;

    // Daily Goal calculation
    const dailyGoal = profile.dailyGoalQuestions || 15;
    const dailyGoalProgress = Math.min(100, Math.round((questionsAttemptedToday / dailyGoal) * 100));

    return {
      totalQuestionsAttempted,
      totalCorrect,
      overallAccuracy,
      questionsAttemptedToday,
      dailyGoal,
      dailyGoalProgress,
      streak: profile.streak || 0,
      subjectStats,
      unresolvedMistakes,
      totalMistakes: mistakes.length,
      quizzesCount: quizHistory.length,
      recentQuizzes: quizHistory.slice(0, 5),
      mockExamsCount: mockExams.length,
      recentMockExams: mockExams.slice(0, 3),
      totalCardsReviewed,
      cardsDueToday
    };
  },

  // Reset all data with safety confirmation
  resetAllProgress() {
    Object.values(STORAGE_KEYS).forEach(k => {
      localStorage.removeItem(k);
    });
    this.init();
    return true;
  },

  // Export JSON backup
  exportData() {
    const dump = {};
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      dump[name] = this.get(key);
    });
    return JSON.stringify(dump, null, 2);
  },

  // Import JSON backup
  importData(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
        if (parsed[name] !== undefined) {
          this.set(key, parsed[name]);
        }
      });
      this.checkAndUpdateStreak();
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
};

// Initialize on script load
StorageManager.init();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { StorageManager, STORAGE_KEYS };
}
