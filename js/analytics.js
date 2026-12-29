/**
 * GATE ECE Learning Hub - Intelligence & Analytics Suite
 * 1. Weakness Detector (Transparent rule-based topic diagnostics & recommendations)
 * 2. Revision Scheduler (Spaced-repetition queue & review intervals)
 * 3. Progress & Analytics (Calculated stats, SVG charts, and performance breakdowns)
 */

// ===========================================================================
// 1. WEAKNESS DETECTOR
// ===========================================================================
const WeaknessDetector = {
  MIN_ATTEMPTS_THRESHOLD: 3,

  init() {
    this.render();
  },

  render() {
    const root = document.getElementById("weaknessModuleRoot");
    if (!root) return;

    const attempts = StorageManager.get(STORAGE_KEYS.ATTEMPTED_QUESTIONS, {});
    const mistakes = StorageManager.getMistakes();

    // Group attempts by subject & topic
    const topicAnalysis = {};
    Object.values(attempts).forEach(item => {
      const key = `${item.subjectId}___${item.topicId}`;
      if (!topicAnalysis[key]) {
        topicAnalysis[key] = {
          subjectId: item.subjectId,
          topicId: item.topicId,
          attempts: 0,
          correct: 0,
          accuracy: 0
        };
      }
      topicAnalysis[key].attempts += item.attemptsCount || 0;
      topicAnalysis[key].correct += item.correctCount || 0;
    });

    // Calculate accuracies
    Object.values(topicAnalysis).forEach(t => {
      t.accuracy = t.attempts > 0 ? Math.round((t.correct / t.attempts) * 100) : 0;
    });

    const analyzedTopics = Object.values(topicAnalysis);
    const statisticallySignificant = analyzedTopics.filter(t => t.attempts >= this.MIN_ATTEMPTS_THRESHOLD);
    const criticalWeaknesses = statisticallySignificant.filter(t => t.accuracy < 50);
    const attentionTopics = statisticallySignificant.filter(t => t.accuracy >= 50 && t.accuracy < 70);
    const masteredTopics = statisticallySignificant.filter(t => t.accuracy >= 70);

    let html = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 960px; margin: 0 auto;">
        
        <!-- Header Panel -->
        <div class="card-panel">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="welcome-badge" style="background: rgba(245, 158, 11, 0.15); color: var(--warning); border-color: rgba(245, 158, 11, 0.3);">
                <i class="fa-solid fa-shield-halved"></i> Diagnostic Engine
              </span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                Weakness Detector
              </h2>
              <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 650px;">
                Transparent, rule-based diagnostic assessment. Evaluates your accuracy by specific GATE topic and suggests targeted recovery actions.
              </p>
            </div>

            <!-- Metric summary pill -->
            <div style="display: flex; gap: 0.75rem;">
              <span class="stat-pill ${criticalWeaknesses.length > 0 ? 'fire' : 'accuracy'}">
                ${criticalWeaknesses.length} Critical Weakness${criticalWeaknesses.length === 1 ? '' : 'es'}
              </span>
            </div>
          </div>

          <!-- Diagnostic Method Explanation Alert -->
          <div style="margin-top: 1.25rem; background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 0.85rem 1.15rem; font-size: 0.82rem; color: var(--text-secondary); line-height: 1.5;">
            <strong style="color: #fff;"><i class="fa-solid fa-scale-balanced"></i> Diagnostic Algorithm Transparency:</strong>
            A topic is evaluated for weakness only when at least <strong>${this.MIN_ATTEMPTS_THRESHOLD} questions</strong> have been attempted. Topics with &lt; 50% accuracy are classified as <span style="color: var(--danger); font-weight: 700;">Critical Weakness</span>, 50-69% as <span style="color: var(--warning); font-weight: 700;">Needs Attention</span>, and &ge; 70% as <span style="color: var(--success); font-weight: 700;">Mastered</span>.
          </div>
        </div>

        <!-- Topics Analysis List or Insufficient Data State -->
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
    `;

    if (statisticallySignificant.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-state-icon" style="color: var(--warning);"><i class="fa-solid fa-chart-pie"></i></div>
          <h3 class="empty-state-title">Insufficient Practice Data</h3>
          <p class="empty-state-text">
            You need to attempt at least ${this.MIN_ATTEMPTS_THRESHOLD} questions in a topic before the Weakness Detector can establish confidence. Currently, ${Object.keys(attempts).length} total questions have been attempted.
          </p>
          <a href="#quizzes" class="btn btn-primary btn-sm">
            <i class="fa-solid fa-play"></i> Attempt Topic Quizzes
          </a>
        </div>
      `;
    } else {
      // 1. Critical Weaknesses
      if (criticalWeaknesses.length > 0) {
        html += `
          <div class="card-panel" style="border-left: 4px solid var(--danger);">
            <h3 style="font-family: var(--font-heading); font-size: 1.15rem; color: var(--danger); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;">
              <i class="fa-solid fa-triangle-exclamation"></i> Critical Areas Requiring Immediate Revision
            </h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              ${criticalWeaknesses.map(t => this.renderTopicItem(t, "danger")).join("")}
            </div>
          </div>
        `;
      }

      // 2. Needs Attention
      if (attentionTopics.length > 0) {
        html += `
          <div class="card-panel" style="border-left: 4px solid var(--warning);">
            <h3 style="font-family: var(--font-heading); font-size: 1.15rem; color: var(--warning); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;">
              <i class="fa-solid fa-circle-exclamation"></i> Moderate Vulnerability (Needs Drill Practice)
            </h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              ${attentionTopics.map(t => this.renderTopicItem(t, "warning")).join("")}
            </div>
          </div>
        `;
      }

      // 3. Mastered Topics
      if (masteredTopics.length > 0) {
        html += `
          <div class="card-panel" style="border-left: 4px solid var(--success);">
            <h3 style="font-family: var(--font-heading); font-size: 1.15rem; color: var(--success); margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;">
              <i class="fa-solid fa-circle-check"></i> High Accuracy Topics (&ge; 70%)
            </h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem;">
              ${masteredTopics.map(t => this.renderTopicItem(t, "success")).join("")}
            </div>
          </div>
        `;
      }
    }

    html += `
        </div>
      </div>
    `;

    root.innerHTML = html;
    this.bindEvents();
  },

  renderTopicItem(t, level) {
    const sub = typeof GATE_SUBJECTS !== "undefined" ? GATE_SUBJECTS.find(s => s.id === t.subjectId) : null;
    const topicObj = sub && sub.topics ? sub.topics.find(top => top.id === t.topicId) : null;
    const topicName = topicObj ? topicObj.name : t.topicId;

    let badgeClass = "high";
    let actionBtnText = "Review Formulas";
    let actionHash = "#formulas";

    if (level === "danger") {
      badgeClass = "low";
      actionBtnText = "Targeted 5-Question Drill";
      actionHash = "#quizzes";
    } else if (level === "warning") {
      badgeClass = "medium";
      actionBtnText = "Practice Topic";
      actionHash = "#quizzes";
    }

    return `
      <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem;">
        <div>
          <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
            <span class="subject-badge-pill" style="color: ${sub ? sub.color : 'var(--accent-cyan)'}; border: 1px solid ${sub ? sub.color + '44' : 'var(--border-medium)'};">
              ${sub ? sub.code : 'ECE'}
            </span>
            <strong style="color: #fff; font-size: 0.95rem;">${topicName}</strong>
          </div>
          <div style="font-size: 0.78rem; color: var(--text-muted);">
            ${t.attempts} questions attempted &bull; ${t.correct} correct &bull; 
            <span style="color: ${level === 'danger' ? 'var(--danger)' : level === 'warning' ? 'var(--warning)' : 'var(--success)'}; font-weight: 700;">
              ${t.accuracy}% Accuracy
            </span>
          </div>
        </div>

        <div>
          <button class="btn btn-sm btn-secondary btn-launch-topic-remedy" data-subject="${t.subjectId}" data-topic="${t.topicId}">
            <i class="fa-solid fa-play"></i> ${actionBtnText}
          </button>
        </div>
      </div>
    `;
  },

  bindEvents() {
    const root = document.getElementById("weaknessModuleRoot");
    if (!root) return;

    root.querySelectorAll(".btn-launch-topic-remedy").forEach(btn => {
      btn.addEventListener("click", () => {
        const sId = btn.getAttribute("data-subject");
        const tId = btn.getAttribute("data-topic");
        window.location.hash = "#quizzes";
        if (typeof QuizZone !== "undefined") {
          QuizZone.configureAndStart({
            subjectId: sId,
            topicId: tId,
            questionCount: 5
          });
        }
      });
    });
  }
};

