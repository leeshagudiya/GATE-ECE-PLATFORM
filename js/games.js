/**
 * GATE ECE Learning Hub - ECE Game Arena Module
 * Three educational games:
 * 1. Formula Challenge (Time-attack formula recall)
 * 2. Component Match (Interactive symbol & property memory pairing)
 * 3. Circuit Quiz (Circuit behavior, node voltages & logic puzzles)
 */

const GamesModule = {
  activeGame: null,
  gameTimer: null,
  gameState: {},

  init() {
    this.renderGameHub();
  },

  // Game Arena Menu Hub
  renderGameHub() {
    this.stopTimer();
    const root = document.getElementById("gamesModuleRoot");
    if (!root) return;

    const scores = StorageManager.getGameScores();

    let html = `
      <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 1000px; margin: 0 auto;">
        
        <!-- Header Banner -->
        <div class="card-panel">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="welcome-badge" style="background: rgba(168, 85, 247, 0.15); color: var(--purple); border-color: rgba(168, 85, 247, 0.3);">
                <i class="fa-solid fa-gamepad"></i> Gamified Engineering Arena
              </span>
              <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin-top: 0.35rem;">
                ECE Game Arena
              </h2>
              <p style="color: var(--text-secondary); font-size: 0.9rem; max-width: 650px;">
                Strengthen intuition, memorize standard equations, and recognize circuit schematics through competitive educational games.
              </p>
            </div>
          </div>
        </div>

        <!-- 3 Game Selection Cards -->
        <div class="kpi-grid" style="grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));">
          
          <!-- Game 1: Formula Challenge -->
          <div class="kpi-card" style="border-top: 4px solid var(--accent-cyan); display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                <div class="kpi-icon-bubble cyan"><i class="fa-solid fa-bolt"></i></div>
                <span class="badge" style="font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; background: rgba(0, 229, 255, 0.1); color: var(--accent-cyan); border: 1px solid var(--border-medium);">
                  Speed & Recall
                </span>
              </div>
              <h3 style="font-family: var(--font-heading); font-size: 1.2rem; color: #fff; margin-bottom: 0.35rem;">
                Formula Challenge
              </h3>
              <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 1rem;">
                Race against a 15-second countdown! Identify correct engineering formulas before time expires to build speed accuracy.
              </p>
            </div>

            <div style="border-top: 1px solid var(--border-subtle); padding-top: 0.75rem;">
              <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.75rem;">
                <span>High Score: <strong style="color: var(--accent-cyan);">${scores.formulaChallenge?.highScore || 0} pts</strong></span>
                <span>Played: <strong>${scores.formulaChallenge?.gamesPlayed || 0}</strong></span>
              </div>
              <button class="btn btn-primary" id="btnPlayFormulaChallenge" style="width: 100%;">
                <i class="fa-solid fa-play"></i> Play Formula Challenge
              </button>
            </div>
          </div>

          <!-- Game 2: Component Match -->
          <div class="kpi-card" style="border-top: 4px solid var(--success); display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                <div class="kpi-icon-bubble green"><i class="fa-solid fa-puzzle-piece"></i></div>
                <span class="badge" style="font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; background: var(--success-bg); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3);">
                  Memory Match
                </span>
              </div>
              <h3 style="font-family: var(--font-heading); font-size: 1.2rem; color: #fff; margin-bottom: 0.35rem;">
                Component Match
              </h3>
              <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 1rem;">
                Pair electronic components and devices with their key equations and properties. Test memory and technical recognition.
              </p>
            </div>

            <div style="border-top: 1px solid var(--border-subtle); padding-top: 0.75rem;">
              <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.75rem;">
                <span>High Score: <strong style="color: var(--success);">${scores.componentMatch?.highScore || 0} pts</strong></span>
                <span>Played: <strong>${scores.componentMatch?.gamesPlayed || 0}</strong></span>
              </div>
              <button class="btn btn-primary" id="btnPlayComponentMatch" style="width: 100%; background: linear-gradient(135deg, #10b981, #059669); border-color: #10b981;">
                <i class="fa-solid fa-play"></i> Play Component Match
              </button>
            </div>
          </div>

          <!-- Game 3: Circuit Quiz -->
          <div class="kpi-card" style="border-top: 4px solid var(--warning); display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                <div class="kpi-icon-bubble orange"><i class="fa-solid fa-microchip"></i></div>
                <span class="badge" style="font-size: 0.72rem; padding: 2px 7px; border-radius: 4px; background: var(--warning-bg); color: var(--warning); border: 1px solid rgba(245, 158, 11, 0.3);">
                  Circuit Logic
                </span>
              </div>
              <h3 style="font-family: var(--font-heading); font-size: 1.2rem; color: #fff; margin-bottom: 0.35rem;">
                Circuit Puzzle Quiz
              </h3>
              <p style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 1rem;">
                Solve real-world circuit scenarios, node voltages, logic waveforms, and amplifier behaviors under step-by-step challenges.
              </p>
            </div>

            <div style="border-top: 1px solid var(--border-subtle); padding-top: 0.75rem;">
              <div style="display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.75rem;">
                <span>High Score: <strong style="color: var(--warning);">${scores.circuitQuiz?.highScore || 0} pts</strong></span>
                <span>Played: <strong>${scores.circuitQuiz?.gamesPlayed || 0}</strong></span>
              </div>
              <button class="btn btn-primary" id="btnPlayCircuitQuiz" style="width: 100%; background: linear-gradient(135deg, #f59e0b, #d97706); border-color: #f59e0b;">
                <i class="fa-solid fa-play"></i> Play Circuit Quiz
              </button>
            </div>
          </div>

        </div>

      </div>
    `;

    root.innerHTML = html;

    document.getElementById("btnPlayFormulaChallenge").addEventListener("click", () => this.startFormulaChallenge());
    document.getElementById("btnPlayComponentMatch").addEventListener("click", () => this.startComponentMatch());
    document.getElementById("btnPlayCircuitQuiz").addEventListener("click", () => this.startCircuitQuiz());
  },

  stopTimer() {
    if (this.gameTimer) {
      clearInterval(this.gameTimer);
      this.gameTimer = null;
    }
  },

  // =========================================================================
  // GAME 1: FORMULA CHALLENGE
  // =========================================================================
  startFormulaChallenge() {
    this.activeGame = "formulaChallenge";
    const formulas = typeof GATE_FORMULAS !== "undefined" ? [...GATE_FORMULAS] : [];
    if (formulas.length === 0) return;

    // Pick 5 randomized rounds
    const rounds = [...formulas].sort(() => 0.5 - Math.random()).slice(0, 5);

    this.gameState = {
      rounds,
      currentRound: 0,
      score: 0,
      streak: 0,
      timePerQuestion: 15,
      timerSec: 15
    };

    this.renderFormulaChallengeRound();
  },

  renderFormulaChallengeRound() {
    this.stopTimer();
    const root = document.getElementById("gamesModuleRoot");
    if (!root) return;

    const round = this.gameState.rounds[this.gameState.currentRound];
    const total = this.gameState.rounds.length;
    this.gameState.timerSec = this.gameState.timePerQuestion;

    // Create 3 decoys
    const allFormulas = GATE_FORMULAS.filter(f => f.id !== round.id);
    const decoys = allFormulas.slice(0, 3).map(f => f.expression);
    const options = [...decoys, round.expression].sort(() => 0.5 - Math.random());

    let html = `
      <div style="max-width: 720px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <!-- Game Topbar -->
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <button class="btn btn-secondary btn-sm" id="btnExitGame">
            <i class="fa-solid fa-arrow-left"></i> Exit Game
          </button>
          
          <div style="display: flex; gap: 1rem; align-items: center;">
            <span class="stat-pill" style="font-size: 0.85rem; font-weight: 700;">
              Round ${this.gameState.currentRound + 1} / ${total}
            </span>
            <div class="stat-pill fire" style="font-family: var(--font-mono); font-size: 1.05rem;">
              <i class="fa-solid fa-stopwatch"></i> <span id="fcTimerText">15s</span>
            </div>
            <span class="stat-pill target" style="font-weight: 700;">
              Score: <span id="fcScoreText">${this.gameState.score}</span>
            </span>
          </div>
        </div>

        <!-- Question Card -->
        <div class="card-panel" style="text-align: center; padding: 2rem;">
          <span style="font-size: 0.78rem; color: var(--accent-cyan); text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">
            Identify Correct Relation
          </span>
          <h2 style="font-family: var(--font-heading); font-size: 1.6rem; color: #fff; margin: 0.5rem 0 1rem;">
            ${round.name}
          </h2>
          <p style="font-size: 0.88rem; color: var(--text-secondary); max-width: 520px; margin: 0 auto 1.5rem;">
            ${round.conditions}
          </p>

          <div style="display: flex; flex-direction: column; gap: 0.75rem; text-align: left;">
            ${options.map((opt, i) => `
              <button class="btn btn-secondary btn-fc-opt" data-expr="${encodeURIComponent(opt)}" style="justify-content: flex-start; padding: 1rem 1.25rem; font-family: var(--font-mono); font-size: 1.05rem;">
                <span style="color: var(--accent-cyan); font-weight: 700; margin-right: 0.75rem;">${String.fromCharCode(65 + i)}.</span>
                ${opt}
              </button>
            `).join("")}
          </div>

          <div id="fcRoundFeedback" style="display: none; margin-top: 1.25rem; padding: 1rem; border-radius: var(--border-radius-md); font-size: 0.9rem; text-align: left;"></div>
        </div>

      </div>
    `;

    root.innerHTML = html;

    // Timer countdown
    const timerText = document.getElementById("fcTimerText");
    this.gameTimer = setInterval(() => {
      this.gameState.timerSec--;
      if (timerText) timerText.textContent = `${this.gameState.timerSec}s`;

      if (this.gameState.timerSec <= 0) {
        this.stopTimer();
        this.handleFormulaTimeout(round);
      }
    }, 1000);

    // Option clicks
    root.querySelectorAll(".btn-fc-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        this.stopTimer();
        const chosen = decodeURIComponent(btn.getAttribute("data-expr"));
        this.handleFormulaAnswer(round, chosen);
      });
    });

    document.getElementById("btnExitGame").addEventListener("click", () => this.renderGameHub());
  },

  handleFormulaAnswer(round, chosen) {
    const isCorrect = chosen.trim() === round.expression.trim();
    const fb = document.getElementById("fcRoundFeedback");

    if (isCorrect) {
      const points = 100 + (this.gameState.timerSec * 10);
      this.gameState.score += points;
      this.gameState.streak++;
      fb.style.display = "block";
      fb.style.background = "var(--success-bg)";
      fb.style.border = "1px solid var(--success)";
      fb.innerHTML = `
        <strong style="color: var(--success);"><i class="fa-solid fa-circle-check"></i> Correct! +${points} Points</strong>
        <div style="font-size: 0.8rem; color: #fff; margin-top: 0.35rem;">${round.example}</div>
      `;
    } else {
      this.gameState.streak = 0;
      fb.style.display = "block";
      fb.style.background = "var(--danger-bg)";
      fb.style.border = "1px solid var(--danger)";
      fb.innerHTML = `
        <strong style="color: var(--danger);"><i class="fa-solid fa-circle-xmark"></i> Incorrect!</strong>
        <div style="font-size: 0.8rem; color: #fff; margin-top: 0.35rem;">Correct formula: <code style="color: var(--accent-cyan);">${round.expression}</code></div>
      `;
    }

    setTimeout(() => {
      if (this.gameState.currentRound < this.gameState.rounds.length - 1) {
        this.gameState.currentRound++;
        this.renderFormulaChallengeRound();
      } else {
        this.finishFormulaChallenge();
      }
    }, 1800);
  },

  handleFormulaTimeout(round) {
    const fb = document.getElementById("fcRoundFeedback");
    if (fb) {
      fb.style.display = "block";
      fb.style.background = "var(--warning-bg)";
      fb.style.border = "1px solid var(--warning)";
      fb.innerHTML = `
        <strong style="color: var(--warning);"><i class="fa-solid fa-hourglass-end"></i> Time Expired!</strong>
        <div style="font-size: 0.8rem; color: #fff; margin-top: 0.35rem;">Correct formula was: <code style="color: var(--accent-cyan);">${round.expression}</code></div>
      `;
    }

    setTimeout(() => {
      if (this.gameState.currentRound < this.gameState.rounds.length - 1) {
        this.gameState.currentRound++;
        this.renderFormulaChallengeRound();
      } else {
        this.finishFormulaChallenge();
      }
    }, 1800);
  },

  finishFormulaChallenge() {
    StorageManager.recordGameScore("formulaChallenge", this.gameState.score);
    const root = document.getElementById("gamesModuleRoot");
    if (!root) return;

    root.innerHTML = `
      <div style="max-width: 600px; margin: 0 auto; text-align: center; padding: 2.5rem;" class="card-panel">
        <span class="welcome-badge" style="background: var(--success-bg); color: var(--success);"><i class="fa-solid fa-trophy"></i> Challenge Complete</span>
        <h2 style="font-family: var(--font-heading); font-size: 2rem; color: #fff; margin: 0.5rem 0;">Formula Challenge Results</h2>
        <div style="font-family: var(--font-heading); font-size: 2.8rem; font-weight: 800; color: var(--accent-cyan); margin: 1rem 0;">
          ${this.gameState.score} <span style="font-size: 1rem; color: var(--text-secondary);">pts</span>
        </div>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.5rem;">
          Great speed recall session! Your score has been persisted in your records.
        </p>
        <div style="display: flex; gap: 0.75rem; justify-content: center;">
          <button class="btn btn-primary" id="btnRestartFc"><i class="fa-solid fa-rotate-right"></i> Play Again</button>
          <button class="btn btn-secondary" id="btnBackToArena"><i class="fa-solid fa-gamepad"></i> Game Arena</button>
        </div>
      </div>
    `;

    document.getElementById("btnRestartFc").addEventListener("click", () => this.startFormulaChallenge());
    document.getElementById("btnBackToArena").addEventListener("click", () => this.renderGameHub());
  },

  // =========================================================================
  // GAME 2: COMPONENT & SYMBOL MATCH (Memory Pair Cards)
  // =========================================================================
  startComponentMatch() {
    this.activeGame = "componentMatch";
    const pairs = [
      { id: "p1", term: "Zener Diode", match: "Heavy doping, reverse breakdown voltage reference" },
      { id: "p2", term: "MOSFET Saturation", match: "Pinch-off at drain: V_DS >= V_GS - V_th" },
      { id: "p3", term: "Op-Amp Virtual Short", match: "V+ = V- due to infinite open-loop gain A_OL" },
      { id: "p4", term: "Barkhausen Criterion", match: "|A * beta| = 1 and phase shift = 0 or 360 degrees" },
      { id: "p5", term: "Nyquist Rate", match: "f_s >= 2 * f_max to prevent aliasing" },
      { id: "p6", term: "Quarter-Wave Transformer", match: "Z_in = Z_0^2 / Z_L for impedance matching" }
    ];

    // Build 12 deck cards (6 pairs)
    const cards = [];
    pairs.forEach((p, idx) => {
      cards.push({ cardId: `c_${idx}_a`, pairId: p.id, text: p.term, isTerm: true });
      cards.push({ cardId: `c_${idx}_b`, pairId: p.id, text: p.match, isTerm: false });
    });

    // Shuffle deck
    cards.sort(() => 0.5 - Math.random());

    this.gameState = {
      cards,
      flippedCards: [],
      matchedPairIds: [],
      moves: 0,
      startTime: Date.now(),
      timerSec: 0
    };

    this.renderComponentMatch();
  },

  renderComponentMatch() {
    this.stopTimer();
    const root = document.getElementById("gamesModuleRoot");
    if (!root) return;

    let html = `
      <div style="max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.25rem;">
        
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <button class="btn btn-secondary btn-sm" id="btnExitMatch">
            <i class="fa-solid fa-arrow-left"></i> Exit Game
          </button>
          
          <div style="display: flex; gap: 1rem; align-items: center;">
            <span class="stat-pill" style="font-weight: 700;">
              Moves: <span id="cmMovesCount">${this.gameState.moves}</span>
            </span>
            <div class="stat-pill fire" style="font-family: var(--font-mono); font-size: 1.05rem;">
              <i class="fa-solid fa-stopwatch"></i> <span id="cmTimerDisplay">${this.gameState.timerSec}s</span>
            </div>
            <span class="stat-pill accuracy" style="font-weight: 700;">
              Matched: ${this.gameState.matchedPairIds.length} / 6
            </span>
          </div>
        </div>

        <!-- 3x4 Grid of Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.85rem;" id="cmCardGrid">
          ${this.gameState.cards.map((c, i) => {
            const isFlipped = this.gameState.flippedCards.some(fc => fc.cardId === c.cardId);
            const isMatched = this.gameState.matchedPairIds.includes(c.pairId);

            let bg = "var(--bg-secondary)";
            let border = "var(--border-subtle)";
            let content = '<i class="fa-solid fa-microchip" style="font-size: 1.75rem; color: var(--text-muted);"></i>';

            if (isMatched) {
              bg = "rgba(16, 185, 129, 0.15)";
              border = "var(--success)";
              content = `<span style="font-weight: 600; font-size: 0.82rem; color: var(--success);">${c.text}</span>`;
            } else if (isFlipped) {
              bg = "var(--bg-surface-active)";
              border = "var(--accent-cyan)";
              content = `<span style="font-weight: 600; font-size: 0.82rem; color: #fff;">${c.text}</span>`;
            }

            return `
              <div class="cm-card-tile" data-card-id="${c.cardId}" style="
                min-height: 120px;
                padding: 1rem;
                background: ${bg};
                border: 2px solid ${border};
                border-radius: var(--border-radius-md);
                display: flex;
                align-items: center;
                justify-content: center;
                text-align: center;
                cursor: ${isMatched || isFlipped ? 'default' : 'pointer'};
                transition: all var(--transition-fast);
              ">
                ${content}
              </div>
            `;
          }).join("")}
        </div>

      </div>
    `;

    root.innerHTML = html;

    // Start timer
    this.gameTimer = setInterval(() => {
      this.gameState.timerSec++;
      const el = document.getElementById("cmTimerDisplay");
      if (el) el.textContent = `${this.gameState.timerSec}s`;
    }, 1000);

    // Bind card clicks
    root.querySelectorAll(".cm-card-tile").forEach(tile => {
      tile.addEventListener("click", () => {
        const cId = tile.getAttribute("data-card-id");
        this.handleCardFlip(cId);
      });
    });

    document.getElementById("btnExitMatch").addEventListener("click", () => this.renderGameHub());
  },

  handleCardFlip(cardId) {
    if (this.gameState.flippedCards.length >= 2) return;
    const card = this.gameState.cards.find(c => c.cardId === cardId);
    if (!card || this.gameState.matchedPairIds.includes(card.pairId)) return;
    if (this.gameState.flippedCards.some(fc => fc.cardId === cardId)) return;

    this.gameState.flippedCards.push(card);
    this.renderComponentMatch();

    if (this.gameState.flippedCards.length === 2) {
      this.gameState.moves++;
      const [c1, c2] = this.gameState.flippedCards;

      if (c1.pairId === c2.pairId && c1.cardId !== c2.cardId) {
        // Matched!
        this.gameState.matchedPairIds.push(c1.pairId);
        this.gameState.flippedCards = [];
        this.renderComponentMatch();

        if (this.gameState.matchedPairIds.length === 6) {
          this.finishComponentMatch();
        }
      } else {
        // Not a match, flip back after 1 sec
        setTimeout(() => {
          this.gameState.flippedCards = [];
          this.renderComponentMatch();
        }, 1100);
      }
    }
  },

  finishComponentMatch() {
    this.stopTimer();
    const finalScore = Math.max(100, 1000 - (this.gameState.moves * 30) - (this.gameState.timerSec * 5));
    StorageManager.recordGameScore("componentMatch", finalScore);

    const root = document.getElementById("gamesModuleRoot");
    if (!root) return;

    root.innerHTML = `
      <div style="max-width: 600px; margin: 0 auto; text-align: center; padding: 2.5rem;" class="card-panel">
        <span class="welcome-badge" style="background: var(--success-bg); color: var(--success);"><i class="fa-solid fa-trophy"></i> Match Cleared</span>
        <h2 style="font-family: var(--font-heading); font-size: 2rem; color: #fff; margin: 0.5rem 0;">Component Match Victory</h2>
        <div style="font-family: var(--font-heading); font-size: 2.8rem; font-weight: 800; color: var(--success); margin: 1rem 0;">
          ${finalScore} <span style="font-size: 1rem; color: var(--text-secondary);">pts</span>
        </div>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.5rem;">
          Completed in <strong>${this.gameState.moves} moves</strong> and <strong>${this.gameState.timerSec} seconds</strong>!
        </p>
        <div style="display: flex; gap: 0.75rem; justify-content: center;">
          <button class="btn btn-primary" id="btnRestartMatch"><i class="fa-solid fa-rotate-right"></i> Replay</button>
          <button class="btn btn-secondary" id="btnBackToArena"><i class="fa-solid fa-gamepad"></i> Game Arena</button>
        </div>
      </div>
    `;

    document.getElementById("btnRestartMatch").addEventListener("click", () => this.startComponentMatch());
    document.getElementById("btnBackToArena").addEventListener("click", () => this.renderGameHub());
  },

  // =========================================================================
  // GAME 3: CIRCUIT PUZZLE QUIZ
  // =========================================================================
  startCircuitQuiz() {
    this.activeGame = "circuitQuiz";
    const circuitPuzzles = [
      {
        id: "cp1",
        title: "Node Voltage at Inverting Op-Amp Junction",
        scenario: "In an inverting amplifier circuit with input V_in = 5V, R_1 = 10k, R_f = 50k, and non-inverting terminal grounded, what is the node voltage at the inverting input terminal (-)?",
        options: ["0 V (Virtual Ground)", "-25 V", "5 V", "-5 V"],
        correct: 0,
        explanation: "By the virtual short concept in negative feedback op-amps with infinite open-loop gain, V_- is held at the potential of V_+, which is 0 V (Virtual Ground)."
      },
      {
        id: "cp2",
        title: "KCL at Diode Peak Detector",
        scenario: "A peak detector diode circuit receives a sinusoidal input v(t) = 10 sin(100 pi t) V. Assuming an ideal diode, what is the steady-state DC voltage across the capacitor?",
        options: ["10 V", "0 V", "7.07 V", "20 V"],
        correct: 0,
        explanation: "The diode turns on during the positive peak and charges the capacitor to the peak value V_m = 10 V. After reaching the peak, the diode reverse biases and holds 10 V."
      },
      {
        id: "cp3",
        title: "Logic Gate Race Hazard",
        scenario: "What type of logic gate gives an output of logic '1' ONLY when its two inputs are different from each other?",
        options: ["XOR Gate", "XNOR Gate", "NAND Gate", "NOR Gate"],
        correct: 0,
        explanation: "An Exclusive-OR (XOR) gate gives output Y = A'B + AB', which equals 1 if and only if A != B."
      }
    ];

    this.gameState = {
      puzzles: circuitPuzzles,
      currentIdx: 0,
      score: 0
    };

    this.renderCircuitQuizRound();
  },

  renderCircuitQuizRound() {
    const root = document.getElementById("gamesModuleRoot");
    if (!root) return;

    const p = this.gameState.puzzles[this.gameState.currentIdx];
    const total = this.gameState.puzzles.length;

    let html = `
      <div style="max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.5rem;">
        
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <button class="btn btn-secondary btn-sm" id="btnExitCircuit">
            <i class="fa-solid fa-arrow-left"></i> Exit Game
          </button>
          
          <div style="display: flex; gap: 1rem; align-items: center;">
            <span class="stat-pill" style="font-weight: 700;">
              Puzzle ${this.gameState.currentIdx + 1} / ${total}
            </span>
            <span class="stat-pill fire" style="font-weight: 700;">
              Score: ${this.gameState.score}
            </span>
          </div>
        </div>

        <div class="card-panel" style="padding: 2rem;">
          <span style="font-size: 0.78rem; color: var(--warning); text-transform: uppercase; font-weight: 700;">
            <i class="fa-solid fa-microchip"></i> Circuit Behavior Analysis
          </span>
          <h2 style="font-family: var(--font-heading); font-size: 1.45rem; color: #fff; margin: 0.4rem 0 1rem;">
            ${p.title}
          </h2>

          <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--border-radius-md); padding: 1.25rem; font-size: 0.95rem; color: #fff; line-height: 1.6; margin-bottom: 1.25rem;">
            ${p.scenario}
          </div>

          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            ${p.options.map((opt, i) => `
              <button class="btn btn-secondary btn-circuit-opt" data-opt-idx="${i}" style="justify-content: flex-start; padding: 0.85rem 1.25rem; font-size: 0.95rem;">
                <span style="color: var(--accent-cyan); font-weight: 700; margin-right: 0.75rem;">${String.fromCharCode(65 + i)}.</span>
                ${opt}
              </button>
            `).join("")}
          </div>

          <div id="circuitFeedback" style="display: none; margin-top: 1.25rem; padding: 1rem; border-radius: var(--border-radius-md); font-size: 0.88rem; line-height: 1.5;"></div>
        </div>

      </div>
    `;

    root.innerHTML = html;

    root.querySelectorAll(".btn-circuit-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        const chosenIdx = parseInt(btn.getAttribute("data-opt-idx"), 10);
        const fb = document.getElementById("circuitFeedback");
        const isCorrect = chosenIdx === p.correct;

        fb.style.display = "block";
        if (isCorrect) {
          this.gameState.score += 200;
          fb.style.background = "var(--success-bg)";
          fb.style.border = "1px solid var(--success)";
          fb.innerHTML = `
            <strong style="color: var(--success);"><i class="fa-solid fa-circle-check"></i> Correct! +200 Points</strong>
            <p style="color: #fff; margin-top: 0.35rem;">${p.explanation}</p>
          `;
        } else {
          fb.style.background = "var(--danger-bg)";
          fb.style.border = "1px solid var(--danger)";
          fb.innerHTML = `
            <strong style="color: var(--danger);"><i class="fa-solid fa-circle-xmark"></i> Incorrect!</strong>
            <p style="color: #fff; margin-top: 0.35rem;">Correct: ${p.options[p.correct]}<br>${p.explanation}</p>
          `;
        }

        setTimeout(() => {
          if (this.gameState.currentIdx < this.gameState.puzzles.length - 1) {
            this.gameState.currentIdx++;
            this.renderCircuitQuizRound();
          } else {
            this.finishCircuitQuiz();
          }
        }, 2000);
      });
    });

    document.getElementById("btnExitCircuit").addEventListener("click", () => this.renderGameHub());
  },

  finishCircuitQuiz() {
    StorageManager.recordGameScore("circuitQuiz", this.gameState.score);
    const root = document.getElementById("gamesModuleRoot");
    if (!root) return;

    root.innerHTML = `
      <div style="max-width: 600px; margin: 0 auto; text-align: center; padding: 2.5rem;" class="card-panel">
        <span class="welcome-badge" style="background: var(--warning-bg); color: var(--warning);"><i class="fa-solid fa-trophy"></i> Puzzle Complete</span>
        <h2 style="font-family: var(--font-heading); font-size: 2rem; color: #fff; margin: 0.5rem 0;">Circuit Quiz Solved</h2>
        <div style="font-family: var(--font-heading); font-size: 2.8rem; font-weight: 800; color: var(--warning); margin: 1rem 0;">
          ${this.gameState.score} <span style="font-size: 1rem; color: var(--text-secondary);">pts</span>
        </div>
        <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 1.5rem;">
          You've solved the circuit behavior puzzles!
        </p>
        <div style="display: flex; gap: 0.75rem; justify-content: center;">
          <button class="btn btn-primary" id="btnRestartCircuit"><i class="fa-solid fa-rotate-right"></i> Play Again</button>
          <button class="btn btn-secondary" id="btnBackToArena"><i class="fa-solid fa-gamepad"></i> Game Arena</button>
        </div>
      </div>
    `;

    document.getElementById("btnRestartCircuit").addEventListener("click", () => this.startCircuitQuiz());
    document.getElementById("btnBackToArena").addEventListener("click", () => this.renderGameHub());
  }
};
