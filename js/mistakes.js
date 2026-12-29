/**
 * GATE ECE Learning Hub - Mistake Notebook Module
 * Tracks student errors, displays questions, chosen vs correct answers,
 * full derivations, retry workflow, and resolved status toggles.
 */

const MistakeNotebook = {
  filterSubject: "all",
  filterStatus: "unresolved", // "all", "unresolved", "resolved"
  searchQuery: "",

  init() {
    this.render();
  },

  render() {
    const root = document.getElementById("mistakesModuleRoot");
    if (!root) return;

    const allMistakes = StorageManager.getMistakes();
    
    // Filter mistakes
    const filteredMistakes = allMistakes.filter(m => {
      if (this.filterSubject !== "all" && m.subjectId !== this.filterSubject) return false;
      if (this.filterStatus === "unresolved" && m.resolved) return false;
      if (this.filterStatus === "resolved" && !m.resolved) return false;

      if (this.searchQuery) {
        const q = typeof GATE_QUESTIONS !== "undefined" ? GATE_QUESTIONS.find(item => item.id === m.questionId) : null;
        if (q && !q.questionText.toLowerCase().includes(this.searchQuery)) return false;
      }
      return true;
    });

    const unresolvedCount = allMistakes.filter(m => !m.resolved).length;
    const resolvedCount = allMistakes.filter(m => m.resolved).length;

    let subjectOptions = '<option value="all">All Subjects</option>';
    if (typeof GATE_SUBJECTS !== "undefined") {
      GATE_SUBJECTS.forEach(s => {
        subjectOptions += `<option value="${s.id}" ${s.id === this.filterSubject ? "selected" : ""}>${s.name}</option>`;
      });
    }

    let html = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Header & Action Bar -->
        <div class="card-panel">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="welcome-badge" style="background: var(--danger-bg); color: var(--danger); border-color: rgba(239, 68, 68, 0.3);">
                <i class="fa-solid fa-book-bookmark"></i> Error Log & Concept Healing
              </span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                Mistake Notebook
              </h2>
              <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 650px;">
                Review and resolve questions you answered incorrectly during quizzes and mocks. Fixing recurring errors is the fastest way to raise your GATE percentile.
              </p>
            </div>

            <!-- Quick Practice Action -->
            <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
              ${unresolvedCount > 0 ? `
                <button class="btn btn-primary" id="btnPracticeUnresolved">
                  <i class="fa-solid fa-bolt"></i> Practice All Unresolved (${unresolvedCount})
                </button>
              ` : ''}
            </div>
          </div>

          <!-- Filter Toolbar -->
          <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; margin-top: 1.25rem; border-top: 1px solid var(--border-subtle); padding-top: 1rem;">
            
            <!-- Status Tabs -->
            <div style="display: flex; gap: 0.35rem; background: var(--bg-secondary); padding: 0.25rem; border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle);">
              <button class="btn btn-sm ${this.filterStatus === 'unresolved' ? 'btn-primary' : 'btn-secondary'}" data-status="unresolved">
                Unresolved (${unresolvedCount})
              </button>
              <button class="btn btn-sm ${this.filterStatus === 'resolved' ? 'btn-primary' : 'btn-secondary'}" data-status="resolved">
                Resolved (${resolvedCount})
              </button>
              <button class="btn btn-sm ${this.filterStatus === 'all' ? 'btn-primary' : 'btn-secondary'}" data-status="all">
                All Errors (${allMistakes.length})
              </button>
            </div>

            <!-- Subject Filter -->
            <select id="mistakeSubjectFilter" class="btn-secondary" style="padding: 0.45rem 0.85rem; border-radius: var(--border-radius-sm); font-size: 0.82rem;">
              ${subjectOptions}
            </select>

            <!-- Search input -->
            <input type="text" id="mistakeSearchInput" value="${this.searchQuery}" placeholder="Search within mistakes..." 
              style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); padding: 0.45rem 0.85rem; border-radius: var(--border-radius-sm); color: #fff; font-size: 0.82rem; min-width: 200px; flex: 1;">
          </div>
        </div>

        <!-- Mistakes List or Empty State -->
        <div id="mistakesListContainer" style="display: flex; flex-direction: column; gap: 1.25rem;">
    `;

    if (filteredMistakes.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-state-icon" style="color: var(--success);"><i class="fa-solid fa-circle-check"></i></div>
          <h3 class="empty-state-title">
            ${this.filterStatus === 'unresolved' && allMistakes.length > 0 ? "All mistakes in this category are resolved!" : "No errors recorded here"}
          </h3>
          <p class="empty-state-text">
            ${allMistakes.length === 0 
              ? "Any questions you miss during practice quizzes or mock tests will automatically appear here for step-by-step revision." 
              : "Try switching filters or search terms to inspect other mistake records."}
          </p>
          <a href="#quizzes" class="btn btn-primary btn-sm">
            <i class="fa-solid fa-play"></i> Attempt Practice Quiz
          </a>
        </div>
      `;
    } else {
      filteredMistakes.forEach((m, idx) => {
        const q = typeof GATE_QUESTIONS !== "undefined" ? GATE_QUESTIONS.find(item => item.id === m.questionId) : null;
        const sub = q && typeof GATE_SUBJECTS !== "undefined" ? GATE_SUBJECTS.find(s => s.id === q.subjectId) : null;
        const formattedDate = m.date ? new Date(m.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "Recent";

        html += `
          <div class="card-panel mistake-item-card" data-qid="${m.questionId}" style="border-left: 4px solid ${m.resolved ? 'var(--success)' : 'var(--danger)'};">
            
            <!-- Item Header -->
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span class="subject-badge-pill" style="color: ${sub ? sub.color : 'var(--accent-cyan)'}; border: 1px solid ${sub ? sub.color + '44' : 'var(--border-medium)'};">
                  ${sub ? sub.code : 'ECE'}
                </span>
                <span style="font-size: 0.82rem; font-weight: 600; color: #fff;">${sub ? sub.name : 'Engineering Core'}</span>
                <span style="font-size: 0.75rem; color: var(--text-muted);">&bull; Saved on ${formattedDate}</span>
              </div>

              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span style="font-size: 0.72rem; font-weight: 700; padding: 2px 7px; border-radius: 4px; background: ${m.resolved ? 'var(--success-bg)' : 'var(--danger-bg)'}; color: ${m.resolved ? 'var(--success)' : 'var(--danger)'}; border: 1px solid ${m.resolved ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'};">
                  ${m.resolved ? 'RESOLVED' : 'UNRESOLVED'}
                </span>
                <button class="btn btn-sm btn-secondary btn-toggle-resolve" data-qid="${m.questionId}" title="Toggle resolved status">
                  <i class="fa-solid ${m.resolved ? 'fa-rotate-left' : 'fa-check'}"></i> ${m.resolved ? 'Mark Unresolved' : 'Mark Resolved'}
                </button>
              </div>
            </div>

            <!-- Question Statement -->
            <div style="margin-bottom: 1rem;">
              <p style="font-size: 0.98rem; color: #fff; line-height: 1.55; font-weight: 500;">
                ${q ? q.questionText : "Question text unavailable."}
              </p>
            </div>

            <!-- Answer Comparison Row -->
            <div style="display: flex; gap: 1.5rem; background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 0.85rem 1.25rem; font-size: 0.88rem; flex-wrap: wrap;">
              <div>
                <span style="color: var(--text-muted); display: block; font-size: 0.75rem; text-transform: uppercase;">Your Attempted Answer</span>
                <strong style="color: var(--danger); font-family: var(--font-mono);">${m.userAnswer !== undefined && m.userAnswer !== "" ? m.userAnswer : "None"}</strong>
              </div>
              <div style="border-left: 1px solid var(--border-subtle); padding-left: 1.5rem;">
                <span style="color: var(--text-muted); display: block; font-size: 0.75rem; text-transform: uppercase;">Verified Correct Answer</span>
                <strong style="color: var(--success); font-family: var(--font-mono);">${q ? q.correctAnswer : "N/A"}</strong>
              </div>
              <div style="margin-left: auto; display: flex; align-items: center;">
                <button class="btn btn-sm btn-primary btn-retry-single-mistake" data-qid="${m.questionId}">
                  <i class="fa-solid fa-rotate-right"></i> Retry Question
                </button>
              </div>
            </div>

            <!-- Derivation & Explanation -->
            <div style="margin-top: 1rem; background: var(--bg-surface-hover); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-sm); padding: 1rem;">
              <strong style="color: var(--accent-cyan); font-size: 0.82rem; text-transform: uppercase; display: block; margin-bottom: 0.35rem;">
                <i class="fa-solid fa-graduation-cap"></i> Educational Solution & Concept Note:
              </strong>
              <div style="font-size: 0.85rem; color: #fff; line-height: 1.6; white-space: pre-line;">
                ${q ? q.explanation : "Detailed explanation not found."}
              </div>
            </div>

          </div>
        `;
      });
    }

    html += `
        </div>
      </div>
    `;

    root.innerHTML = html;
    this.bindEvents();
  },

  bindEvents() {
    const root = document.getElementById("mistakesModuleRoot");
    if (!root) return;

    // Status tabs
    root.querySelectorAll("button[data-status]").forEach(btn => {
      btn.addEventListener("click", () => {
        this.filterStatus = btn.getAttribute("data-status");
        this.render();
      });
    });

    // Subject Filter
    const subFilter = document.getElementById("mistakeSubjectFilter");
    if (subFilter) {
      subFilter.addEventListener("change", (e) => {
        this.filterSubject = e.target.value;
        this.render();
      });
    }

    // Search query
    const searchInput = document.getElementById("mistakeSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.render();
      });
    }

    // Toggle resolved
    root.querySelectorAll(".btn-toggle-resolve").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        const mistakes = StorageManager.getMistakes();
        const item = mistakes.find(m => m.questionId === qid);
        if (item) {
          StorageManager.markMistakeResolved(qid, !item.resolved);
          App.updateUserUI();
          this.render();
        }
      });
    });

    // Practice all unresolved
    const btnPracticeAll = document.getElementById("btnPracticeUnresolved");
    if (btnPracticeAll) {
      btnPracticeAll.addEventListener("click", () => {
        const unresolved = StorageManager.getMistakes().filter(m => !m.resolved);
        if (unresolved.length === 0) return;

        const questionIds = unresolved.map(m => m.questionId);
        const questionsToPractice = GATE_QUESTIONS.filter(q => questionIds.includes(q.id));

        window.location.hash = "#quizzes";
        if (typeof QuizZone !== "undefined") {
          QuizZone.session = {
            config: { feedbackMode: "immediate", timerMode: "none" },
            questions: questionsToPractice,
            currentIndex: 0,
            userAnswers: {},
            isSubmitted: {},
            startTime: Date.now(),
            timeRemainingSec: null
          };
          QuizZone.renderActiveQuestion();
        }
      });
    }

    // Retry single mistake
    root.querySelectorAll(".btn-retry-single-mistake").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        const q = GATE_QUESTIONS.find(item => item.id === qid);
        if (!q) return;

        window.location.hash = "#quizzes";
        if (typeof QuizZone !== "undefined") {
          QuizZone.session = {
            config: { feedbackMode: "immediate", timerMode: "none" },
            questions: [q],
            currentIndex: 0,
            userAnswers: {},
            isSubmitted: {},
            startTime: Date.now(),
            timeRemainingSec: null
          };
          QuizZone.renderActiveQuestion();
        }
      });
    });
  }
};