// ===========================================================================
// 2. REVISION SCHEDULER (Spaced Repetition Queue)
// ===========================================================================
const RevisionScheduler = {
  init() {
    this.render();
  },

  render() {
    const root = document.getElementById("revisionModuleRoot");
    if (!root) return;

    const flashcardProgress = StorageManager.getFlashcardProgress();
    const mistakes = StorageManager.getMistakes();
    const today = new Date().toISOString().split("T")[0];

    // Due today flashcards
    const dueFlashcards = [];
    const upcomingFlashcards = [];

    Object.entries(flashcardProgress).forEach(([cardId, prog]) => {
      const card = typeof GATE_FLASHCARDS !== "undefined" ? GATE_FLASHCARDS.find(c => c.id === cardId) : null;
      if (!card) return;

      if (!prog.nextReviewDate || prog.nextReviewDate <= today || prog.status === "revise") {
        dueFlashcards.push({ card, prog });
      } else {
        upcomingFlashcards.push({ card, prog });
      }
    });

    const unresolvedMistakes = mistakes.filter(m => !m.resolved);

    let html = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 960px; margin: 0 auto;">
        
        <!-- Header Panel -->
        <div class="card-panel">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="welcome-badge"><i class="fa-solid fa-calendar-check"></i> Spaced Repetition</span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                Spaced Revision Scheduler
              </h2>
              <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 650px;">
                Ebbinghaus forgetting curve protection. Review flashcards and question mistakes on progressive intervals (1 day &bull; 3 days &bull; 7 days) to cement permanent memory.
              </p>
            </div>

            <div style="display: flex; gap: 0.75rem;">
              <span class="stat-pill ${dueFlashcards.length + unresolvedMistakes.length > 0 ? 'fire' : 'accuracy'}">
                ${dueFlashcards.length + unresolvedMistakes.length} Due for Review Today
              </span>
            </div>
          </div>
        </div>

        <!-- Two Columns: Due Today vs Upcoming Schedule -->
        <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 1.5rem;">
          
          <!-- Column 1: Due Today -->
          <div class="card-panel">
            <h3 class="card-panel-title">
              <i class="fa-solid fa-bell" style="color: var(--warning);"></i>
              Items Due Today (${dueFlashcards.length + unresolvedMistakes.length})
            </h3>

            <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem;">
              
              <!-- Unresolved Mistakes Section -->
              ${unresolvedMistakes.length > 0 ? `
                <div style="background: var(--bg-secondary); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: var(--border-radius-md); padding: 1rem;">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <strong style="color: #fff; font-size: 0.95rem;">Unresolved Mistake Questions</strong>
                      <div style="font-size: 0.78rem; color: var(--danger);">${unresolvedMistakes.length} questions need resolution</div>
                    </div>
                    <a href="#mistakes" class="btn btn-sm btn-primary" style="background: var(--danger); border-color: var(--danger);">
                      Resolve Now
                    </a>
                  </div>
                </div>
              ` : ''}

              <!-- Due Flashcards List -->
              ${dueFlashcards.length > 0 ? dueFlashcards.map(item => {
                const sub = typeof GATE_SUBJECTS !== "undefined" ? GATE_SUBJECTS.find(s => s.id === item.card.subjectId) : null;
                return `
                  <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 0.85rem; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <span class="subject-badge-pill" style="color: ${sub ? sub.color : 'var(--accent-cyan)'}; font-size: 0.68rem;">${sub ? sub.code : 'ECE'}</span>
                      <div style="color: #fff; font-size: 0.85rem; font-weight: 500; margin-top: 0.25rem;">${item.card.front.slice(0, 60)}...</div>
                    </div>
                    <button class="btn btn-sm btn-secondary btn-review-card-direct" data-cid="${item.card.id}">
                      Review
                    </button>
                  </div>
                `;
              }).join("") : `
                <div style="text-align: center; padding: 2rem 1rem; color: var(--text-muted); font-size: 0.85rem;">
                  <i class="fa-solid fa-circle-check" style="color: var(--success); font-size: 1.5rem; display: block; margin-bottom: 0.5rem;"></i>
                  All spaced repetition items are up to date!
                </div>
              `}

            </div>
          </div>

          <!-- Column 2: Upcoming Schedule -->
          <div class="card-panel">
            <h3 class="card-panel-title">
              <i class="fa-solid fa-calendar-days" style="color: var(--accent-cyan);"></i>
              Upcoming Spaced Reviews (${upcomingFlashcards.length})
            </h3>

            <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem;">
              ${upcomingFlashcards.length > 0 ? upcomingFlashcards.map(item => {
                const sub = typeof GATE_SUBJECTS !== "undefined" ? GATE_SUBJECTS.find(s => s.id === item.card.subjectId) : null;
                return `
                  <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 0.85rem; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.4rem;">
                        <span class="subject-badge-pill" style="color: ${sub ? sub.color : 'var(--accent-cyan)'}; font-size: 0.68rem;">${sub ? sub.code : 'ECE'}</span>
                        <span style="font-size: 0.75rem; color: var(--text-muted);">Due: ${item.prog.nextReviewDate}</span>
                      </div>
                      <div style="color: #fff; font-size: 0.82rem; margin-top: 0.25rem;">${item.card.front.slice(0, 50)}...</div>
                    </div>
                    <span style="font-size: 0.72rem; padding: 2px 6px; border-radius: 4px; background: var(--success-bg); color: var(--success);">
                      Mastered
                    </span>
                  </div>
                `;
              }).join("") : `
                <div style="text-align: center; padding: 2rem 1rem; color: var(--text-muted); font-size: 0.85rem;">
                  No upcoming reviews queued yet. Master cards in Flashcard Studio to schedule reviews.
                </div>
              `}
            </div>
          </div>

        </div>

      </div>
    `;

    root.innerHTML = html;
    this.bindEvents();
  },

  bindEvents() {
    const root = document.getElementById("revisionModuleRoot");
    if (!root) return;

    root.querySelectorAll(".btn-review-card-direct").forEach(btn => {
      btn.addEventListener("click", () => {
        window.location.hash = "#flashcards";
        if (typeof FlashcardsModule !== "undefined") {
          FlashcardsModule.showRevisionOnly = true;
          FlashcardsModule.applyFilter();
        }
      });
    });
  }
};

// ===========================================================================
// 3. PROGRESS & ANALYTICS MODULE
// ===========================================================================
const AnalyticsModule = {
  init() {
    this.render();
  },

  render() {
    const root = document.getElementById("analyticsModuleRoot");
    if (!root) return;

    const stats = StorageManager.getAggregatedStats();
    const gameScores = StorageManager.getGameScores();
    const mockHistory = StorageManager.getMockExamHistory();
    const quizHistory = StorageManager.getQuizHistory();

    let html = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 1000px; margin: 0 auto;">
        
        <!-- Header -->
        <div class="card-panel">
          <span class="welcome-badge"><i class="fa-solid fa-chart-line"></i> Continuous Performance Tracking</span>
          <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
            Aspirant Progress & Comprehensive Analytics
          </h2>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">
            Real-time calculations derived strictly from your stored practice activity, mock exams, games, and mistake resolutions.
          </p>
        </div>

        <!-- 4 KPI Metrics -->
        <div class="kpi-grid">
          <div class="kpi-card">
            <span class="kpi-title">Total Questions Attempted</span>
            <div class="kpi-value">${stats.totalQuestionsAttempted}</div>
            <div class="kpi-footer">${stats.questionsAttemptedToday} attempted today</div>
          </div>

          <div class="kpi-card">
            <span class="kpi-title">Overall Accuracy</span>
            <div class="kpi-value" style="color: ${stats.overallAccuracy >= 70 ? 'var(--success)' : 'var(--accent-cyan)'};">${stats.overallAccuracy}%</div>
            <div class="kpi-footer">${stats.totalCorrect} correct answers</div>
          </div>

          <div class="kpi-card">
            <span class="kpi-title">Mock Exams Completed</span>
            <div class="kpi-value">${stats.mockExamsCount}</div>
            <div class="kpi-footer">${mockHistory.length > 0 ? `Latest: ${mockHistory[0].marksScored} marks` : 'None taken'}</div>
          </div>

          <div class="kpi-card">
            <span class="kpi-title">Study Streak</span>
            <div class="kpi-value" style="color: var(--warning);">${stats.streak}</div>
            <div class="kpi-footer">consecutive active days</div>
          </div>
        </div>

        <!-- Subject Accuracy Matrix -->
        <div class="card-panel">
          <h3 class="card-panel-title">
            <i class="fa-solid fa-layer-group" style="color: var(--accent-cyan);"></i>
            Subject-Wise Accuracy & Completion Matrix
          </h3>

          <div style="display: flex; flex-direction: column; gap: 0.85rem; margin-top: 1rem;">
            ${Object.values(stats.subjectStats).map(s => `
              <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 0.85rem 1rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
                  <span style="font-weight: 600; color: #fff; font-size: 0.9rem;">
                    <span class="subject-badge-pill" style="color: ${s.color}; border: 1px solid ${s.color}44; margin-right: 0.5rem;">${s.code}</span>
                    ${s.name}
                  </span>
                  <span style="font-family: var(--font-mono); font-weight: 700; color: ${s.accuracy >= 70 ? 'var(--success)' : s.attempted > 0 ? 'var(--accent-cyan)' : 'var(--text-muted)'};">
                    ${s.attempted > 0 ? s.accuracy + '%' : '0%'}
                  </span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width: ${s.accuracy}%; background: ${s.color};"></div>
                </div>
                <div class="progress-meta-text" style="margin-top: 0.35rem;">
                  <span>Attempted: ${s.attempted} questions</span>
                  <span>Correct: ${s.correct} questions</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>

        <!-- Gaming & Spaced Repetition Stats -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
          
          <div class="card-panel">
            <h3 class="card-panel-title">
              <i class="fa-solid fa-gamepad" style="color: var(--purple);"></i>
              Game Arena High Scores
            </h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem;">
              <div style="display: flex; justify-content: space-between; padding: 0.75rem; background: var(--bg-secondary); border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle);">
                <span>Formula Challenge</span>
                <strong style="color: var(--accent-cyan);">${gameScores.formulaChallenge?.highScore || 0} pts</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.75rem; background: var(--bg-secondary); border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle);">
                <span>Component Match</span>
                <strong style="color: var(--success);">${gameScores.componentMatch?.highScore || 0} pts</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.75rem; background: var(--bg-secondary); border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle);">
                <span>Circuit Quiz</span>
                <strong style="color: var(--warning);">${gameScores.circuitQuiz?.highScore || 0} pts</strong>
              </div>
            </div>
          </div>

          <div class="card-panel">
            <h3 class="card-panel-title">
              <i class="fa-solid fa-layer-group" style="color: var(--accent-cyan);"></i>
              Retention & Spaced Repetition
            </h3>
            <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem;">
              <div style="display: flex; justify-content: space-between; padding: 0.75rem; background: var(--bg-secondary); border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle);">
                <span>Flashcards Mastered</span>
                <strong style="color: var(--success);">${stats.totalCardsReviewed} cards</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.75rem; background: var(--bg-secondary); border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle);">
                <span>Due Today</span>
                <strong style="color: var(--warning);">${stats.cardsDueToday} cards</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding: 0.75rem; background: var(--bg-secondary); border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle);">
                <span>Total Mistakes Cleared</span>
                <strong style="color: var(--accent-cyan);">${stats.totalMistakes - stats.unresolvedMistakes} / ${stats.totalMistakes}</strong>
              </div>
            </div>
          </div>

        </div>

      </div>
    `;

    root.innerHTML = html;
  }
};
