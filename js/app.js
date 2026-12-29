/**
 * GATE ECE Learning Hub - Main Application Coordinator
 * Handles view routing, navigation, dashboard rendering with live stats,
 * settings, confirmation modals, and responsive interactions.
 */

const App = {
  currentView: "dashboard",

  init() {
    this.bindEvents();
    this.setupRouting();
    this.renderDashboard();
    this.loadSettings();
    this.updateUserUI();
  },

  bindEvents() {
    // Mobile navigation toggle
    const menuBtn = document.getElementById("mobileMenuBtn");
    const sidebar = document.getElementById("appSidebar");
    if (menuBtn && sidebar) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("mobile-open");
      });

      // Close mobile sidebar on navigation link click
      sidebar.addEventListener("click", (e) => {
        if (e.target.closest(".nav-item")) {
          sidebar.classList.remove("mobile-open");
        }
      });
    }

    // Settings Form Submit
    const settingsForm = document.getElementById("settingsForm");
    if (settingsForm) {
      settingsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.saveSettings();
      });
    }

    // Export progress JSON
    const btnExport = document.getElementById("btnExportData");
    if (btnExport) {
      btnExport.addEventListener("click", () => this.exportProgressData());
    }

    // Import progress JSON
    const btnImport = document.getElementById("btnImportData");
    const fileInput = document.getElementById("importFileInput");
    if (btnImport && fileInput) {
      btnImport.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", (e) => this.handleFileImport(e));
    }

    // Reset progress confirmation
    const btnReset = document.getElementById("btnResetData");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        this.showConfirmation(
          "Reset All Practice Progress?",
          "This will clear all your attempted questions, quiz history, mistake records, and game scores from localStorage. This action cannot be undone.",
          () => {
            StorageManager.resetAllProgress();
            this.updateUserUI();
            this.renderDashboard();
            this.showNotification("Progress has been reset.", "info");
          }
        );
      });
    }

    // Modal close button
    const modalCloseBtn = document.getElementById("confirmModalCloseBtn");
    const modalCancelBtn = document.getElementById("confirmModalCancelBtn");
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", () => this.hideConfirmation());
    if (modalCancelBtn) modalCancelBtn.addEventListener("click", () => this.hideConfirmation());
  },

  // Client-side Hash Router
  setupRouting() {
    const handleHash = () => {
      const hash = window.location.hash.replace("#", "") || "dashboard";
      this.navigateTo(hash);
    };

    window.addEventListener("hashchange", handleHash);
    handleHash();
  },

  navigateTo(viewId) {
    const validViews = [
      "dashboard", "subjects", "quizzes", "mock-exam", "games",
      "flashcards", "mistakes", "formulas", "weakness", "revision",
      "analytics", "settings"
    ];

    const targetView = validViews.includes(viewId) ? viewId : "dashboard";
    this.currentView = targetView;

    // Toggle active section
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.remove("active");
    });
    const activeSec = document.getElementById(`view-${targetView}`);
    if (activeSec) {
      activeSec.classList.add("active");
    }

    // Toggle active sidebar navigation link
    document.querySelectorAll(".nav-item").forEach(item => {
      item.classList.remove("active");
      if (item.getAttribute("data-view") === targetView) {
        item.classList.add("active");
      }
    });

    // Update Topbar Title
    const titleMap = {
      dashboard: "Dashboard",
      subjects: "Subject Explorer",
      quizzes: "Quiz Zone",
      "mock-exam": "Mock Exam Centre",
      games: "ECE Game Arena",
      flashcards: "Flashcard Studio",
      mistakes: "Mistake Notebook",
      formulas: "Formula Arena",
      weakness: "Weakness Detector",
      revision: "Revision Scheduler",
      analytics: "Progress & Analytics",
      settings: "Settings"
    };

    const topbarTitle = document.getElementById("topbarPageTitle");
    if (topbarTitle) {
      topbarTitle.textContent = titleMap[targetView] || "Dashboard";
    }

    // Hook module renders when navigating
    if (targetView === "dashboard") {
      this.renderDashboard();
    } else if (targetView === "subjects" && typeof SubjectExplorer !== "undefined") {
      SubjectExplorer.init();
    } else if (targetView === "quizzes" && typeof QuizZone !== "undefined") {
      if (!QuizZone.session) QuizZone.init();
    } else if (targetView === "flashcards" && typeof FlashcardsModule !== "undefined") {
      FlashcardsModule.init();
    } else if (targetView === "mock-exam" && typeof MockExamModule !== "undefined") {
      MockExamModule.init();
    } else if (targetView === "games" && typeof GamesModule !== "undefined") {
      GamesModule.init();
    } else if (targetView === "mistakes" && typeof MistakeNotebook !== "undefined") {
      MistakeNotebook.init();
    } else if (targetView === "weakness" && typeof WeaknessDetector !== "undefined") {
      WeaknessDetector.init();
    } else if (targetView === "revision" && typeof RevisionScheduler !== "undefined") {
      RevisionScheduler.init();
    } else if (targetView === "formulas" && typeof FormulaArena !== "undefined") {
      FormulaArena.init();
    } else if (targetView === "analytics" && typeof AnalyticsModule !== "undefined") {
      AnalyticsModule.init();
    } else if (targetView === "settings") {
      this.loadSettings();
    }

    if (typeof window.onViewActivated === "function") {
      window.onViewActivated(targetView);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  // Update User UI (Avatar, Name, Streak, Badges)
  updateUserUI() {
    const profile = StorageManager.getProfile();
    const stats = StorageManager.getAggregatedStats();

    // Sidebar User card
    const nameEl = document.getElementById("sidebarUserName");
    const avatarEl = document.getElementById("sidebarUserAvatar");
    const streakEl = document.getElementById("sidebarStreakText");
    const mistakeCountBadge = document.getElementById("sidebarMistakeCount");

    if (nameEl) nameEl.textContent = profile.name || "GATE Aspirant";
    if (avatarEl) {
      const initials = (profile.name || "GA")
        .split(" ")
        .map(w => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
      avatarEl.textContent = initials || "GA";
    }
    if (streakEl) {
      streakEl.textContent = `${stats.streak} Day${stats.streak === 1 ? "" : "s"} Streak`;
    }

    // Mistake badge in sidebar
    if (mistakeCountBadge) {
      if (stats.unresolvedMistakes > 0) {
        mistakeCountBadge.style.display = "inline-block";
        mistakeCountBadge.textContent = stats.unresolvedMistakes;
      } else {
        mistakeCountBadge.style.display = "none";
      }
    }

    // Topbar Pills
    const topbarGoal = document.getElementById("topbarGoalPill");
    const topbarStreak = document.getElementById("topbarStreakPill");
    const topbarAcc = document.getElementById("topbarAccuracyPill");

    if (topbarGoal) {
      topbarGoal.textContent = `${stats.questionsAttemptedToday} / ${stats.dailyGoal} Target`;
    }
    if (topbarStreak) {
      topbarStreak.textContent = `${stats.streak} Day${stats.streak === 1 ? "" : "s"} Streak`;
    }
    if (topbarAcc) {
      topbarAcc.textContent = stats.totalQuestionsAttempted > 0 
        ? `${stats.overallAccuracy}% Accuracy` 
        : "--% Accuracy";
    }
  },

  // Render Full Dashboard with Live Calculated Metrics
  renderDashboard() {
    this.updateUserUI();
    const stats = StorageManager.getAggregatedStats();
    const profile = StorageManager.getProfile();

    // Welcome title
    const welcomeTitle = document.getElementById("dashWelcomeTitle");
    if (welcomeTitle) {
      welcomeTitle.textContent = `Welcome Back, ${profile.name || "GATE Aspirant"}!`;
    }

    // KPI 1: Questions Attempted
    const kpiAttempted = document.getElementById("kpiQuestionsAttempted");
    const kpiToday = document.getElementById("kpiTodayCount");
    if (kpiAttempted) kpiAttempted.textContent = stats.totalQuestionsAttempted;
    if (kpiToday) kpiToday.textContent = `${stats.questionsAttemptedToday} solved today`;

    // KPI 2: Quiz Accuracy
    const kpiAcc = document.getElementById("kpiQuizAccuracy");
    const kpiCorrect = document.getElementById("kpiCorrectCount");
    if (kpiAcc) {
      kpiAcc.textContent = stats.totalQuestionsAttempted > 0 ? `${stats.overallAccuracy}%` : "0%";
    }
    if (kpiCorrect) {
      kpiCorrect.textContent = `${stats.totalCorrect} correct answers`;
    }

    // KPI 3: Daily Learning Goal Progress
    const kpiDailyProgress = document.getElementById("kpiDailyProgress");
    const kpiDailyRatio = document.getElementById("kpiDailyRatio");
    const kpiDailyBar = document.getElementById("kpiDailyProgressBar");
    if (kpiDailyProgress) kpiDailyProgress.textContent = `${stats.dailyGoalProgress}%`;
    if (kpiDailyRatio) kpiDailyRatio.textContent = `${stats.questionsAttemptedToday}/${stats.dailyGoal} questions`;
    if (kpiDailyBar) kpiDailyBar.style.width = `${stats.dailyGoalProgress}%`;

    // KPI 4: Streak & Mistakes
    const kpiStreak = document.getElementById("kpiStreakDays");
    const kpiMistakes = document.getElementById("kpiMistakesPending");
    if (kpiStreak) kpiStreak.textContent = stats.streak;
    if (kpiMistakes) kpiMistakes.textContent = `${stats.unresolvedMistakes} unresolved mistakes`;

    // Render Subject-Wise Progress List
    this.renderDashboardSubjects(stats.subjectStats);

    // Render Rule-Based Recommendation
    this.renderRecommendation(stats);

    // Render Revision Alert
    this.renderRevisionAlert(stats);

    // Render Recent Quizzes List
    this.renderRecentQuizzes(stats.recentQuizzes);
  },

  // Render Subject List in Dashboard
  renderDashboardSubjects(subjectStats) {
    const container = document.getElementById("dashSubjectList");
    if (!container || typeof GATE_SUBJECTS === "undefined") return;

    let html = "";
    GATE_SUBJECTS.forEach(sub => {
      const sData = subjectStats[sub.id] || { attempted: 0, correct: 0, accuracy: 0 };
      const percent = sData.accuracy;
      const attemptedText = sData.attempted > 0 ? `${sData.attempted} attempted &bull; ${sData.correct} correct` : "Not attempted yet";

      html += `
        <div class="subject-item-row">
          <div class="subject-row-header">
            <span class="subject-name-tag">
              <span class="subject-badge-pill" style="color: ${sub.color}; border: 1px solid ${sub.color}44;">
                ${sub.code}
              </span>
              <span>${sub.name}</span>
            </span>
            <span class="subject-acc-rate" style="color: ${percent >= 70 ? 'var(--success)' : percent > 0 ? 'var(--accent-cyan)' : 'var(--text-muted)'};">
              ${sData.attempted > 0 ? percent + "% Accuracy" : "0%"}
            </span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${percent}%; background: ${sub.color};"></div>
          </div>
          <div class="progress-meta-text">
            <span>Weightage: ${sub.weightage}</span>
            <span>${attemptedText}</span>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // Explainable Rule-Based Recommendation Engine
  renderRecommendation(stats) {
    const cardBadge = document.getElementById("recBadge");
    const cardBasis = document.getElementById("recBasis");
    const cardTitle = document.getElementById("recTitle");
    const cardBody = document.getElementById("recBody");
    const cardBtn = document.getElementById("recActionBtn");

    if (!cardTitle || !cardBody || !cardBtn) return;

    // Rule 1: No questions attempted yet
    if (stats.totalQuestionsAttempted === 0) {
      if (cardBadge) cardBadge.textContent = "Start Here";
      if (cardBasis) cardBasis.textContent = "New Aspirant Rule";
      cardTitle.textContent = "Take Your First Diagnostic Practice Quiz";
      cardBody.textContent = "We recommend starting with Network Theory (Basics & Theorems) or Engineering Mathematics to evaluate your foundational strength.";
      cardBtn.href = "#quizzes";
      cardBtn.innerHTML = '<i class="fa-solid fa-play"></i> Launch Practice Quiz';
      return;
    }

    // Rule 2: Unresolved mistakes present
    if (stats.unresolvedMistakes >= 3) {
      if (cardBadge) {
        cardBadge.textContent = "Weakness Alert";
        cardBadge.className = "rec-tag warning";
      }
      if (cardBasis) cardBasis.textContent = `Trigger: ${stats.unresolvedMistakes} Unresolved Mistakes`;
      cardTitle.textContent = "Clear Your Mistakes Before Attempting New Tests";
      cardBody.textContent = `You have ${stats.unresolvedMistakes} incorrect questions saved in your Mistake Notebook. Retrying them now solidifies concept clarity.`;
      cardBtn.href = "#mistakes";
      cardBtn.innerHTML = '<i class="fa-solid fa-book-bookmark"></i> Review Mistake Notebook';
      return;
    }

    // Rule 3: Cards due for revision
    if (stats.cardsDueToday > 0) {
      if (cardBadge) {
        cardBadge.textContent = "Revision Due";
        cardBadge.className = "rec-tag action";
      }
      if (cardBasis) cardBasis.textContent = `Trigger: ${stats.cardsDueToday} Spaced Repetition Cards`;
      cardTitle.textContent = `${stats.cardsDueToday} Flashcard${stats.cardsDueToday === 1 ? "" : "s"} Scheduled for Today`;
      cardBody.textContent = "Spaced repetition ensures concepts and equations move into long-term memory. Spend 5 minutes reviewing your due cards.";
      cardBtn.href = "#flashcards";
      cardBtn.innerHTML = '<i class="fa-solid fa-layer-group"></i> Review Due Flashcards';
      return;
    }

    // Rule 4: Subject with lowest accuracy (min 3 attempts)
    let weakestSubject = null;
    let lowestAcc = 101;
    Object.entries(stats.subjectStats).forEach(([sId, data]) => {
      if (data.attempted >= 3 && data.accuracy < lowestAcc) {
        lowestAcc = data.accuracy;
        weakestSubject = data;
      }
    });

    if (weakestSubject && lowestAcc < 65) {
      if (cardBadge) {
        cardBadge.textContent = "Targeted Improvement";
        cardBadge.className = "rec-tag warning";
      }
      if (cardBasis) cardBasis.textContent = `Trigger: ${weakestSubject.name} (${lowestAcc}% Accuracy)`;
      cardTitle.textContent = `Strengthen Concepts in ${weakestSubject.name}`;
      cardBody.textContent = `Your recent accuracy in ${weakestSubject.name} is ${lowestAcc}%. Review formulas and attempt a focused 5-question drill.`;
      cardBtn.href = "#quizzes";
      cardBtn.innerHTML = `<i class="fa-solid fa-bolt"></i> Practice ${weakestSubject.name}`;
      return;
    }

    // Default: High performer or steady pace
    if (cardBadge) {
      cardBadge.textContent = "Recommended Next Step";
      cardBadge.className = "rec-tag success";
    }
    if (cardBasis) cardBasis.textContent = "Steady Study Momentum";
    cardTitle.textContent = "Ready for Full-Length Mock or Formula Arena!";
    cardBody.textContent = "You are maintaining solid accuracy. Test your exam stamina under timed conditions in the Mock Exam Centre.";
    cardBtn.href = "#mock-exam";
    cardBtn.innerHTML = '<i class="fa-solid fa-stopwatch"></i> Open Mock Exam Centre';
  },

  // Revision Alert Box
  renderRevisionAlert(stats) {
    const msgEl = document.getElementById("dashRevisionMsg");
    if (!msgEl) return;

    if (stats.cardsDueToday > 0) {
      msgEl.innerHTML = `<strong>${stats.cardsDueToday}</strong> flashcard${stats.cardsDueToday === 1 ? "" : "s"} due today for spaced repetition review.`;
    } else {
      msgEl.textContent = "All spaced repetition items are up to date! Good job maintaining your queue.";
    }
  },

  // Recent Quizzes List
  renderRecentQuizzes(recentQuizzes) {
    const container = document.getElementById("dashRecentQuizzesList");
    if (!container) return;

    if (!recentQuizzes || recentQuizzes.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 1.5rem 0.5rem; color: var(--text-muted); font-size: 0.85rem;">
          <i class="fa-solid fa-circle-info" style="margin-bottom: 0.4rem; display: block; font-size: 1.25rem;"></i>
          No quiz results recorded yet. Complete a quiz to view your score breakdown.
        </div>
      `;
      return;
    }

    let html = "";
    recentQuizzes.forEach(item => {
      const accuracy = item.totalQuestions > 0 ? Math.round((item.score / item.totalQuestions) * 100) : 0;
      let badgeClass = "high";
      if (accuracy < 50) badgeClass = "low";
      else if (accuracy < 75) badgeClass = "medium";

      html += `
        <div class="activity-item">
          <div class="activity-item-left">
            <span class="activity-score-badge ${badgeClass}">${item.score}/${item.totalQuestions}</span>
            <div>
              <div style="font-weight: 600; color: #fff;">${item.subjectName || "Practice Quiz"}</div>
              <div style="font-size: 0.72rem; color: var(--text-muted);">${item.topicName || "Standard Quiz"} &bull; ${item.dateStr || "Recent"}</div>
            </div>
          </div>
          <div style="text-align: right;">
            <span style="font-weight: 700; color: var(--accent-cyan); font-size: 0.85rem;">${accuracy}%</span>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // Settings: Load into Form
  loadSettings() {
    const profile = StorageManager.getProfile();
    const settings = StorageManager.get(STORAGE_KEYS.APP_SETTINGS, {});

    const nameInput = document.getElementById("settingDisplayName");
    const goalInput = document.getElementById("settingDailyGoal");
    const sessionSelect = document.getElementById("settingSessionLen");
    const feedbackSelect = document.getElementById("settingFeedbackMode");

    if (nameInput) nameInput.value = profile.name || "GATE Aspirant";
    if (goalInput) goalInput.value = profile.dailyGoalQuestions || 15;
    if (sessionSelect) sessionSelect.value = profile.preferredSessionMin || "30";
    if (feedbackSelect) feedbackSelect.value = settings.showImmediateFeedback ? "immediate" : "end";
  },

  // Settings: Save Form
  saveSettings() {
    const nameInput = document.getElementById("settingDisplayName");
    const goalInput = document.getElementById("settingDailyGoal");
    const sessionSelect = document.getElementById("settingSessionLen");
    const feedbackSelect = document.getElementById("settingFeedbackMode");

    const updatedProfile = {
      name: (nameInput ? nameInput.value.trim() : "") || "GATE Aspirant",
      dailyGoalQuestions: parseInt(goalInput ? goalInput.value : 15, 10) || 15,
      preferredSessionMin: parseInt(sessionSelect ? sessionSelect.value : 30, 10) || 30
    };

    const updatedSettings = {
      showImmediateFeedback: feedbackSelect ? feedbackSelect.value === "immediate" : true
    };

    StorageManager.updateProfile(updatedProfile);
    StorageManager.set(STORAGE_KEYS.APP_SETTINGS, updatedSettings);

    this.updateUserUI();
    this.renderDashboard();
    this.showNotification("Settings saved successfully!", "success");
  },

  // Export JSON file
  exportProgressData() {
    const dataStr = StorageManager.exportData();
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().split("T")[0];
    a.href = url;
    a.download = `gate_ece_backup_${dateStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    this.showNotification("Progress export downloaded.", "success");
  },

  // Import JSON file
  handleFileImport(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = StorageManager.importData(e.target.result);
      if (result.success) {
        this.updateUserUI();
        this.renderDashboard();
        this.loadSettings();
        this.showNotification("Backup restored successfully!", "success");
      } else {
        alert("Failed to restore backup: " + result.error);
      }
      event.target.value = "";
    };
    reader.readAsText(file);
  },

  // Modal Confirmation System
  showConfirmation(title, message, onConfirm) {
    const overlay = document.getElementById("confirmModalOverlay");
    const titleEl = document.getElementById("confirmModalTitle");
    const bodyEl = document.getElementById("confirmModalBody");
    const proceedBtn = document.getElementById("confirmModalProceedBtn");

    if (!overlay || !proceedBtn) return;

    titleEl.textContent = title;
    bodyEl.textContent = message;

    // Clone button to remove previous event listeners
    const newProceedBtn = proceedBtn.cloneNode(true);
    proceedBtn.parentNode.replaceChild(newProceedBtn, proceedBtn);

    newProceedBtn.addEventListener("click", () => {
      this.hideConfirmation();
      if (typeof onConfirm === "function") {
        onConfirm();
      }
    });

    overlay.classList.add("active");
  },

  hideConfirmation() {
    const overlay = document.getElementById("confirmModalOverlay");
    if (overlay) overlay.classList.remove("active");
  },

  // Toast / Floating Notification
  showNotification(msg, type = "info") {
    const toast = document.createElement("div");
    toast.style.position = "fixed";
    toast.style.bottom = "24px";
    toast.style.right = "24px";
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "8px";
    toast.style.fontSize = "0.88rem";
    toast.style.fontWeight = "600";
    toast.style.zIndex = "9999";
    toast.style.boxShadow = "0 8px 24px rgba(0,0,0,0.5)";
    toast.style.display = "flex";
    toast.style.alignItems = "center";
    toast.style.gap = "8px";
    toast.style.animation = "fadeIn 0.2s ease";

    if (type === "success") {
      toast.style.background = "#10b981";
      toast.style.color = "#ffffff";
      toast.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + msg;
    } else {
      toast.style.background = "#0284c7";
      toast.style.color = "#ffffff";
      toast.innerHTML = '<i class="fa-solid fa-info-circle"></i> ' + msg;
    }

    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.3s ease";
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};

// Start application when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
