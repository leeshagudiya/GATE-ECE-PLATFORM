/**
 * GATE ECE Learning Hub - Quiz Zone Module
 * Interactive practice engine with MCQ & NAT question formats, timer options,
 * immediate & end-of-quiz feedback, mathematical derivations, retry incorrect,
 * and automated storage persistence into stats & mistake notebook.
 */

const QuizZone = {
  session: null,
  timerInterval: null,

  init() {
    this.renderSetup();
  },

  // Render initial Quiz Configuration screen
  renderSetup(preconfig = {}) {
    const root = document.getElementById("quizzesModuleRoot");
    if (!root) return;

    // Clear any running timer
    this.stopTimer();

    const selectedSubject = preconfig.subjectId || "all";
    const selectedTopic = preconfig.topicId || "all";
    const count = preconfig.questionCount || 5;

    let subjectOptions = '<option value="all">All GATE ECE Subjects (Comprehensive)</option>';
    if (typeof GATE_SUBJECTS !== "undefined") {
      GATE_SUBJECTS.forEach(s => {
        subjectOptions += `<option value="${s.id}" ${s.id === selectedSubject ? "selected" : ""}>${s.name} (${s.code})</option>`;
      });
    }

    let html = `
      <div style="max-width: 840px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <div class="card-panel">
          <div class="card-panel-header">
            <div>
              <span class="welcome-badge"><i class="fa-solid fa-crosshairs"></i> Target Practice</span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                Quiz Zone Practice Lab
              </h2>
            </div>
          </div>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">
            Test your conceptual grasp with verified GATE-level multiple choice (MCQ) and numerical answer type (NAT) questions. Review derivations immediately or at the end of the drill.
          </p>

          <form id="quizConfigForm" style="display: flex; flex-direction: column; gap: 1.25rem; margin-top: 0.5rem;">
            
            <!-- Subject and Topic Selection -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Select Subject
                </label>
                <select id="quizSubjectSelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  ${subjectOptions}
                </select>
              </div>

              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Topic Filter
                </label>
                <select id="quizTopicSelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  <option value="all">All Topics in Subject</option>
                </select>
              </div>
            </div>

            <!-- Difficulty, Question Type & Count -->
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;">
              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Difficulty
                </label>
                <select id="quizDifficultySelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  <option value="all">Any Difficulty</option>
                  <option value="GATE Standard" selected>GATE Standard</option>
                  <option value="Medium">Medium Level</option>
                  <option value="Easy">Concept Builder (Easy)</option>
                </select>
              </div>

              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Question Format
                </label>
                <select id="quizTypeSelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  <option value="all">Mixed (MCQ + NAT)</option>
                  <option value="MCQ">Multiple Choice Only</option>
                  <option value="NAT">Numerical Answer (NAT) Only</option>
                </select>
              </div>

              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Question Count
                </label>
                <select id="quizCountSelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  <option value="5" ${count === 5 ? "selected" : ""}>5 Questions (Express Drill)</option>
                  <option value="10" ${count === 10 ? "selected" : ""}>10 Questions (Standard Drill)</option>
                  <option value="15" ${count === 15 ? "selected" : ""}>15 Questions (Intensive Drill)</option>
                </select>
              </div>
            </div>

            <!-- Timer Mode & Feedback Mode -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; padding-top: 0.5rem; border-top: 1px solid var(--border-subtle);">
              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Time Pressure
                </label>
                <select id="quizTimerSelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  <option value="none">Untimed (Focus on Learning)</option>
                  <option value="3">3 Minutes / Question (GATE Benchmark)</option>
                  <option value="2">2 Minutes / Question (Speed Drill)</option>
                </select>
              </div>

              <div>
                <label style="display: block; font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.35rem;">
                  Feedback Timing
                </label>
                <select id="quizFeedbackSelect" class="btn-secondary" style="width: 100%; padding: 0.65rem 0.85rem; border-radius: var(--border-radius-sm); text-align: left;">
                  <option value="immediate">Show Solution Immediately After Each Question</option>
                  <option value="end">Exam Mode (Show Solutions at the End)</option>
                </select>
              </div>
            </div>

            <!-- Start Button -->
            <div style="display: flex; justify-content: flex-end; margin-top: 0.5rem;">
              <button type="submit" class="btn btn-primary" id="btnStartQuizSession" style="padding: 0.75rem 2rem;">
                <i class="fa-solid fa-bolt"></i> Start Practice Session
              </button>
            </div>

          </form>
        </div>

      </div>
    `;

    root.innerHTML = html;
    this.bindSetupEvents(selectedSubject, selectedTopic);
  },

  bindSetupEvents(initialSubject, initialTopic) {
    const subjectSelect = document.getElementById("quizSubjectSelect");
    const topicSelect = document.getElementById("quizTopicSelect");
    const form = document.getElementById("quizConfigForm");

    const updateTopics = (sId) => {
      if (!topicSelect) return;
      if (sId === "all") {
        topicSelect.innerHTML = '<option value="all">All Topics</option>';
        topicSelect.disabled = true;
      } else {
        const sub = GATE_SUBJECTS.find(s => s.id === sId);
        topicSelect.disabled = false;
        let opt = '<option value="all">All Topics in Subject</option>';
        if (sub && sub.topics) {
          sub.topics.forEach(t => {
            opt += `<option value="${t.id}" ${t.id === initialTopic ? "selected" : ""}>${t.name}</option>`;
          });
        }
        topicSelect.innerHTML = opt;
      }
    };

    if (subjectSelect) {
      updateTopics(initialSubject);
      subjectSelect.addEventListener("change", (e) => {
        updateTopics(e.target.value);
      });
    }

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const config = {
          subjectId: subjectSelect.value,
          topicId: topicSelect ? topicSelect.value : "all",
          difficulty: document.getElementById("quizDifficultySelect").value,
          questionType: document.getElementById("quizTypeSelect").value,
          questionCount: parseInt(document.getElementById("quizCountSelect").value, 10),
          timerMode: document.getElementById("quizTimerSelect").value,
          feedbackMode: document.getElementById("quizFeedbackSelect").value
        };
        this.startSession(config);
      });
    }
  },

  // Programmatic launch helper (e.g. from Subject Explorer or Recommendation)
  configureAndStart(options = {}) {
    this.renderSetup(options);
    if (options.immediateStart) {
      this.startSession(options);
    }
  },

  // Start the Quiz Session with Question Pool
  startSession(config) {
    if (typeof GATE_QUESTIONS === "undefined" || GATE_QUESTIONS.length === 0) {
      alert("Question bank is empty. Please check data files.");
      return;
    }

    // Filter questions
    let pool = GATE_QUESTIONS.filter(q => {
      if (config.subjectId && config.subjectId !== "all" && q.subjectId !== config.subjectId) return false;
      if (config.topicId && config.topicId !== "all" && q.topicId !== config.topicId) return false;
      if (config.difficulty && config.difficulty !== "all" && q.difficulty !== config.difficulty) return false;
      if (config.questionType && config.questionType !== "all" && q.questionType !== config.questionType) return false;
      return true;
    });

    // If pool is too small after strict filter, relax difficulty/format to ensure aspirant has questions
    if (pool.length === 0) {
      pool = GATE_QUESTIONS.filter(q => {
        if (config.subjectId && config.subjectId !== "all" && q.subjectId !== config.subjectId) return false;
        return true;
      });
    }

    if (pool.length === 0) {
      pool = [...GATE_QUESTIONS];
    }

    // Shuffle pool
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selectedQuestions = shuffled.slice(0, config.questionCount || 5);

    this.session = {
      config,
      questions: selectedQuestions,
      currentIndex: 0,
      userAnswers: {},
      isSubmitted: {},
      startTime: Date.now(),
      questionTimes: {},
      timeRemainingSec: config.timerMode === "none" ? null : (parseInt(config.timerMode, 10) * 60)
    };

    this.renderActiveQuestion();
    if (this.session.timeRemainingSec) {
      this.startTimer();
    }
  },

  startTimer() {
    this.stopTimer();
    this.timerInterval = setInterval(() => {
      if (!this.session || this.session.timeRemainingSec === null) return;
      this.session.timeRemainingSec -= 1;
      this.updateTimerDisplay();

      if (this.session.timeRemainingSec <= 0) {
        this.stopTimer();
        alert("Time is up for this practice quiz!");
        this.finishQuiz();
      }
    }, 1000);
  },

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  },

  updateTimerDisplay() {
    const el = document.getElementById("quizActiveTimer");
    if (!el || !this.session || this.session.timeRemainingSec === null) return;
    const mins = Math.floor(this.session.timeRemainingSec / 60);
    const secs = this.session.timeRemainingSec % 60;
    el.textContent = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    if (this.session.timeRemainingSec <= 30) {
      el.style.color = "var(--danger)";
    }
  },

  // Render Current Active Question
  renderActiveQuestion() {
    const root = document.getElementById("quizzesModuleRoot");
    if (!root || !this.session) return;

    const q = this.session.questions[this.session.currentIndex];
    const total = this.session.questions.length;
    const idx = this.session.currentIndex;
    const currentAnswer = this.session.userAnswers[q.id];
    const isSubmitted = !!this.session.isSubmitted[q.id];
    const sub = typeof GATE_SUBJECTS !== "undefined" ? GATE_SUBJECTS.find(s => s.id === q.subjectId) : null;

    let timerHtml = "";
    if (this.session.timeRemainingSec !== null) {
      const mins = Math.floor(this.session.timeRemainingSec / 60);
      const secs = this.session.timeRemainingSec % 60;
      timerHtml = `
        <div class="stat-pill fire" style="font-family: var(--font-mono); font-size: 0.95rem;">
          <i class="fa-solid fa-clock"></i>
          <span id="quizActiveTimer">${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}</span>
        </div>
      `;
    }

    let inputAreaHtml = "";
    if (q.questionType === "MCQ") {
      inputAreaHtml = `
        <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1.25rem;">
          ${q.options.map(opt => {
            const isSelected = currentAnswer === opt.id;
            let optClass = "quiz-option-card";
            if (isSelected) optClass += " selected";
            if (isSubmitted && this.session.config.feedbackMode === "immediate") {
              if (opt.id === q.correctAnswer) optClass += " correct";
              else if (isSelected && opt.id !== q.correctAnswer) optClass += " incorrect";
            }

            return `
              <div class="${optClass}" data-option="${opt.id}" style="
                padding: 1rem 1.25rem;
                border-radius: var(--border-radius-md);
                background: ${isSelected ? 'rgba(0, 229, 255, 0.12)' : 'var(--bg-secondary)'};
                border: 1px solid ${isSelected ? 'var(--accent-cyan)' : 'var(--border-subtle)'};
                display: flex;
                align-items: center;
                gap: 1rem;
                cursor: ${isSubmitted ? 'default' : 'pointer'};
                transition: all var(--transition-fast);
              ">
                <span style="
                  width: 32px;
                  height: 32px;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-weight: 700;
                  font-size: 0.85rem;
                  background: ${isSelected ? 'var(--accent-cyan)' : 'var(--bg-surface)'};
                  color: ${isSelected ? '#070e17' : 'var(--text-secondary)'};
                  border: 1px solid var(--border-subtle);
                ">
                  ${opt.id}
                </span>
                <span style="font-size: 0.92rem; color: #fff; flex: 1;">${opt.text}</span>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else {
      // NAT Question Format
      const val = currentAnswer !== undefined ? currentAnswer : "";
      inputAreaHtml = `
        <div style="margin-top: 1.5rem; background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1.25rem;">
          <label style="display: block; font-size: 0.85rem; font-weight: 600; color: var(--accent-cyan); margin-bottom: 0.5rem;">
            <i class="fa-solid fa-calculator"></i> Enter Numerical Answer (NAT):
          </label>
          <div style="display: flex; gap: 0.75rem; align-items: center; max-width: 400px;">
            <input type="number" step="any" id="natAnswerInput" value="${val}" ${isSubmitted ? "disabled" : ""} 
              placeholder="e.g. 3.16" 
              style="padding: 0.75rem 1rem; background: var(--bg-surface); border: 1px solid var(--border-medium); border-radius: var(--border-radius-sm); color: #fff; font-size: 1.1rem; font-family: var(--font-mono); width: 100%;">
            <button type="button" class="btn btn-secondary btn-sm" id="btnNatClear" ${isSubmitted ? "disabled" : ""}>Clear</button>
          </div>
          <span style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-top: 0.4rem;">
            Negative sign and decimal values permitted. Tolerances are evaluated automatically.
          </span>
        </div>
      `;
    }

    // Immediate Feedback Solution Box
    let feedbackBoxHtml = "";
    if (isSubmitted && this.session.config.feedbackMode === "immediate") {
      const isCorrect = this.checkIfCorrect(q, currentAnswer);
      feedbackBoxHtml = `
        <div style="margin-top: 1.5rem; padding: 1.25rem; border-radius: var(--border-radius-md); background: ${isCorrect ? 'var(--success-bg)' : 'var(--danger-bg)'}; border: 1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'};">
          <div style="display: flex; align-items: center; gap: 0.5rem; font-weight: 700; color: ${isCorrect ? 'var(--success)' : 'var(--danger)'}; margin-bottom: 0.5rem; font-size: 0.95rem;">
            <i class="fa-solid ${isCorrect ? 'fa-circle-check' : 'fa-circle-xmark'}"></i>
            ${isCorrect ? 'Correct Answer! (+' + q.marks + ' Marks)' : 'Incorrect (Saved to Mistake Notebook)'}
          </div>
          <div style="font-size: 0.85rem; color: #fff; line-height: 1.6; white-space: pre-line; background: var(--bg-surface); padding: 1rem; border-radius: var(--border-radius-sm); border: 1px solid var(--border-subtle);">
            <strong>Educational Derivation & Solution:</strong>\n${q.explanation}
          </div>
        </div>
      `;
    }

    let html = `
      <div style="max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.25rem;">
        
        <!-- Top Toolbar -->
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <button class="btn btn-secondary btn-sm" id="btnQuitQuiz">
            <i class="fa-solid fa-arrow-left"></i> Exit Practice
          </button>
          
          <div style="display: flex; align-items: center; gap: 0.75rem;">
            ${timerHtml}
            <span class="stat-pill" style="font-size: 0.82rem; font-weight: 600;">
              Question ${idx + 1} of ${total}
            </span>
          </div>
        </div>

        <!-- Progress Bar -->
        <div class="progress-track" style="height: 6px;">
          <div class="progress-fill" style="width: ${((idx + 1) / total) * 100}%; background: var(--accent-cyan);"></div>
        </div>

        <!-- Question Box Card -->
        <div class="card-panel">
          
          <!-- Badges header -->
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; border-bottom: 1px solid var(--border-subtle); padding-bottom: 0.75rem;">
            <div style="display: flex; align-items: center; gap: 0.5rem;">
              <span class="subject-badge-pill" style="color: ${sub ? sub.color : 'var(--accent-cyan)'}; border: 1px solid ${sub ? sub.color + '44' : 'var(--border-medium)'};">
                ${sub ? sub.code : 'ECE'}
              </span>
              <span style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary);">${sub ? sub.name : 'Engineering Core'}</span>
            </div>
            
            <div style="display: flex; gap: 0.4rem;">
              <span class="badge" style="font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; background: var(--bg-secondary); color: var(--text-muted); border: 1px solid var(--border-subtle);">
                ${q.questionType}
              </span>
              <span class="badge" style="font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; background: rgba(0, 229, 255, 0.1); color: var(--accent-cyan); border: 1px solid var(--border-medium);">
                ${q.marks} Mark${q.marks === 1 ? '' : 's'}
              </span>
              <span class="badge" style="font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; background: var(--bg-secondary); color: var(--warning); border: 1px solid rgba(245, 158, 11, 0.2);">
                ${q.difficulty}
              </span>
            </div>
          </div>

          <!-- Problem Statement -->
          <div style="margin-top: 1.25rem;">
            <p style="font-size: 1.05rem; color: #fff; line-height: 1.6; font-weight: 500;">
              ${q.questionText}
            </p>
          </div>

          <!-- Input Area (MCQ or NAT) -->
          ${inputAreaHtml}

          <!-- Feedback Solution (if submitted) -->
          ${feedbackBoxHtml}

          <!-- Actions Footer -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid var(--border-subtle);">
            <div>
              ${idx > 0 ? `
                <button class="btn btn-secondary btn-sm" id="btnPrevQuestion">
                  <i class="fa-solid fa-chevron-left"></i> Previous
                </button>
              ` : `<span></span>`}
            </div>

            <div style="display: flex; gap: 0.75rem;">
              ${!isSubmitted && this.session.config.feedbackMode === "immediate" ? `
                <button class="btn btn-primary" id="btnSubmitCurrentAnswer">
                  <i class="fa-solid fa-check"></i> Check Answer
                </button>
              ` : `
                ${idx < total - 1 ? `
                  <button class="btn btn-primary" id="btnNextQuestion">
                    Next Question <i class="fa-solid fa-chevron-right"></i>
                  </button>
                ` : `
                  <button class="btn btn-primary" id="btnFinishQuiz" style="background: linear-gradient(135deg, #10b981, #059669); border-color: #10b981;">
                    <i class="fa-solid fa-flag-checkered"></i> Finish & View Results
                  </button>
                `}
              `}
            </div>
          </div>

        </div>

      </div>
    `;

    root.innerHTML = html;
    this.bindActiveQuestionEvents(q);
  },

  bindActiveQuestionEvents(q) {
    const root = document.getElementById("quizzesModuleRoot");
    if (!root) return;

    // Quit button
    const btnQuit = document.getElementById("btnQuitQuiz");
    if (btnQuit) {
      btnQuit.addEventListener("click", () => {
        if (confirm("Are you sure you want to exit this practice session?")) {
          this.stopTimer();
          this.renderSetup();
        }
      });
    }

    // MCQ option selection
    if (q.questionType === "MCQ" && !this.session.isSubmitted[q.id]) {
      root.querySelectorAll(".quiz-option-card").forEach(card => {
        card.addEventListener("click", () => {
          const optId = card.getAttribute("data-option");
          this.session.userAnswers[q.id] = optId;
          this.renderActiveQuestion();
        });
      });
    }

    // NAT input changes
    const natInput = document.getElementById("natAnswerInput");
    const natClear = document.getElementById("btnNatClear");
    if (natInput && !this.session.isSubmitted[q.id]) {
      natInput.addEventListener("input", (e) => {
        this.session.userAnswers[q.id] = e.target.value.trim();
      });
    }
    if (natClear) {
      natClear.addEventListener("click", () => {
        if (natInput) natInput.value = "";
        delete this.session.userAnswers[q.id];
      });
    }

    // Immediate check answer
    const btnCheck = document.getElementById("btnSubmitCurrentAnswer");
    if (btnCheck) {
      btnCheck.addEventListener("click", () => {
        const ans = this.session.userAnswers[q.id];
        if (ans === undefined || ans === "") {
          alert("Please select or enter an answer first!");
          return;
        }
        this.session.isSubmitted[q.id] = true;
        const isCorrect = this.checkIfCorrect(q, ans);
        
        // Record attempt in storage immediately
        StorageManager.recordQuestionAttempt(
          q.id,
          q.subjectId,
          q.topicId,
          isCorrect,
          ans
        );

        this.renderActiveQuestion();
      });
    }

    // Next question
    const btnNext = document.getElementById("btnNextQuestion");
    if (btnNext) {
      btnNext.addEventListener("click", () => {
        // If in end-feedback mode, record answer without showing solution
        if (this.session.config.feedbackMode === "end" && !this.session.isSubmitted[q.id]) {
          this.session.isSubmitted[q.id] = true;
          const ans = this.session.userAnswers[q.id];
          const isCorrect = ans !== undefined && ans !== "" ? this.checkIfCorrect(q, ans) : false;
          StorageManager.recordQuestionAttempt(q.id, q.subjectId, q.topicId, isCorrect, ans);
        }

        if (this.session.currentIndex < this.session.questions.length - 1) {
          this.session.currentIndex += 1;
          this.renderActiveQuestion();
        }
      });
    }

    // Previous question
    const btnPrev = document.getElementById("btnPrevQuestion");
    if (btnPrev) {
      btnPrev.addEventListener("click", () => {
        if (this.session.currentIndex > 0) {
          this.session.currentIndex -= 1;
          this.renderActiveQuestion();
        }
      });
    }

    // Finish quiz
    const btnFinish = document.getElementById("btnFinishQuiz");
    if (btnFinish) {
      btnFinish.addEventListener("click", () => {
        // Submit last question if pending
        if (!this.session.isSubmitted[q.id]) {
          this.session.isSubmitted[q.id] = true;
          const ans = this.session.userAnswers[q.id];
          const isCorrect = ans !== undefined && ans !== "" ? this.checkIfCorrect(q, ans) : false;
          StorageManager.recordQuestionAttempt(q.id, q.subjectId, q.topicId, isCorrect, ans);
        }
        this.finishQuiz();
      });
    }
  },

  // Check correctness logic for MCQ and NAT
  checkIfCorrect(q, userAnswer) {
    if (userAnswer === undefined || userAnswer === null || userAnswer === "") return false;

    if (q.questionType === "MCQ") {
      return String(userAnswer).trim().toUpperCase() === String(q.correctAnswer).trim().toUpperCase();
    } else if (q.questionType === "NAT") {
      const numUser = parseFloat(userAnswer);
      const numTarget = parseFloat(q.correctAnswer);
      if (isNaN(numUser) || isNaN(numTarget)) return false;
      const tol = q.tolerance !== undefined ? q.tolerance : 0.05;
      return Math.abs(numUser - numTarget) <= tol;
    }
    return false;
  },

  // Complete Quiz Session and Render Educational Scorecard
  finishQuiz() {
    this.stopTimer();
    if (!this.session) return;

    let totalMarks = 0;
    let earnedMarks = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;
    const incorrectQuestions = [];

    this.session.questions.forEach(q => {
      totalMarks += q.marks;
      const ans = this.session.userAnswers[q.id];
      if (ans === undefined || ans === "") {
        unattemptedCount += 1;
      } else {
        const isCorrect = this.checkIfCorrect(q, ans);
        if (isCorrect) {
          correctCount += 1;
          earnedMarks += q.marks;
        } else {
          incorrectCount += 1;
          incorrectQuestions.push(q);
          // Real GATE Negative Marking: 1/3 deduction for MCQs, 0 for NAT
          if (q.questionType === "MCQ") {
            earnedMarks -= (q.marks / 3);
          }
        }
      }
    });

    earnedMarks = Math.max(0, Math.round(earnedMarks * 100) / 100);
    const totalQ = this.session.questions.length;
    const accuracy = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;

    // Get subject display name
    let subjectName = "All ECE Subjects";
    if (this.session.config.subjectId && this.session.config.subjectId !== "all") {
      const s = GATE_SUBJECTS.find(sub => sub.id === this.session.config.subjectId);
      if (s) subjectName = s.name;
    }

    // Save summary into history
    const quizResult = StorageManager.recordQuizResult({
      subjectId: this.session.config.subjectId,
      subjectName,
      totalQuestions: totalQ,
      score: correctCount,
      accuracy,
      earnedMarks,
      totalMarks,
      incorrectCount
    });

    // Render results view
    this.renderQuizResults({
      earnedMarks,
      totalMarks,
      correctCount,
      incorrectCount,
      unattemptedCount,
      accuracy,
      totalQ,
      subjectName,
      questions: this.session.questions,
      userAnswers: this.session.userAnswers,
      incorrectQuestions
    });
  },

  // Render Detailed Results Breakdown
  renderQuizResults(results) {
    const root = document.getElementById("quizzesModuleRoot");
    if (!root) return;

    let performanceBadge = "Good Practice Run";
    let badgeColor = "var(--accent-cyan)";
    if (results.accuracy >= 80) {
      performanceBadge = "🌟 Top GATE Aspirant Standard";
      badgeColor = "var(--success)";
    } else if (results.accuracy < 50) {
      performanceBadge = "⚠️ Needs Concept Revision";
      badgeColor = "var(--warning)";
    }

    let html = `
      <div style="max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Results Card -->
        <div class="card-panel" style="text-align: center; padding: 2rem;">
          <div style="display: inline-block; padding: 0.35rem 0.85rem; border-radius: 9999px; background: rgba(0, 229, 255, 0.12); border: 1px solid var(--border-medium); color: ${badgeColor}; font-weight: 700; font-size: 0.82rem; margin-bottom: 0.75rem;">
            ${performanceBadge}
          </div>
          
          <h2 style="font-family: var(--font-heading); font-size: 2rem; color: #fff; margin-bottom: 0.25rem;">
            Quiz Practice Complete!
          </h2>
          <p style="color: var(--text-secondary); font-size: 0.9rem;">
            ${results.subjectName} &bull; ${results.totalQ} Questions Practiced
          </p>

          <!-- Score Metrics Row -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin: 1.5rem 0;">
            <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Marks Scored</span>
              <div style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 700; color: var(--accent-cyan);">
                ${results.earnedMarks} <span style="font-size: 0.9rem; color: var(--text-secondary);">/ ${results.totalMarks}</span>
              </div>
            </div>

            <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Accuracy</span>
              <div style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 700; color: ${results.accuracy >= 70 ? 'var(--success)' : 'var(--warning)'};">
                ${results.accuracy}%
              </div>
            </div>

            <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Correct</span>
              <div style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 700; color: var(--success);">
                ${results.correctCount}
              </div>
            </div>

            <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1rem;">
              <span style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">Mistakes</span>
              <div style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 700; color: ${results.incorrectCount > 0 ? 'var(--danger)' : 'var(--text-muted)'};">
                ${results.incorrectCount}
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
            ${results.incorrectQuestions.length > 0 ? `
              <button class="btn btn-primary" id="btnRetryIncorrect">
                <i class="fa-solid fa-rotate-right"></i> Retry ${results.incorrectQuestions.length} Incorrect Question${results.incorrectQuestions.length === 1 ? '' : 's'}
              </button>
            ` : ''}
            <button class="btn btn-secondary" id="btnNewQuiz">
              <i class="fa-solid fa-crosshairs"></i> New Practice Drill
            </button>
            <a href="#dashboard" class="btn btn-secondary">
              <i class="fa-solid fa-house"></i> Back to Dashboard
            </a>
          </div>
        </div>

        <!-- Question By Question Solutions Review -->
        <div class="card-panel">
          <h3 class="card-panel-title">
            <i class="fa-solid fa-list-check" style="color: var(--accent-cyan);"></i>
            Question Derivations & Solutions Review
          </h3>

          <div style="display: flex; flex-direction: column; gap: 1.25rem; margin-top: 1rem;">
            ${results.questions.map((q, idx) => {
              const userAns = results.userAnswers[q.id];
              const isCorrect = this.checkIfCorrect(q, userAns);

              return `
                <div style="background: var(--bg-secondary); border: 1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}; border-radius: var(--border-radius-md); padding: 1.25rem;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.65rem;">
                    <strong style="color: #fff; font-size: 0.95rem;">Q${idx + 1}. [${q.questionType}] ${q.marks} Mark${q.marks === 1 ? '' : 's'}</strong>
                    <span style="font-size: 0.78rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; background: ${isCorrect ? 'var(--success-bg)' : 'var(--danger-bg)'}; color: ${isCorrect ? 'var(--success)' : 'var(--danger)'};">
                      ${isCorrect ? 'Correct' : userAns ? 'Incorrect' : 'Unattempted'}
                    </span>
                  </div>

                  <p style="font-size: 0.92rem; color: #fff; line-height: 1.5; margin-bottom: 0.75rem;">
                    ${q.questionText}
                  </p>

                  <div style="display: flex; gap: 1.5rem; font-size: 0.85rem; margin-bottom: 0.75rem;">
                    <div>Your Answer: <strong style="color: ${isCorrect ? 'var(--success)' : 'var(--danger)'};">${userAns !== undefined && userAns !== "" ? userAns : "None"}</strong></div>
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

    // Retry incorrect questions handler
    const btnRetry = document.getElementById("btnRetryIncorrect");
    if (btnRetry) {
      btnRetry.addEventListener("click", () => {
        this.session = {
          config: { feedbackMode: "immediate", timerMode: "none" },
          questions: results.incorrectQuestions,
          currentIndex: 0,
          userAnswers: {},
          isSubmitted: {},
          startTime: Date.now(),
          timeRemainingSec: null
        };
        this.renderActiveQuestion();
      });
    }

    // New quiz button handler
    const btnNew = document.getElementById("btnNewQuiz");
    if (btnNew) {
      btnNew.addEventListener("click", () => {
        this.renderSetup();
      });
    }
  }
};
