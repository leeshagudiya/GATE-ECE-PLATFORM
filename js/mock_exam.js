/**
 * GATE ECE Learning Hub - Mock Exam Centre Module
 * Authentic CBT (Computer-Based Test) simulation matching the GATE examination interface.
 * Features:
 * - Question Palette with standard color codes (Answered, Not Answered, Marked for Review, Not Visited)
 * - Save & Next, Mark for Review & Next, Clear Response
 * - Countdown timer with auto-submit
 * - Submit confirmation summary modal
 * - Standard GATE negative marking calculation
 * - Question-wise derivations and performance analytics
 */

const MockExamModule = {
  examSession: null,
  examTimerInterval: null,

  init() {
    this.renderSetup();
  },

  // Mock Exam Setup & Instructions Screen
  renderSetup() {
    this.stopTimer();
    const root = document.getElementById("mockExamModuleRoot");
    if (!root) return;

    const history = StorageManager.getMockExamHistory();

    let html = `
      <div style="max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Header -->
        <div class="card-panel">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="welcome-badge"><i class="fa-solid fa-clock-rotate-left"></i> CBT Practice Simulation</span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                GATE ECE Mock Examination Centre
              </h2>
              <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 650px;">
                Experience the authentic computer-based testing environment. Manage time pressure, navigate with the Question Palette, and evaluate your negative marking discipline.
              </p>
            </div>
            
            <div>
              <button class="btn btn-primary" id="btnLaunchMockExam">
                <i class="fa-solid fa-play"></i> Start New Mock Exam
              </button>
            </div>
          </div>
        </div>

        <!-- Exam Configuration & Instructions -->
        <div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 1.5rem;">
          
          <!-- Instructions Card -->
          <div class="card-panel">
            <h3 class="card-panel-title" style="font-size: 1.1rem;">
              <i class="fa-solid fa-file-circle-check" style="color: var(--accent-cyan);"></i>
              Official Exam Rules & Marking Scheme
            </h3>
            
            <div style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.6; display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem;">
              <p>
                <strong style="color: #fff;">1. Question Types:</strong> The mock test comprises Multiple Choice Questions (MCQ) and Numerical Answer Type (NAT) questions from the standard GATE ECE syllabus.
              </p>
              <p>
                <strong style="color: #fff;">2. Marking Scheme:</strong>
                <br>&bull; 1-Mark Questions: Correct = <span style="color: var(--success);">+1</span>, Incorrect MCQ = <span style="color: var(--danger);">-0.33</span>, NAT = <span style="color: var(--text-muted);">0</span>.
                <br>&bull; 2-Mark Questions: Correct = <span style="color: var(--success);">+2</span>, Incorrect MCQ = <span style="color: var(--danger);">-0.66</span>, NAT = <span style="color: var(--text-muted);">0</span>.
              </p>
              <p>
                <strong style="color: #fff;">3. Question Palette Color Codes:</strong>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-top: 0.25rem;">
                  <span style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.78rem;">
                    <span style="width: 14px; height: 14px; background: #10b981; border-radius: 3px; display: inline-block;"></span> Answered
                  </span>
                  <span style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.78rem;">
                    <span style="width: 14px; height: 14px; background: #ef4444; border-radius: 3px; display: inline-block;"></span> Not Answered
                  </span>
                  <span style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.78rem;">
                    <span style="width: 14px; height: 14px; background: #8b5cf6; border-radius: 3px; display: inline-block;"></span> Marked for Review
                  </span>
                  <span style="display: flex; align-items: center; gap: 0.4rem; font-size: 0.78rem;">
                    <span style="width: 14px; height: 14px; background: #64748b; border-radius: 3px; display: inline-block;"></span> Not Visited
                  </span>
                </div>
              </p>
              <div style="padding: 0.75rem; background: rgba(0, 229, 255, 0.08); border: 1px solid var(--border-medium); border-radius: var(--border-radius-sm); font-size: 0.78rem; color: var(--accent-cyan);">
                <i class="fa-solid fa-circle-info"></i> Practice scores assess conceptual readiness and exam temperament. Practice scores do not forecast an official GATE rank.
              </div>
            </div>
          </div>

          <!-- Configuration Panel -->
          <div class="card-panel">
            <h3 class="card-panel-title" style="font-size: 1.1rem;">
              <i class="fa-solid fa-sliders" style="color: var(--accent-cyan);"></i>
              Configure Simulation
            </h3>

            <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 0.5rem;">
              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Test Duration & Size
                </label>
                <select id="mockDurationSelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  <option value="15" selected>15 Minutes &bull; 10 Questions (Speed Sprint)</option>
                  <option value="30">30 Minutes &bull; 15 Questions (Standard Sectional)</option>
                  <option value="45">45 Minutes &bull; 20 Questions (Comprehensive Simulation)</option>
                </select>
              </div>

              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Question Selection
                </label>
                <select id="mockSubjectScopeSelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  <option value="all">Full ECE Syllabus (All 10 Subjects)</option>
                  <option value="core">Core Electronics (EDC, Analog, Digital, Networks)</option>
                  <option value="math">Engineering Mathematics & Aptitude</option>
                </select>
              </div>

              <div style="margin-top: 0.5rem;">
                <button class="btn btn-primary" id="btnStartConfiguredMock" style="width: 100%; padding: 0.75rem;">
                  <i class="fa-solid fa-play"></i> Launch CBT Interface
                </button>
              </div>
            </div>
          </div>

        </div>

        <!-- Past Mock Exam Results Table -->
        <div class="card-panel">
          <div class="card-panel-header">
            <h3 class="card-panel-title">
              <i class="fa-solid fa-history" style="color: var(--accent-cyan);"></i>
              Past Mock Exam Records
            </h3>
          </div>

          <div id="mockHistoryContainer">
            ${this.renderHistoryTable(history)}
          </div>
        </div>

      </div>
    `;

    root.innerHTML = html;
    this.bindSetupEvents();
  },

  renderHistoryTable(history) {
    if (!history || history.length === 0) {
      return `
        <div style="text-align: center; padding: 2rem 1rem; color: var(--text-muted); font-size: 0.88rem;">
          <i class="fa-solid fa-hourglass-start" style="font-size: 1.5rem; display: block; margin-bottom: 0.5rem;"></i>
          No mock exams recorded yet. Take your first timed simulation above!
        </div>
      `;
    }

    let html = `
      <div style="overflow-x: auto;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-subtle); color: var(--text-secondary);">
              <th style="padding: 0.75rem;">Date & Time</th>
              <th style="padding: 0.75rem;">Scope</th>
              <th style="padding: 0.75rem;">Marks</th>
              <th style="padding: 0.75rem;">Accuracy</th>
              <th style="padding: 0.75rem;">Time Spent</th>
              <th style="padding: 0.75rem;">Status</th>
            </tr>
          </thead>
          <tbody>
    `;

    history.forEach(item => {
      html += `
        <tr style="border-bottom: 1px solid var(--border-subtle); color: #fff;">
          <td style="padding: 0.75rem; color: var(--text-secondary);">${item.dateStr || "Recent"}</td>
          <td style="padding: 0.75rem; font-weight: 600;">${item.scopeName || "Full Syllabus"}</td>
          <td style="padding: 0.75rem; font-family: var(--font-mono); font-weight: 700; color: var(--accent-cyan);">${item.marksScored} / ${item.totalMarks}</td>
          <td style="padding: 0.75rem; font-weight: 600; color: ${item.accuracy >= 70 ? 'var(--success)' : 'var(--warning)'};">${item.accuracy}%</td>
          <td style="padding: 0.75rem; color: var(--text-muted);">${item.timeSpentMin} mins</td>
          <td style="padding: 0.75rem;">
            <span style="font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; background: var(--success-bg); color: var(--success);">Completed</span>
          </td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    return html;
  },

  bindSetupEvents() {
    const btnLaunch = document.getElementById("btnLaunchMockExam");
    const btnStartConfig = document.getElementById("btnStartConfiguredMock");

    const startHandler = () => {
      const dur = parseInt(document.getElementById("mockDurationSelect").value, 10);
      const scope = document.getElementById("mockSubjectScopeSelect").value;
      let count = 10;
      if (dur === 30) count = 15;
      if (dur === 45) count = 20;

      this.startExam({
        durationMinutes: dur,
        scope,
        questionCount: count
      });
    };

    if (btnLaunch) btnLaunch.addEventListener("click", startHandler);
    if (btnStartConfig) btnStartConfig.addEventListener("click", startHandler);
  },

  // Start CBT Simulation
  startExam(config) {
    if (typeof GATE_QUESTIONS === "undefined" || GATE_QUESTIONS.length === 0) return;

    let pool = [...GATE_QUESTIONS];
    if (config.scope === "core") {
      pool = pool.filter(q => ["edc", "analog", "digital", "networks"].includes(q.subjectId));
    } else if (config.scope === "math") {
      pool = pool.filter(q => ["eng_math", "general_aptitude"].includes(q.subjectId));
    }

    if (pool.length === 0) pool = [...GATE_QUESTIONS];

    // Shuffle and pick questions
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, Math.min(config.questionCount, pool.length));

    // Status map: "not_visited" | "not_answered" | "answered" | "marked" | "answered_marked"
    const statusMap = {};
    selectedQuestions.forEach((q, idx) => {
      statusMap[q.id] = idx === 0 ? "not_answered" : "not_visited";
    });

    this.examSession = {
      config,
      questions: selectedQuestions,
      currentIndex: 0,
      userAnswers: {},
      statusMap,
      startTime: Date.now(),
      timeRemainingSec: config.durationMinutes * 60
    };

    this.renderCbtInterface();
    this.startExamTimer();
  },

  startExamTimer() {
    this.stopTimer();
    this.examTimerInterval = setInterval(() => {
      if (!this.examSession) return;
      this.examSession.timeRemainingSec--;
      this.updateTimerDisplay();

      if (this.examSession.timeRemainingSec <= 0) {
        this.stopTimer();
        alert("Mock Exam Time Expired! Your answers are being submitted automatically.");
        this.submitFinalExam();
      }
    }, 1000);
  },

  stopTimer() {
    if (this.examTimerInterval) {
      clearInterval(this.examTimerInterval);
      this.examTimerInterval = null;
    }
  },

  updateTimerDisplay() {
    const el = document.getElementById("cbtTimerDisplay");
    if (!el || !this.examSession) return;
    const mins = Math.floor(this.examSession.timeRemainingSec / 60);
    const secs = this.examSession.timeRemainingSec % 60;
    el.textContent = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    if (this.examSession.timeRemainingSec <= 180) {
      el.style.color = "var(--danger)";
    }
  },

  // Render Official CBT Interface
  renderCbtInterface() {
    const root = document.getElementById("mockExamModuleRoot");
    if (!root || !this.examSession) return;

    const q = this.examSession.questions[this.examSession.currentIndex];
    const idx = this.examSession.currentIndex;
    const total = this.examSession.questions.length;
    const userAns = this.examSession.userAnswers[q.id];
    const sub = typeof GATE_SUBJECTS !== "undefined" ? GATE_SUBJECTS.find(s => s.id === q.subjectId) : null;

    // Palette Counts
    let answeredCnt = 0;
    let notAnsweredCnt = 0;
    let markedCnt = 0;
    let notVisitedCnt = 0;

    Object.values(this.examSession.statusMap).forEach(st => {
      if (st === "answered") answeredCnt++;
      else if (st === "not_answered") notAnsweredCnt++;
      else if (st === "marked" || st === "answered_marked") markedCnt++;
      else notVisitedCnt++;
    });

    let inputAreaHtml = "";
    if (q.questionType === "MCQ") {
      inputAreaHtml = `
        <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1rem;">
          ${q.options.map(opt => {
            const isChecked = userAns === opt.id;
            return `
              <label style="display: flex; align-items: center; gap: 0.85rem; padding: 0.85rem 1.25rem; border-radius: var(--border-radius-sm); background: ${isChecked ? 'rgba(0, 229, 255, 0.12)' : 'var(--bg-secondary)'}; border: 1px solid ${isChecked ? 'var(--accent-cyan)' : 'var(--border-subtle)'}; cursor: pointer;">
                <input type="radio" name="cbtOption" value="${opt.id}" ${isChecked ? "checked" : ""} style="accent-color: var(--accent-cyan); width: 18px; height: 18px;">
                <span style="font-weight: 700; color: ${isChecked ? 'var(--accent-cyan)' : 'var(--text-muted)'}; font-family: var(--font-mono);">${opt.id}.</span>
                <span style="color: #fff; font-size: 0.95rem;">${opt.text}</span>
              </label>
            `;
          }).join("")}
        </div>
      `;
    } else {
      inputAreaHtml = `
        <div style="margin-top: 1.25rem; padding: 1.25rem; background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md);">
          <label style="display: block; font-size: 0.85rem; font-weight: 600; color: var(--accent-cyan); margin-bottom: 0.5rem;">
            Numerical Answer (NAT):
          </label>
          <div style="display: flex; gap: 0.75rem; align-items: center; max-width: 350px;">
            <input type="number" step="any" id="cbtNatInput" value="${userAns !== undefined ? userAns : ""}" placeholder="Enter numeric value" 
              style="padding: 0.65rem 1rem; background: var(--bg-surface); border: 1px solid var(--border-medium); border-radius: var(--border-radius-sm); color: #fff; font-family: var(--font-mono); font-size: 1.1rem; width: 100%;">
          </div>
        </div>
      `;
    }

    let html = `
      <div style="display: flex; flex-direction: column; gap: 1rem; height: calc(100vh - 120px);">
        
        <!-- CBT Header Bar -->
        <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 0.75rem 1.25rem; display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 1rem;">
            <span style="font-family: var(--font-heading); font-weight: 700; color: #fff; font-size: 1.05rem;">
              GATE ECE Mock CBT
            </span>
            <span class="subject-badge-pill" style="color: ${sub ? sub.color : 'var(--accent-cyan)'}; border: 1px solid ${sub ? sub.color + '44' : 'var(--border-medium)'};">
              ${sub ? sub.name : 'Engineering Core'}
            </span>
          </div>

          <div style="display: flex; align-items: center; gap: 1rem;">
            <div class="stat-pill fire" style="font-family: var(--font-mono); font-size: 1.1rem;">
              <i class="fa-solid fa-stopwatch"></i>
              <span id="cbtTimerDisplay">--:--</span>
            </div>
            <button class="btn btn-sm btn-secondary" id="btnToggleCalc" title="Open Scientific Calculator">
              <i class="fa-solid fa-calculator"></i> Calculator
            </button>
          </div>
        </div>

        <!-- CBT Main Layout: Left Question View (70%) + Right Palette (30%) -->
        <div style="display: grid; grid-template-columns: 1fr 340px; gap: 1.25rem; flex: 1; overflow: hidden;">
          
          <!-- Question Pane -->
          <div class="card-panel" style="overflow-y: auto; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.65rem; margin-bottom: 1rem;">
                <span style="font-weight: 700; color: #fff; font-size: 1rem;">
                  Question No. ${idx + 1}
                </span>
                <div style="display: flex; gap: 0.5rem;">
                  <span class="badge" style="background: var(--bg-secondary); color: var(--accent-cyan); font-size: 0.75rem; padding: 2px 7px; border-radius: 4px; border: 1px solid var(--border-subtle);">
                    ${q.questionType}
                  </span>
                  <span class="badge" style="background: var(--bg-secondary); color: var(--success); font-size: 0.75rem; padding: 2px 7px; border-radius: 4px; border: 1px solid var(--border-subtle);">
                    +${q.marks} Marks
                  </span>
                  <span class="badge" style="background: var(--bg-secondary); color: ${q.questionType === 'MCQ' ? 'var(--danger)' : 'var(--text-muted)'}; font-size: 0.75rem; padding: 2px 7px; border-radius: 4px; border: 1px solid var(--border-subtle);">
                    ${q.questionType === 'MCQ' ? '-' + (q.marks / 3).toFixed(2) + ' Neg' : '0 Neg'}
                  </span>
                </div>
              </div>

              <!-- Question text -->
              <p style="font-size: 1.05rem; color: #fff; line-height: 1.6; font-weight: 500;">
                ${q.questionText}
              </p>

              <!-- Inputs -->
              ${inputAreaHtml}
            </div>

            <!-- CBT Action Buttons Bar -->
            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-subtle); padding-top: 1rem; margin-top: 1.5rem; flex-wrap: wrap; gap: 0.5rem;">
              <div style="display: flex; gap: 0.5rem;">
                <button class="btn btn-sm btn-secondary" id="btnCbtMarkReview">
                  <i class="fa-solid fa-bookmark" style="color: #8b5cf6;"></i> Mark for Review & Next
                </button>
                <button class="btn btn-sm btn-secondary" id="btnCbtClearResponse">
                  <i class="fa-solid fa-eraser"></i> Clear Response
                </button>
              </div>

              <div style="display: flex; gap: 0.5rem;">
                ${idx > 0 ? `
                  <button class="btn btn-sm btn-secondary" id="btnCbtPrev">
                    <i class="fa-solid fa-chevron-left"></i> Previous
                  </button>
                ` : ''}
                <button class="btn btn-sm btn-primary" id="btnCbtSaveNext">
                  Save & Next <i class="fa-solid fa-chevron-right"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Question Palette Pane -->
          <div class="card-panel" style="display: flex; flex-direction: column; justify-content: space-between; padding: 1.25rem;">
            <div>
              <h4 style="font-family: var(--font-heading); font-size: 1rem; color: #fff; margin-bottom: 0.75rem;">
                Question Palette
              </h4>

              <!-- Legend -->
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.4rem; font-size: 0.72rem; color: var(--text-secondary); margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--border-subtle);">
                <div style="display: flex; align-items: center; gap: 0.35rem;">
                  <span style="width: 14px; height: 14px; background: #10b981; border-radius: 3px; display: inline-block;"></span>
                  <span>Answered (${answeredCnt})</span>
                </div>
                <div style="display: flex; align-items: center; gap: 0.35rem;">
                  <span style="width: 14px; height: 14px; background: #ef4444; border-radius: 3px; display: inline-block;"></span>
                  <span>Not Answered (${notAnsweredCnt})</span>
                </div>
                <div style="display: flex; align-items: center; gap: 0.35rem;">
                  <span style="width: 14px; height: 14px; background: #8b5cf6; border-radius: 3px; display: inline-block;"></span>
                  <span>Review (${markedCnt})</span>
                </div>
                <div style="display: flex; align-items: center; gap: 0.35rem;">
                  <span style="width: 14px; height: 14px; background: #64748b; border-radius: 3px; display: inline-block;"></span>
                  <span>Not Visited (${notVisitedCnt})</span>
                </div>
              </div>

              <!-- Question Numbers Grid -->
              <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem; max-height: 280px; overflow-y: auto;">
                ${this.examSession.questions.map((quest, qNumber) => {
                  const st = this.examSession.statusMap[quest.id] || "not_visited";
                  let bg = "#64748b"; // not visited
                  if (st === "answered") bg = "#10b981";
                  else if (st === "not_answered") bg = "#ef4444";
                  else if (st === "marked" || st === "answered_marked") bg = "#8b5cf6";

                  const isCurrent = qNumber === idx;

                  return `
                    <button class="cbt-palette-btn" data-palette-index="${qNumber}" style="
                      height: 38px;
                      border-radius: var(--border-radius-sm);
                      background: ${bg};
                      color: #fff;
                      font-weight: 700;
                      font-size: 0.85rem;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      cursor: pointer;
                      border: ${isCurrent ? '2px solid var(--accent-cyan)' : '1px solid transparent'};
                      box-shadow: ${isCurrent ? '0 0 10px rgba(0,229,255,0.5)' : 'none'};
                      position: relative;
                    ">
                      ${qNumber + 1}
                      ${st === "answered_marked" ? '<span style="position: absolute; bottom: 2px; right: 2px; width: 6px; height: 6px; background: #10b981; border-radius: 50%;"></span>' : ''}
                    </button>
                  `;
                }).join("")}
              </div>
            </div>

            <!-- Submit Exam Button -->
            <div style="border-top: 1px solid var(--border-subtle); padding-top: 1rem; margin-top: 1rem;">
              <button class="btn btn-primary" id="btnCbtSubmitExam" style="width: 100%; background: linear-gradient(135deg, #10b981, #059669); border-color: #10b981;">
                <i class="fa-solid fa-cloud-arrow-up"></i> Submit Mock Examination
              </button>
            </div>
          </div>

        </div>

      </div>

      <!-- Submit Confirmation Modal -->
      <div class="modal-overlay" id="cbtSubmitConfirmModal">
        <div class="modal-card" style="max-width: 580px;">
          <div class="modal-header">
            <h3 class="modal-title">Confirm Mock Exam Submission</h3>
            <button class="modal-close" id="cbtModalClose">&times;</button>
          </div>
          <div class="modal-body">
            <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1rem;">
              Are you sure you want to finish the exam? Below is your question summary:
            </p>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; background: var(--bg-secondary); padding: 1rem; border-radius: var(--border-radius-md); border: 1px solid var(--border-subtle);">
              <div style="color: #10b981;"><strong>Answered:</strong> ${answeredCnt}</div>
              <div style="color: #ef4444;"><strong>Not Answered:</strong> ${notAnsweredCnt}</div>
              <div style="color: #8b5cf6;"><strong>Marked for Review:</strong> ${markedCnt}</div>
              <div style="color: #64748b;"><strong>Not Visited:</strong> ${notVisitedCnt}</div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" id="cbtModalResumeBtn">Resume Exam</button>
            <button class="btn btn-primary btn-sm" id="cbtModalFinalSubmitBtn" style="background: var(--success); border-color: var(--success);">Confirm & View Score</button>
          </div>
        </div>
      </div>
    `;

    root.innerHTML = html;
    this.updateTimerDisplay();
    this.bindCbtEvents(q);
  },

  bindCbtEvents(q) {
    const root = document.getElementById("mockExamModuleRoot");
    if (!root) return;

    // MCQ option changes
    if (q.questionType === "MCQ") {
      root.querySelectorAll("input[name='cbtOption']").forEach(radio => {
        radio.addEventListener("change", (e) => {
          this.examSession.userAnswers[q.id] = e.target.value;
        });
      });
    }

    // NAT input changes
    const natInput = document.getElementById("cbtNatInput");
    if (natInput) {
      natInput.addEventListener("input", (e) => {
        this.examSession.userAnswers[q.id] = e.target.value.trim();
      });
    }

    // Save & Next
    const btnSaveNext = document.getElementById("btnCbtSaveNext");
    if (btnSaveNext) {
      btnSaveNext.addEventListener("click", () => {
        const ans = this.examSession.userAnswers[q.id];
        if (ans !== undefined && ans !== "") {
          this.examSession.statusMap[q.id] = "answered";
        } else {
          this.examSession.statusMap[q.id] = "not_answered";
        }

        if (this.examSession.currentIndex < this.examSession.questions.length - 1) {
          this.examSession.currentIndex++;
          const nextQ = this.examSession.questions[this.examSession.currentIndex];
          if (this.examSession.statusMap[nextQ.id] === "not_visited") {
            this.examSession.statusMap[nextQ.id] = "not_answered";
          }
        }
        this.renderCbtInterface();
      });
    }

    // Mark for Review & Next
    const btnMarkReview = document.getElementById("btnCbtMarkReview");
    if (btnMarkReview) {
      btnMarkReview.addEventListener("click", () => {
        const ans = this.examSession.userAnswers[q.id];
        if (ans !== undefined && ans !== "") {
          this.examSession.statusMap[q.id] = "answered_marked";
        } else {
          this.examSession.statusMap[q.id] = "marked";
        }

        if (this.examSession.currentIndex < this.examSession.questions.length - 1) {
          this.examSession.currentIndex++;
          const nextQ = this.examSession.questions[this.examSession.currentIndex];
          if (this.examSession.statusMap[nextQ.id] === "not_visited") {
            this.examSession.statusMap[nextQ.id] = "not_answered";
          }
        }
        this.renderCbtInterface();
      });
    }

    // Clear Response
    const btnClear = document.getElementById("btnCbtClearResponse");
    if (btnClear) {
      btnClear.addEventListener("click", () => {
        delete this.examSession.userAnswers[q.id];
        this.examSession.statusMap[q.id] = "not_answered";
        this.renderCbtInterface();
      });
    }

    // Previous Question
    const btnPrev = document.getElementById("btnCbtPrev");
    if (btnPrev) {
      btnPrev.addEventListener("click", () => {
        if (this.examSession.currentIndex > 0) {
          this.examSession.currentIndex--;
          this.renderCbtInterface();
        }
      });
    }

    // Question Palette clicking
    root.querySelectorAll(".cbt-palette-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const targetIdx = parseInt(btn.getAttribute("data-palette-index"), 10);
        // If current question had no action and was visited, leave it as not_answered
        const currentAns = this.examSession.userAnswers[q.id];
        if (this.examSession.statusMap[q.id] === "not_visited") {
          this.examSession.statusMap[q.id] = currentAns ? "answered" : "not_answered";
        }

        this.examSession.currentIndex = targetIdx;
        const targetQ = this.examSession.questions[targetIdx];
        if (this.examSession.statusMap[targetQ.id] === "not_visited") {
          this.examSession.statusMap[targetQ.id] = "not_answered";
        }
        this.renderCbtInterface();
      });
    });

    // Submit Modal Trigger
    const btnSubmit = document.getElementById("btnCbtSubmitExam");
    const modal = document.getElementById("cbtSubmitConfirmModal");
    const modalClose = document.getElementById("cbtModalClose");
    const modalResume = document.getElementById("cbtModalResumeBtn");
    const modalFinalSubmit = document.getElementById("cbtModalFinalSubmitBtn");

    if (btnSubmit && modal) {
      btnSubmit.addEventListener("click", () => {
        modal.classList.add("active");
      });
    }
    if (modalClose && modal) {
      modalClose.addEventListener("click", () => modal.classList.remove("active"));
    }
    if (modalResume && modal) {
      modalResume.addEventListener("click", () => modal.classList.remove("active"));
    }
    if (modalFinalSubmit) {
      modalFinalSubmit.addEventListener("click", () => {
        if (modal) modal.classList.remove("active");
        this.submitFinalExam();
      });
    }

    // Quick Scientific Calculator Toggle
    const btnCalc = document.getElementById("btnToggleCalc");
    if (btnCalc) {
      btnCalc.addEventListener("click", () => {
        alert("Virtual Scientific Calculator: For quick calculations, use the browser console or standard calculator. Math expressions are verified per standard GATE tolerances.");
      });
    }
  },

  // Evaluate Responses and Calculate Authentic GATE Scores
  submitFinalExam() {
    this.stopTimer();
    if (!this.examSession) return;

    let totalMarks = 0;
    let marksScored = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    const timeSpentSec = (this.examSession.config.durationMinutes * 60) - Math.max(0, this.examSession.timeRemainingSec);
    const timeSpentMin = Math.round(timeSpentSec / 60);

    this.examSession.questions.forEach(q => {
      totalMarks += q.marks;
      const userAns = this.examSession.userAnswers[q.id];

      if (userAns === undefined || userAns === "") {
        unattemptedCount++;
      } else {
        const isCorrect = QuizZone.checkIfCorrect(q, userAns);
        // Persist attempt into user stats
        StorageManager.recordQuestionAttempt(q.id, q.subjectId, q.topicId, isCorrect, userAns, 60);

        if (isCorrect) {
          correctCount++;
          marksScored += q.marks;
        } else {
          incorrectCount++;
          if (q.questionType === "MCQ") {
            marksScored -= (q.marks / 3);
          }
        }
      }
    });

    marksScored = Math.max(0, Math.round(marksScored * 100) / 100);
    const totalQ = this.examSession.questions.length;
    const accuracy = (correctCount + incorrectCount) > 0 
      ? Math.round((correctCount / (correctCount + incorrectCount)) * 100) 
      : 0;

    // Save into Mock Exam History
    StorageManager.recordMockExamResult({
      scopeName: this.examSession.config.scope === "all" ? "Full Syllabus" : "Sectional",
      totalQuestions: totalQ,
      totalMarks,
      marksScored,
      accuracy,
      correctCount,
      incorrectCount,
      unattemptedCount,
      timeSpentMin
    });

    // Render results
    this.renderExamResults({
      totalMarks,
      marksScored,
      accuracy,
      correctCount,
      incorrectCount,
      unattemptedCount,
      timeSpentMin,
      questions: this.examSession.questions,
      userAnswers: this.examSession.userAnswers
    });
  },

  renderExamResults(res) {
    const root = document.getElementById("mockExamModuleRoot");
    if (!root) return;

    let statusRemark = "Solid Performance";
    if (res.accuracy >= 75) statusRemark = "🏆 Exemplary GATE Aspirant Performance";
    else if (res.accuracy < 50) statusRemark = "💡 Focus on Negative Marking Reduction";

    let html = `
      <div style="max-width: 900px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Score Overview -->
        <div class="card-panel" style="text-align: center; padding: 2.25rem;">
          <span style="display: inline-block; padding: 0.35rem 0.85rem; border-radius: 9999px; background: rgba(0, 229, 255, 0.12); border: 1px solid var(--border-medium); color: var(--accent-cyan); font-weight: 700; font-size: 0.85rem; margin-bottom: 0.75rem;">
            ${statusRemark}
          </span>

          <h2 style="font-family: var(--font-heading); font-size: 2.2rem; color: #fff; margin-bottom: 0.25rem;">
            Mock Examination Results
          </h2>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">
            Test completed in ${res.timeSpentMin} minutes &bull; Standard GATE negative marking applied
          </p>

          <!-- 4 Stats Cards -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 1rem; margin: 1.75rem 0;">
            <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1.15rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Marks Scored</span>
              <div style="font-family: var(--font-heading); font-size: 2rem; font-weight: 700; color: var(--accent-cyan);">
                ${res.marksScored} <span style="font-size: 0.9rem; color: var(--text-secondary);">/ ${res.totalMarks}</span>
              </div>
            </div>

            <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1.15rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Accuracy</span>
              <div style="font-family: var(--font-heading); font-size: 2rem; font-weight: 700; color: ${res.accuracy >= 70 ? 'var(--success)' : 'var(--warning)'};">
                ${res.accuracy}%
              </div>
            </div>

            <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1.15rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Correct</span>
              <div style="font-family: var(--font-heading); font-size: 2rem; font-weight: 700; color: var(--success);">
                ${res.correctCount}
              </div>
            </div>

            <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1.15rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Incorrect / Unattempted</span>
              <div style="font-family: var(--font-heading); font-size: 2rem; font-weight: 700; color: var(--danger);">
                ${res.incorrectCount} <span style="font-size: 0.85rem; color: var(--text-muted);">/ ${res.unattemptedCount}</span>
              </div>
            </div>
          </div>

          <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
            <button class="btn btn-primary" id="btnTakeAnotherMock">
              <i class="fa-solid fa-rotate-right"></i> Take Another Mock
            </button>
            <a href="#mistakes" class="btn btn-secondary">
              <i class="fa-solid fa-book-bookmark"></i> Review Mistakes
            </a>
            <a href="#dashboard" class="btn btn-secondary">
              <i class="fa-solid fa-house"></i> Return to Dashboard
            </a>
          </div>
        </div>

        <!-- Comprehensive Solution Review -->
        <div class="card-panel">
          <h3 class="card-panel-title">
            <i class="fa-solid fa-clipboard-check" style="color: var(--accent-cyan);"></i>
            Question Derivations & Solutions Breakdown
          </h3>

          <div style="display: flex; flex-direction: column; gap: 1.25rem; margin-top: 1rem;">
            ${res.questions.map((q, idx) => {
              const userAns = res.userAnswers[q.id];
              const isCorrect = QuizZone.checkIfCorrect(q, userAns);

              return `
                <div style="background: var(--bg-secondary); border: 1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.3)' : userAns ? 'rgba(239, 68, 68, 0.3)' : 'var(--border-subtle)'}; border-radius: var(--border-radius-md); padding: 1.25rem;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem;">
                    <strong style="color: #fff; font-size: 0.95rem;">Q${idx + 1}. [${q.questionType}] ${q.marks} Mark${q.marks === 1 ? '' : 's'}</strong>
                    <span style="font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; background: ${isCorrect ? 'var(--success-bg)' : userAns ? 'var(--danger-bg)' : 'rgba(255,255,255,0.08)'}; color: ${isCorrect ? 'var(--success)' : userAns ? 'var(--danger)' : 'var(--text-muted)'};">
                      ${isCorrect ? 'Correct' : userAns ? 'Incorrect' : 'Unattempted'}
                    </span>
                  </div>

                  <p style="font-size: 0.92rem; color: #fff; line-height: 1.5; margin-bottom: 0.75rem;">
                    ${q.questionText}
                  </p>

                  <div style="display: flex; gap: 1.5rem; font-size: 0.85rem; margin-bottom: 0.75rem;">
                    <div>Your Answer: <strong style="color: ${isCorrect ? 'var(--success)' : userAns ? 'var(--danger)' : 'var(--text-muted)'};">${userAns !== undefined && userAns !== "" ? userAns : "Not Answered"}</strong></div>
                    <div>Correct Answer: <strong style="color: var(--success);">${q.correctAnswer}</strong></div>
                  </div>

                  <div style="font-size: 0.82rem; color: var(--text-secondary); background: var(--bg-surface); padding: 0.85rem; border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle); line-height: 1.6; white-space: pre-line;">
                    <strong style="color: #fff;">Solution Derivation:</strong>\n${q.explanation}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

      </div>
    `;

    root.innerHTML = html;

    const btnAnother = document.getElementById("btnTakeAnotherMock");
    if (btnAnother) {
      btnAnother.addEventListener("click", () => this.renderSetup());
    }
  }
};
