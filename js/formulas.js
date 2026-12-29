/**
 * GATE ECE Learning Hub - Formula Arena Module
 * Searchable engineering formula directory with variables, condition constraints,
 * practical examples, and interactive recall practice drills.
 */

const FormulaArena = {
  activeSubject: "all",
  searchQuery: "",
  challengeSession: null,

  init() {
    this.render();
  },

  render() {
    const root = document.getElementById("formulasModuleRoot");
    if (!root || typeof GATE_FORMULAS === "undefined") return;

    const filtered = GATE_FORMULAS.filter(f => {
      if (this.activeSubject !== "all" && f.subjectId !== this.activeSubject) return false;
      if (this.searchQuery) {
        const q = this.searchQuery.toLowerCase();
        const text = `${f.name} ${f.expression} ${f.conditions} ${f.example}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    let subjectOptions = '<option value="all">All ECE Subjects</option>';
    if (typeof GATE_SUBJECTS !== "undefined") {
      GATE_SUBJECTS.forEach(s => {
        subjectOptions += `<option value="${s.id}" ${s.id === this.activeSubject ? "selected" : ""}>${s.name}</option>`;
      });
    }

    let html = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Header & Action Bar -->
        <div class="card-panel">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="welcome-badge"><i class="fa-solid fa-square-root-variable"></i> Quick Formula Reference</span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                GATE ECE Formula Arena
              </h2>
              <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 650px;">
                Verified equations, boundary constraints, variable definitions, and short numerical examples. Practice recall mode to reinforce critical relations before exam day.
              </p>
            </div>

            <div>
              <button class="btn btn-primary" id="btnLaunchFormulaRecall">
                <i class="fa-solid fa-bolt"></i> Test Formula Recall
              </button>
            </div>
          </div>

          <!-- Search & Filter Controls -->
          <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; margin-top: 1.25rem; border-top: 1px solid var(--border-subtle); padding-top: 1rem;">
            <select id="formulaSubjectSelect" class="btn-secondary" style="padding: 0.5rem 0.85rem; border-radius: var(--border-radius-sm); font-size: 0.85rem;">
              ${subjectOptions}
            </select>

            <input type="text" id="formulaSearchInput" value="${this.searchQuery}" placeholder="Search formulas, variables, conditions..." 
              style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); padding: 0.5rem 0.85rem; border-radius: var(--border-radius-sm); color: #fff; font-size: 0.85rem; min-width: 260px; flex: 1;">
          </div>
        </div>

        <!-- Formula Cards Container -->
        <div id="formulaCardsGrid" style="display: flex; flex-direction: column; gap: 1.25rem;">
    `;

    if (filtered.length === 0) {
      html += `
        <div class="empty-state">
          <div class="empty-state-icon"><i class="fa-solid fa-square-root-variable"></i></div>
          <h3 class="empty-state-title">No formulas match your criteria</h3>
          <p class="empty-state-text">Try resetting your subject filter or search keywords.</p>
        </div>
      `;
    } else {
      filtered.forEach(f => {
        const sub = typeof GATE_SUBJECTS !== "undefined" ? GATE_SUBJECTS.find(s => s.id === f.subjectId) : null;

        html += `
          <div class="card-panel formula-item-card" style="border-left: 4px solid ${sub ? sub.color : 'var(--accent-cyan)'};">
            
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem;">
              <span class="subject-name-tag">
                <span class="subject-badge-pill" style="color: ${sub ? sub.color : 'var(--accent-cyan)'}; border: 1px solid ${sub ? sub.color + '44' : 'var(--border-medium)'};">
                  ${sub ? sub.code : 'ECE'}
                </span>
                <span style="font-size: 0.85rem; font-weight: 600; color: #fff;">${sub ? sub.name : 'Engineering Core'}</span>
              </span>
              <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 600;">Verified Standard</span>
            </div>

            <h3 style="font-family: var(--font-heading); font-size: 1.2rem; color: #fff; margin-bottom: 0.75rem;">
              ${f.name}
            </h3>

            <!-- Mathematical Expression Banner -->
            <div style="background: var(--bg-secondary); border: 1px solid var(--border-medium); border-radius: var(--border-radius-md); padding: 1.25rem; margin-bottom: 1rem; text-align: center;">
              <div style="font-family: var(--font-mono); font-size: 1.25rem; font-weight: 600; color: var(--accent-cyan); letter-spacing: 0.02em;">
                ${f.expression}
              </div>
            </div>

            <!-- Variables & Definitions -->
            <div style="margin-bottom: 0.85rem;">
              <strong style="color: #fff; font-size: 0.82rem; text-transform: uppercase; display: block; margin-bottom: 0.35rem;">
                <i class="fa-solid fa-code"></i> Variable Definitions:
              </strong>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.4rem; font-size: 0.82rem;">
                ${f.variables.map(v => `
                  <div style="background: var(--bg-surface-hover); padding: 0.4rem 0.65rem; border-radius: 4px; border: 1px solid var(--border-subtle); color: var(--text-secondary);">
                    <strong style="color: #fff; font-family: var(--font-mono);">${v.sym}</strong>: ${v.desc}
                  </div>
                `).join("")}
              </div>
            </div>

            <!-- Conditions for Use -->
            <div style="margin-bottom: 0.85rem; font-size: 0.82rem; color: var(--text-secondary);">
              <strong style="color: var(--warning);"><i class="fa-solid fa-triangle-exclamation"></i> Conditions:</strong> ${f.conditions}
            </div>

            <!-- Short Example -->
            <div style="background: rgba(0, 229, 255, 0.05); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-sm); padding: 0.75rem 1rem; font-size: 0.82rem; color: #fff;">
              <strong style="color: var(--accent-cyan);"><i class="fa-solid fa-calculator"></i> Quick Example:</strong> ${f.example}
            </div>

          </div>
        `;
      });
    }

    html += `
        </div>
      </div>

      <!-- Formula Recall Practice Modal -->
      <div class="modal-overlay" id="formulaRecallModal">
        <div class="modal-card" style="max-width: 650px;">
          <div class="modal-header">
            <h3 class="modal-title" id="recallModalTitle">Formula Recall Drill</h3>
            <button class="modal-close" id="recallModalClose">&times;</button>
          </div>
          <div class="modal-body" id="recallModalBody">
            <!-- Loaded dynamically -->
          </div>
          <div class="modal-footer" id="recallModalFooter">
            <!-- Buttons -->
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;
    this.bindEvents();
  },

  bindEvents() {
    const subSelect = document.getElementById("formulaSubjectSelect");
    if (subSelect) {
      subSelect.addEventListener("change", (e) => {
        this.activeSubject = e.target.value;
        this.render();
      });
    }

    const searchInput = document.getElementById("formulaSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value;
        this.render();
      });
    }

    const btnRecall = document.getElementById("btnLaunchFormulaRecall");
    if (btnRecall) {
      btnRecall.addEventListener("click", () => this.startRecallDrill());
    }

    const modalClose = document.getElementById("recallModalClose");
    const modal = document.getElementById("formulaRecallModal");
    if (modalClose && modal) {
      modalClose.addEventListener("click", () => modal.classList.remove("active"));
    }
  },

  // Formula Recall Challenge Drill
  startRecallDrill() {
    if (typeof GATE_FORMULAS === "undefined" || GATE_FORMULAS.length === 0) return;

    const modal = document.getElementById("formulaRecallModal");
    const titleEl = document.getElementById("recallModalTitle");
    const bodyEl = document.getElementById("recallModalBody");
    const footerEl = document.getElementById("recallModalFooter");

    // Pick a random formula
    const randFormula = GATE_FORMULAS[Math.floor(Math.random() * GATE_FORMULAS.length)];
    const sub = GATE_SUBJECTS.find(s => s.id === randFormula.subjectId);

    // Create 3 decoy expressions for multiple choice formula recall
    const decoys = GATE_FORMULAS.filter(f => f.id !== randFormula.id).slice(0, 3).map(f => f.expression);
    const options = [...decoys, randFormula.expression].sort(() => 0.5 - Math.random());

    titleEl.textContent = "Recall Challenge: " + (sub ? sub.name : "ECE");

    bodyEl.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div>
          <span style="font-size: 0.78rem; color: var(--accent-cyan); text-transform: uppercase; font-weight: 700;">Formula to Recall</span>
          <h3 style="color: #fff; font-size: 1.2rem; margin-top: 0.25rem;">${randFormula.name}</h3>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.35rem;">
            ${randFormula.conditions}
          </p>
        </div>

        <strong style="color: #fff; font-size: 0.9rem;">Select the exact mathematical relation:</strong>

        <div style="display: flex; flex-direction: column; gap: 0.65rem;" id="recallOptionsList">
          ${options.map((opt, i) => `
            <button class="btn btn-secondary btn-recall-opt" data-expr="${encodeURIComponent(opt)}" style="text-align: left; justify-content: flex-start; padding: 0.85rem 1rem; font-family: var(--font-mono); font-size: 0.95rem;">
              <span style="color: var(--accent-cyan); font-weight: 700; margin-right: 0.5rem;">${String.fromCharCode(65 + i)}.</span>
              ${opt}
            </button>
          `).join("")}
        </div>

        <div id="recallFeedback" style="display: none; padding: 0.85rem; border-radius: var(--border-radius-sm); font-size: 0.88rem; line-height: 1.5;"></div>
      </div>
    `;

    footerEl.innerHTML = `
      <button class="btn btn-secondary btn-sm" id="btnCancelRecall">Close</button>
      <button class="btn btn-primary btn-sm" id="btnNextRecall">Next Formula Challenge</button>
    `;

    document.getElementById("btnCancelRecall").addEventListener("click", () => {
      modal.classList.remove("active");
    });

    document.getElementById("btnNextRecall").addEventListener("click", () => {
      this.startRecallDrill();
    });

    // Check option click
    bodyEl.querySelectorAll(".btn-recall-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        const chosen = decodeURIComponent(btn.getAttribute("data-expr"));
        const feedback = document.getElementById("recallFeedback");
        const isMatch = chosen.trim() === randFormula.expression.trim();

        feedback.style.display = "block";
        if (isMatch) {
          feedback.style.background = "var(--success-bg)";
          feedback.style.border = "1px solid var(--success)";
          feedback.style.color = "#fff";
          feedback.innerHTML = `
            <strong style="color: var(--success);"><i class="fa-solid fa-circle-check"></i> Exact Match! Correct Recall.</strong><br>
            <em>Example in practice:</em> ${randFormula.example}
          `;
        } else {
          feedback.style.background = "var(--danger-bg)";
          feedback.style.border = "1px solid var(--danger)";
          feedback.style.color = "#fff";
          feedback.innerHTML = `
            <strong style="color: var(--danger);"><i class="fa-solid fa-circle-xmark"></i> Incorrect Relation.</strong><br>
            Correct formula is: <code style="color: var(--accent-cyan);">${randFormula.expression}</code>
          `;
        }
      });
    });

    modal.classList.add("active");
  }
};
