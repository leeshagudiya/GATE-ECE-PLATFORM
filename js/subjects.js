/**
 * GATE ECE Learning Hub - Subject Explorer Module
 * Renders all 10 GATE ECE subjects with syllabus breakdowns, weightages,
 * topic exploration, and direct launch triggers into Quizzes, Flashcards, and Formulas.
 */

const SubjectExplorer = {
  activeSubjectId: null,

  init() {
    this.render();
  },

  render() {
    const root = document.getElementById("subjectsModuleRoot");
    if (!root || typeof GATE_SUBJECTS === "undefined") return;

    const stats = StorageManager.getAggregatedStats();

    let html = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Header & Filter Bar -->
        <div class="card-panel">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="welcome-badge"><i class="fa-solid fa-graduation-cap"></i> GATE ECE Syllabus</span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                Official ECE Subject Explorer
              </h2>
              <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 650px;">
                Explore all 10 core areas in the GATE Electronics & Communication syllabus. Inspect topic weightages, study subtopics, and launch targeted diagnostic drills.
              </p>
            </div>
            
            <div style="display: flex; gap: 0.75rem; align-items: center;">
              <input type="text" id="subjectSearchInput" placeholder="Search subjects or topics..." 
                style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); padding: 0.55rem 1rem; border-radius: var(--border-radius-md); color: #fff; font-size: 0.88rem; width: 240px;">
            </div>
          </div>
        </div>

        <!-- Subjects Grid -->
        <div class="kpi-grid" style="grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));" id="subjectsCardGrid">
    `;

    GATE_SUBJECTS.forEach(sub => {
      const sStats = stats.subjectStats[sub.id] || { attempted: 0, correct: 0, accuracy: 0 };
      const topicsCount = sub.topics ? sub.topics.length : 0;
      
      html += `
        <div class="kpi-card subject-card" data-subject-id="${sub.id}" style="cursor: pointer; border-left: 4px solid ${sub.color};">
          <div class="kpi-card-header">
            <div style="display: flex; align-items: center; gap: 0.65rem;">
              <div class="kpi-icon-bubble" style="background: ${sub.color}22; color: ${sub.color}; border: 1px solid ${sub.color}55;">
                <i class="fa-solid ${sub.icon}"></i>
              </div>
              <div>
                <span class="subject-badge-pill" style="color: ${sub.color}; border: 1px solid ${sub.color}44;">${sub.code}</span>
                <span style="font-size: 0.72rem; color: var(--text-muted); margin-left: 0.35rem;">${sub.weightage}</span>
              </div>
            </div>
            <span style="font-size: 0.78rem; font-weight: 700; color: ${sStats.accuracy >= 70 ? 'var(--success)' : sStats.attempted > 0 ? 'var(--accent-cyan)' : 'var(--text-muted)'};">
              ${sStats.attempted > 0 ? sStats.accuracy + '% Acc' : 'Not started'}
            </span>
          </div>

          <div style="margin-top: 0.25rem;">
            <h3 style="font-family: var(--font-heading); font-size: 1.15rem; color: #fff; margin-bottom: 0.35rem;">
              ${sub.name}
            </h3>
            <p style="font-size: 0.82rem; color: var(--text-secondary); line-height: 1.45; min-height: 48px;">
              ${sub.description}
            </p>
          </div>

          <!-- Progress -->
          <div style="margin: 0.5rem 0 0.25rem;">
            <div class="progress-track">
              <div class="progress-fill" style="width: ${sStats.accuracy}%; background: ${sub.color};"></div>
            </div>
            <div class="progress-meta-text" style="margin-top: 0.35rem;">
              <span>${topicsCount} Core Topics</span>
              <span>${sStats.attempted} questions solved</span>
            </div>
          </div>

          <!-- Card Actions -->
          <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem; border-top: 1px solid var(--border-subtle); padding-top: 0.75rem;">
            <button class="btn btn-sm btn-secondary btn-subject-details" data-id="${sub.id}" style="flex: 1;">
              <i class="fa-solid fa-list-check"></i> View Topics
            </button>
            <button class="btn btn-sm btn-primary btn-subject-quiz" data-id="${sub.id}" style="flex: 1;">
              <i class="fa-solid fa-play"></i> Practice Drill
            </button>
          </div>
        </div>
      `;
    });

    html += `
        </div>
      </div>

      <!-- Subject Detail Modal -->
      <div class="modal-overlay" id="subjectDetailModal">
        <div class="modal-card" style="max-width: 700px;">
          <div class="modal-header">
            <h3 class="modal-title" id="subjectDetailModalTitle">Subject Topics</h3>
            <button class="modal-close" id="subjectDetailModalClose">&times;</button>
          </div>
          <div class="modal-body" id="subjectDetailModalBody">
            <!-- Topics loaded dynamically -->
          </div>
          <div class="modal-footer" id="subjectDetailModalFooter">
            <!-- Launch actions -->
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;
    this.bindEvents();
  },

  bindEvents() {
    const root = document.getElementById("subjectsModuleRoot");
    if (!root) return;

    // View topics details modal
    root.querySelectorAll(".btn-subject-details").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const subjectId = btn.getAttribute("data-id");
        this.openSubjectModal(subjectId);
      });
    });

    // Practice drill button -> opens quiz directly for that subject
    root.querySelectorAll(".btn-subject-quiz").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const subjectId = btn.getAttribute("data-id");
        this.launchQuizForSubject(subjectId);
      });
    });

    // Clicking anywhere on card
    root.querySelectorAll(".subject-card").forEach(card => {
      card.addEventListener("click", () => {
        const subjectId = card.getAttribute("data-subject-id");
        this.openSubjectModal(subjectId);
      });
    });

    // Search filter
    const searchInput = document.getElementById("subjectSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        const query = e.target.value.toLowerCase().trim();
        document.querySelectorAll(".subject-card").forEach(card => {
          const text = card.textContent.toLowerCase();
          if (text.includes(query)) {
            card.style.display = "flex";
          } else {
            card.style.display = "none";
          }
        });
      });
    }

    // Modal close
    const modalClose = document.getElementById("subjectDetailModalClose");
    const modalOverlay = document.getElementById("subjectDetailModal");
    if (modalClose && modalOverlay) {
      modalClose.addEventListener("click", () => {
        modalOverlay.classList.remove("active");
      });
    }
  },

  openSubjectModal(subjectId) {
    const sub = GATE_SUBJECTS.find(s => s.id === subjectId);
    if (!sub) return;

    this.activeSubjectId = subjectId;
    const modal = document.getElementById("subjectDetailModal");
    const titleEl = document.getElementById("subjectDetailModalTitle");
    const bodyEl = document.getElementById("subjectDetailModalBody");
    const footerEl = document.getElementById("subjectDetailModalFooter");

    titleEl.innerHTML = `
      <span style="color: ${sub.color};"><i class="fa-solid ${sub.icon}"></i> ${sub.name}</span>
      <span style="font-size: 0.75rem; color: var(--text-muted); margin-left: 0.5rem;">(${sub.weightage})</span>
    `;

    let bodyHtml = `
      <div style="margin-bottom: 1.25rem;">
        <p style="font-size: 0.88rem; color: var(--text-secondary);">${sub.description}</p>
      </div>
      <h4 style="color: #fff; font-size: 0.95rem; margin-bottom: 0.75rem; display: flex; align-items: center; gap: 0.5rem;">
        <i class="fa-solid fa-list" style="color: var(--accent-cyan);"></i> GATE Syllabus Topic Breakdown
      </h4>
      <div style="display: flex; flex-direction: column; gap: 0.75rem;">
    `;

    sub.topics.forEach((topic, idx) => {
      bodyHtml += `
        <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 0.85rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <strong style="color: #fff; font-size: 0.9rem;">${idx + 1}. ${topic.name}</strong>
            <button class="btn btn-sm btn-secondary btn-topic-quiz" data-subject="${sub.id}" data-topic="${topic.id}" style="padding: 0.25rem 0.65rem; font-size: 0.75rem;">
              <i class="fa-solid fa-crosshairs"></i> Drill Topic
            </button>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.35rem;">
            ${topic.subtopics.map(st => `<span style="font-size: 0.72rem; padding: 2px 7px; background: var(--bg-surface); border-radius: 4px; color: var(--text-secondary);">${st}</span>`).join("")}
          </div>
        </div>
      `;
    });

    bodyHtml += `</div>`;
    bodyEl.innerHTML = bodyHtml;

    // Hook topic drill buttons
    bodyEl.querySelectorAll(".btn-topic-quiz").forEach(btn => {
      btn.addEventListener("click", () => {
        const sId = btn.getAttribute("data-subject");
        const tId = btn.getAttribute("data-topic");
        modal.classList.remove("active");
        this.launchQuizForSubject(sId, tId);
      });
    });

    footerEl.innerHTML = `
      <button class="btn btn-secondary btn-sm" id="btnLaunchFlashcardsForSubject">
        <i class="fa-solid fa-layer-group"></i> Study Flashcards
      </button>
      <button class="btn btn-primary btn-sm" id="btnLaunchQuizForSubject">
        <i class="fa-solid fa-play"></i> Start 5-Question Drill
      </button>
    `;

    document.getElementById("btnLaunchQuizForSubject").addEventListener("click", () => {
      modal.classList.remove("active");
      this.launchQuizForSubject(sub.id);
    });

    document.getElementById("btnLaunchFlashcardsForSubject").addEventListener("click", () => {
      modal.classList.remove("active");
      window.location.hash = "#flashcards";
      if (typeof FlashcardsModule !== "undefined") {
        FlashcardsModule.filterBySubject(sub.id);
      }
    });

    modal.classList.add("active");
  },

  launchQuizForSubject(subjectId, topicId = null) {
    window.location.hash = "#quizzes";
    if (typeof QuizZone !== "undefined") {
      QuizZone.configureAndStart({
        subjectId,
        topicId,
        questionCount: 5
      });
    }
  }
};
