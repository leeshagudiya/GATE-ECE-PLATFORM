/**
 * GATE ECE Learning Hub - Flashcard Studio Module
 * 3D flipping flashcards with spaced repetition scheduling, subject filtering,
 * know vs revise tracking, and keyboard navigation.
 */

const FlashcardsModule = {
  currentDeck: [],
  currentIndex: 0,
  isFlipped: false,
  filterSubjectId: "all",
  showRevisionOnly: false,

  init() {
    this.applyFilter();
  },

  filterBySubject(subjectId) {
    this.filterSubjectId = subjectId;
    this.showRevisionOnly = false;
    this.applyFilter();
  },

  applyFilter() {
    if (typeof GATE_FLASHCARDS === "undefined") return;

    const progress = StorageManager.getFlashcardProgress();
    const today = new Date().toISOString().split("T")[0];

    let cards = GATE_FLASHCARDS.filter(c => {
      if (this.filterSubjectId !== "all" && c.subjectId !== this.filterSubjectId) return false;
      if (this.showRevisionOnly) {
        const p = progress[c.id];
        return p && (p.status === "revise" || (p.nextReviewDate && p.nextReviewDate <= today));
      }
      return true;
    });

    this.currentDeck = cards;
    this.currentIndex = 0;
    this.isFlipped = false;
    this.render();
  },

  render() {
    const root = document.getElementById("flashcardsModuleRoot");
    if (!root) return;

    let subjectOptions = '<option value="all">All Subjects Deck</option>';
    if (typeof GATE_SUBJECTS !== "undefined") {
      GATE_SUBJECTS.forEach(s => {
        subjectOptions += `<option value="${s.id}" ${s.id === this.filterSubjectId ? "selected" : ""}>${s.name} (${s.code})</option>`;
      });
    }

    const progress = StorageManager.getFlashcardProgress();
    const totalDeck = this.currentDeck.length;

    // Deck stats
    let knownCount = 0;
    let reviseCount = 0;
    this.currentDeck.forEach(c => {
      const p = progress[c.id];
      if (p) {
        if (p.status === "known") knownCount++;
        if (p.status === "revise") reviseCount++;
      }
    });

    if (totalDeck === 0) {
      root.innerHTML = `
        <div style="max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
          <div class="card-panel">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
              <div>
                <span class="welcome-badge"><i class="fa-solid fa-layer-group"></i> Active Recall</span>
                <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                  Flashcard Studio
                </h2>
              </div>
              <div style="display: flex; gap: 0.75rem;">
                <select id="fcSubjectFilterSelect" class="btn-secondary" style="padding: 0.5rem 0.85rem; border-radius: var(--border-radius-sm);">
                  ${subjectOptions}
                </select>
              </div>
            </div>
          </div>

          <div class="empty-state">
            <div class="empty-state-icon"><i class="fa-solid fa-layer-group"></i></div>
            <h3 class="empty-state-title">No flashcards found</h3>
            <p class="empty-state-text">
              ${this.showRevisionOnly ? "You have no flashcards pending revision in this subject! Good work." : "No cards match the current subject filter."}
            </p>
            <button class="btn btn-primary" id="btnResetFcFilter">
              <i class="fa-solid fa-rotate-left"></i> View All Flashcards
            </button>
          </div>
        </div>
      `;

      this.bindEmptyEvents();
      return;
    }

    const card = this.currentDeck[this.currentIndex];
    const sub = typeof GATE_SUBJECTS !== "undefined" ? GATE_SUBJECTS.find(s => s.id === card.subjectId) : null;
    const cardStatus = progress[card.id] ? progress[card.id].status : "unreviewed";

    let statusBadge = "";
    if (cardStatus === "known") {
      statusBadge = '<span class="badge" style="background: var(--success-bg); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3); font-size: 0.72rem; padding: 2px 7px; border-radius: 4px;">Mastered</span>';
    } else if (cardStatus === "revise") {
      statusBadge = '<span class="badge" style="background: var(--warning-bg); color: var(--warning); border: 1px solid rgba(245, 158, 11, 0.3); font-size: 0.72rem; padding: 2px 7px; border-radius: 4px;">Needs Spaced Review</span>';
    }

    let html = `
      <div style="max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Header & Filter Bar -->
        <div class="card-panel">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="welcome-badge"><i class="fa-solid fa-layer-group"></i> Active Recall</span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                Flashcard Studio
              </h2>
            </div>
            
            <div style="display: flex; gap: 0.65rem; align-items: center; flex-wrap: wrap;">
              <select id="fcSubjectFilterSelect" class="btn-secondary" style="padding: 0.5rem 0.85rem; border-radius: var(--border-radius-sm); font-size: 0.85rem;">
                ${subjectOptions}
              </select>
              <button class="btn btn-sm ${this.showRevisionOnly ? 'btn-primary' : 'btn-secondary'}" id="btnToggleRevisionQueue">
                <i class="fa-solid fa-bell"></i> ${this.showRevisionOnly ? 'All Cards' : 'Due for Revision'}
              </button>
            </div>
          </div>

          <!-- Progress Bar & Deck Counts -->
          <div style="margin-top: 1rem;">
            <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.4rem;">
              <span>Card <strong>${this.currentIndex + 1}</strong> of <strong>${totalDeck}</strong></span>
              <span>
                <strong style="color: var(--success);">${knownCount}</strong> Mastered &bull; 
                <strong style="color: var(--warning);">${reviseCount}</strong> Needs Review
              </span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${((this.currentIndex + 1) / totalDeck) * 100}%; background: var(--accent-cyan);"></div>
            </div>
          </div>
        </div>

        <!-- 3D Flashcard Stage -->
        <div class="flashcard-stage">
          <div class="flashcard-inner ${this.isFlipped ? 'is-flipped' : ''}" id="flashcardElement" title="Click or press Space to flip">
            
            <!-- Front Face -->
            <div class="flashcard-face flashcard-front">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                  <span class="subject-badge-pill" style="color: ${sub ? sub.color : 'var(--accent-cyan)'}; border: 1px solid ${sub ? sub.color + '44' : 'var(--border-medium)'};">
                    ${sub ? sub.code : 'ECE'}
                  </span>
                  <span style="font-size: 0.8rem; color: var(--text-secondary); font-weight: 600;">${sub ? sub.name : 'Concept'}</span>
                </div>
                ${statusBadge}
              </div>

              <div class="flashcard-body-text">
                ${card.front}
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 0.75rem; font-size: 0.78rem; color: var(--text-muted);">
                <span><i class="fa-solid fa-tags"></i> ${(card.tags || []).join(", ")}</span>
                <span><i class="fa-solid fa-repeat"></i> Click or press <strong>Space</strong> to Flip</span>
              </div>
            </div>

            <!-- Back Face -->
            <div class="flashcard-face flashcard-back">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--accent-cyan); font-weight: 700;">
                  <i class="fa-solid fa-lightbulb"></i> Derivation & Core Formula
                </span>
                ${statusBadge}
              </div>

              <div class="flashcard-body-text" style="font-family: var(--font-mono); font-size: 0.95rem; text-align: left; justify-content: flex-start;">
                ${card.back}
              </div>

              <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 0.75rem; font-size: 0.78rem; color: var(--text-muted);">
                <span><i class="fa-solid fa-circle-check"></i> Standard GATE Reference</span>
                <span><i class="fa-solid fa-repeat"></i> Click to Flip Front</span>
              </div>
            </div>

          </div>
        </div>

        <!-- Navigation & Mastery Action Controls -->
        <div style="display: flex; justify-content: space-between; align-items: center; max-width: 680px; width: 100%; margin: 0 auto; gap: 1rem;">
          
          <button class="btn btn-secondary" id="btnPrevCard" ${this.currentIndex === 0 ? 'disabled style="opacity: 0.5;"' : ''}>
            <i class="fa-solid fa-arrow-left"></i> Previous
          </button>

          <!-- Middle Know / Revise spaced repetition buttons -->
          <div style="display: flex; gap: 0.75rem;">
            <button class="btn btn-sm" id="btnMarkRevise" style="background: var(--warning-bg); color: var(--warning); border: 1px solid rgba(245, 158, 11, 0.4);">
              <i class="fa-solid fa-rotate"></i> Revise (1 Day)
            </button>
            <button class="btn btn-sm btn-primary" id="btnMarkKnown" style="background: linear-gradient(135deg, #10b981, #059669); border-color: #10b981;">
              <i class="fa-solid fa-check-double"></i> Mastered (3 Days)
            </button>
          </div>

          <button class="btn btn-secondary" id="btnNextCard" ${this.currentIndex >= totalDeck - 1 ? 'disabled style="opacity: 0.5;"' : ''}>
            Next <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>

      </div>
    `;

    root.innerHTML = html;
    this.bindEvents();
  },

  bindEvents() {
    const cardEl = document.getElementById("flashcardElement");
    if (cardEl) {
      cardEl.addEventListener("click", () => {
        this.isFlipped = !this.isFlipped;
        cardEl.classList.toggle("is-flipped", this.isFlipped);
      });
    }

    // Previous & Next Card
    const btnPrev = document.getElementById("btnPrevCard");
    const btnNext = document.getElementById("btnNextCard");
    if (btnPrev) {
      btnPrev.addEventListener("click", () => {
        if (this.currentIndex > 0) {
          this.currentIndex--;
          this.isFlipped = false;
          this.render();
        }
      });
    }
    if (btnNext) {
      btnNext.addEventListener("click", () => {
        if (this.currentIndex < this.currentDeck.length - 1) {
          this.currentIndex++;
          this.isFlipped = false;
          this.render();
        }
      });
    }

    // Spaced repetition action: Needs Revision (1 day)
    const btnRevise = document.getElementById("btnMarkRevise");
    if (btnRevise) {
      btnRevise.addEventListener("click", () => {
        const card = this.currentDeck[this.currentIndex];
        StorageManager.saveFlashcardProgress(card.id, "revise", 1);
        if (this.currentIndex < this.currentDeck.length - 1) {
          this.currentIndex++;
          this.isFlipped = false;
        }
        this.render();
      });
    }

    // Spaced repetition action: Mastered (3 days)
    const btnKnown = document.getElementById("btnMarkKnown");
    if (btnKnown) {
      btnKnown.addEventListener("click", () => {
        const card = this.currentDeck[this.currentIndex];
        StorageManager.saveFlashcardProgress(card.id, "known", 3);
        if (this.currentIndex < this.currentDeck.length - 1) {
          this.currentIndex++;
          this.isFlipped = false;
        }
        this.render();
      });
    }

    // Subject Filter Change
    const filterSelect = document.getElementById("fcSubjectFilterSelect");
    if (filterSelect) {
      filterSelect.addEventListener("change", (e) => {
        this.filterSubjectId = e.target.value;
        this.applyFilter();
      });
    }

    // Toggle Revision Queue
    const btnToggleRev = document.getElementById("btnToggleRevisionQueue");
    if (btnToggleRev) {
      btnToggleRev.addEventListener("click", () => {
        this.showRevisionOnly = !this.showRevisionOnly;
        this.applyFilter();
      });
    }

    // Keyboard listener (bound once)
    if (!this._hasKeyboardListener) {
      this._hasKeyboardListener = true;
      document.addEventListener("keydown", (e) => {
        // Only active if flashcard view is active
        if (App.currentView !== "flashcards") return;
        if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") return;

        if (e.code === "Space") {
          e.preventDefault();
          this.isFlipped = !this.isFlipped;
          const el = document.getElementById("flashcardElement");
          if (el) el.classList.toggle("is-flipped", this.isFlipped);
        } else if (e.key === "ArrowLeft") {
          if (this.currentIndex > 0) {
            this.currentIndex--;
            this.isFlipped = false;
            this.render();
          }
        } else if (e.key === "ArrowRight") {
          if (this.currentIndex < this.currentDeck.length - 1) {
            this.currentIndex++;
            this.isFlipped = false;
            this.render();
          }
        } else if (e.key === "1") {
          const card = this.currentDeck[this.currentIndex];
          if (card) {
            StorageManager.saveFlashcardProgress(card.id, "revise", 1);
            if (this.currentIndex < this.currentDeck.length - 1) this.currentIndex++;
            this.isFlipped = false;
            this.render();
          }
        } else if (e.key === "2") {
          const card = this.currentDeck[this.currentIndex];
          if (card) {
            StorageManager.saveFlashcardProgress(card.id, "known", 3);
            if (this.currentIndex < this.currentDeck.length - 1) this.currentIndex++;
            this.isFlipped = false;
            this.render();
          }
        }
      });
    }
  },

  bindEmptyEvents() {
    const btnReset = document.getElementById("btnResetFcFilter");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        this.filterSubjectId = "all";
        this.showRevisionOnly = false;
        this.applyFilter();
      });
    }
    const filterSelect = document.getElementById("fcSubjectFilterSelect");
    if (filterSelect) {
      filterSelect.addEventListener("change", (e) => {
        this.filterSubjectId = e.target.value;
        this.applyFilter();
      });
    }
  }
};
