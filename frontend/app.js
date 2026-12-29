/**
 * GATE ECE Learning Hub - Frontend Application Coordinator
 * Connects to Express REST API, monitors live health, renders the 10 subjects,
 * manages loading/error states, and handles accessible modals.
 */

// 1. Configurable API Base URL (no secrets in client code)
// Uses local Express API on localhost/file:// and same-origin /api when deployed (e.g. Vercel)
const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname) || window.location.protocol === 'file:';
const API_BASE_URL = window.API_BASE_URL || (isLocalHost ? 'http://localhost:5000/api' : '/api');

// 2. Authoritative Fallback Dataset for the 10 GATE ECE Subjects
// Used when backend /api/subjects is pending implementation
const FALLBACK_SUBJECTS = [
  {
    id: "eng_math",
    name: "Engineering Mathematics",
    code: "EM",
    weightage: "13-15 Marks",
    avg_questions: 8,
    description: "Linear Algebra, Calculus, Differential Equations, Vector Analysis, Complex Variables, Probability and Statistics.",
    color: "#38bdf8",
    icon: "fa-calculator",
    topics: ["Linear Algebra", "Calculus", "Differential Equations", "Complex Analysis", "Probability & Statistics"]
  },
  {
    id: "general_aptitude",
    name: "General Aptitude",
    code: "GA",
    weightage: "15 Marks (Fixed)",
    avg_questions: 10,
    description: "Verbal Ability, Quantitative Aptitude, Analytical Reasoning, and Spatial Aptitude. Universal scoring booster for all aspirants.",
    color: "#818cf8",
    icon: "fa-brain",
    topics: ["Quantitative Aptitude", "Verbal Ability", "Analytical Reasoning", "Spatial Aptitude"]
  },
  {
    id: "networks",
    name: "Network Theory",
    code: "NET",
    weightage: "8-11 Marks",
    avg_questions: 5,
    description: "Network solution methods, theorems, transient response, AC steady state analysis, resonant circuits, and two-port networks.",
    color: "#34d399",
    icon: "fa-project-diagram",
    topics: ["Network Basics & Theorems", "Transient Analysis", "AC Sinusoidal Steady State", "Two-Port Networks"]
  },
  {
    id: "edc",
    name: "Electronic Devices",
    code: "EDC",
    weightage: "8-10 Marks",
    avg_questions: 5,
    description: "Semiconductor physics, carrier transport, P-N junction diodes, Zener diodes, BJT physics, MOS capacitors, and MOSFET operation.",
    color: "#f472b6",
    icon: "fa-microchip",
    topics: ["Semiconductor Fundamentals", "P-N Junction & Diodes", "BJT Physics", "MOS Capacitor & MOSFET"]
  },
  {
    id: "analog",
    name: "Analog Circuits",
    code: "AC",
    weightage: "8-11 Marks",
    avg_questions: 6,
    description: "Diode circuits, small-signal BJT/MOSFET amplifiers, operational amplifier applications, active filters, feedback, and oscillators.",
    color: "#fb923c",
    icon: "fa-wave-square",
    topics: ["Diode Applications", "Transistor Amplifiers", "Operational Amplifiers", "Feedback & Oscillators"]
  },
  {
    id: "digital",
    name: "Digital Circuits",
    code: "DC",
    weightage: "8-10 Marks",
    avg_questions: 5,
    description: "Boolean algebra, combinational logic design, sequential circuits (flip-flops, counters, registers), ADC/DAC converters, and memories.",
    color: "#a78bfa",
    icon: "fa-toggle-on",
    topics: ["Boolean Algebra & Gates", "Combinational Circuits", "Sequential Circuits", "Data Converters & Memory"]
  },
  {
    id: "signals",
    name: "Signals and Systems",
    code: "SS",
    weightage: "7-9 Marks",
    avg_questions: 5,
    description: "Continuous and discrete signals, LTI systems, convolution, continuous and discrete Fourier transforms, Laplace transform, and Z-transform.",
    color: "#22d3ee",
    icon: "fa-chart-area",
    topics: ["Signal Classifications & LTI Systems", "Fourier Analysis", "Laplace Transform", "Z-Transform & Sampling"]
  },
  {
    id: "control",
    name: "Control Systems",
    code: "CS",
    weightage: "8-10 Marks",
    avg_questions: 5,
    description: "Transfer functions, block diagram reduction, signal flow graphs, time response, Routh-Hurwitz, Root locus, Bode plots, Nyquist, and state space.",
    color: "#4ade80",
    icon: "fa-sliders-h",
    topics: ["Modeling & Transfer Functions", "Time Domain Analysis", "Stability & Root Locus", "Frequency Response Analysis", "State Space Analysis"]
  },
  {
    id: "communications",
    name: "Communications",
    code: "COMM",
    weightage: "9-12 Marks",
    avg_questions: 6,
    description: "Random processes and noise, analog modulation (AM/FM/PM), digital modulation (ASK, PSK, QAM), information theory, and digital receiver SNR.",
    color: "#60a5fa",
    icon: "fa-satellite-dish",
    topics: ["Random Processes & Noise", "Analog Communications", "Digital Communications", "Information Theory & Coding"]
  },
  {
    id: "emft",
    name: "Electromagnetics",
    code: "EMFT",
    weightage: "8-10 Marks",
    avg_questions: 5,
    description: "Maxwell's equations, uniform plane waves, reflection/refraction, transmission lines, Smith chart, rectangular waveguides, and dipole antennas.",
    color: "#e879f9",
    icon: "fa-magnet",
    topics: ["Electrostatics & Maxwell's Equations", "Uniform Plane Waves", "Transmission Lines", "Waveguides & Antennas"]
  }
];

const App = {
  subjects: [],
  filteredSubjects: [],
  healthStatus: null,
  currentView: 'dashboard',
  currentUser: null,
  isGuest: false,
  quiz: {
    sessionId: null,
    subjectId: null,
    difficulty: '',
    count: 5,
    questions: [],
    currentIndex: 0,
    answers: {},
    startTime: null,
    results: null
  },

  async init() {
    this.bindEvents();
    this.checkHealth();
    this.loadSubjects();
    
    // 1. Verify active student login session from secure HTTP-only cookie
    await this.checkAuthSession();

    // 2. Client-side hash routing
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  },

  // ------------------------------------------------------------------------
  // Client-Side Hash Router with Authentication Gatekeeper
  // ------------------------------------------------------------------------
  handleRoute() {
    const hash = window.location.hash || '#dashboard';

    // Authentication Guard:
    // If visitor is not logged in and has not entered guest preview mode, gate access to #login
    if (!this.currentUser && !this.isGuest) {
      if (hash === '#signup') {
        this.showView('auth', 'signup');
        return;
      }
      if (hash !== '#login') {
        window.location.hash = '#login';
        return;
      }
      this.showView('auth', 'login');
      return;
    }

    // If student is already authenticated, redirect away from login/signup directly to dashboard
    if (this.currentUser && (hash === '#login' || hash === '#signup')) {
      window.location.hash = '#dashboard';
      return;
    }

    if (hash === '#login') {
      this.showView('auth', 'login');
      return;
    }
    if (hash === '#signup') {
      this.showView('auth', 'signup');
      return;
    }

    if (hash.startsWith('#quizzes') || hash.startsWith('#quiz')) {
      const parts = hash.split('/');
      const subjectId = parts[1] || null;
      this.showView('quiz', subjectId);
    } else if (hash.startsWith('#subjects') || hash.startsWith('#subject')) {
      const parts = hash.split('/');
      const subjectId = parts[1] || (this.subjects[0]?.id || 'eng_math');
      this.showView('subjects', subjectId);
    } else if (['#flashcards', '#mock-exam', '#games', '#mistakes', '#formulas', '#analytics', '#revision', '#settings'].includes(hash)) {
      const featureKey = hash.replace('#', '');
      this.showView('comingSoon', featureKey);
    } else {
      this.showView('dashboard');
    }
  },

  // ------------------------------------------------------------------------
  // Event Listeners & UI Binding
  // ------------------------------------------------------------------------
  bindEvents() {
    
    // Guest exploration mode
    const btnExploreGuest = document.getElementById('btnExploreGuest');
    if (btnExploreGuest) {
      btnExploreGuest.addEventListener('click', () => {
        this.isGuest = true;
        this.renderAuthUI();
        window.location.hash = '#dashboard';
        this.showToast('Exploring GATE ECE curriculum as guest. Welcome!', 'info');
      });
    }

    // Sidebar Close Button & Overlay Backdrop
    const closeSidebarBtn = document.getElementById('sidebarCloseBtn');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const appSidebar = document.getElementById('appSidebar');
    const mobToggle = document.getElementById('mobileToggleBtn');

    const dismissMobileNav = () => {
      if (appSidebar) appSidebar.classList.remove('mobile-open');
      if (sidebarOverlay) sidebarOverlay.classList.remove('active');
      if (mobToggle) mobToggle.setAttribute('aria-expanded', 'false');
    };

    if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', dismissMobileNav);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', dismissMobileNav);

    // Escape Key Handler for modal and mobile drawer
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        dismissMobileNav();
        const modal = document.getElementById('appModal');
        if (modal && modal.classList.contains('active')) {
          this.closeModal();
        }
      }
    });

    // Clickable Breadcrumb link
    const breadcrumbHome = document.getElementById('breadcrumbHome');
    if (breadcrumbHome) {
      breadcrumbHome.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#dashboard';
      });
    }

    // Topbar Health Status Pill click -> Diagnostics Modal
    const topbarHealth = document.getElementById('topbarHealthPill');
    if (topbarHealth) {
      topbarHealth.addEventListener('click', () => {
        this.openHealthDiagnosticsModal();
      });
    }

    // Quick Actions Launchpad
    const qaQuiz = document.getElementById('qaQuizDrill');
    if (qaQuiz) {
      qaQuiz.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#quizzes';
      });
    }

    const qaSubjects = document.getElementById('qaBrowseSyllabus');
    if (qaSubjects) {
      qaSubjects.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#subjects';
      });
    }

    const qaRules = document.getElementById('qaMarkingRules');
    if (qaRules) {
      qaRules.addEventListener('click', () => {
        this.openMarkingGuideModal();
      });
    }

    // Subject Search Input with Clear Button
    const searchInput = document.getElementById('subjectSearchInput');
    const clearSearchBtn = document.getElementById('btnClearSubjectSearch');
    if (searchInput && clearSearchBtn) {
      searchInput.addEventListener('input', (e) => {
        const val = e.target.value.trim().toLowerCase();
        clearSearchBtn.style.display = val ? 'flex' : 'none';
        this.filterSubjects(val);
      });
      clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearSearchBtn.style.display = 'none';
        this.filterSubjects('');
        searchInput.focus();
        this.showToast('Subject filter reset', 'info');
      });
    }

    // Live Password Confirmation Match Check
    const signupPw = document.getElementById('signupPassword');
    const signupConfirmPw = document.getElementById('signupConfirmPassword');
    const pwMatchNotice = document.getElementById('signupPasswordMatchNotice');

    if (signupPw && signupConfirmPw && pwMatchNotice) {
      const evaluatePwMatch = () => {
        const p1 = signupPw.value;
        const p2 = signupConfirmPw.value;
        if (!p2) {
          pwMatchNotice.style.display = 'none';
          return;
        }
        pwMatchNotice.style.display = 'block';
        if (p1 === p2) {
          pwMatchNotice.innerHTML = '<span class="password-match-good"><i class="fa-solid fa-circle-check"></i> Passwords match</span>';
        } else {
          pwMatchNotice.innerHTML = '<span class="password-match-warn"><i class="fa-solid fa-circle-exclamation"></i> Passwords do not match</span>';
        }
      };
      signupPw.addEventListener('input', evaluatePwMatch);
      signupConfirmPw.addEventListener('input', evaluatePwMatch);
    }

    // Keyboard Shortcuts for Quiz Runner (Keys 1-4, A-D, Arrows, Backspace)
    document.addEventListener('keydown', (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const runner = document.getElementById('quizRunnerSection');
      if (!runner || runner.style.display === 'none') return;
      if (this.currentView !== 'quiz') return;

      const key = e.key.toUpperCase();
      const optionMap = { '1': 'A', 'A': 'A', '2': 'B', 'B': 'B', '3': 'C', 'C': 'C', '4': 'D', 'D': 'D' };

      if (optionMap[key]) {
        e.preventDefault();
        this.selectOption(optionMap[key]);
        this.showToast(`Selected Option ${optionMap[key]}`, 'info', 1200);
      } else if (e.key === 'ArrowLeft') {
        const btnPrev = document.getElementById('btnQuizPrev');
        if (btnPrev && !btnPrev.disabled) {
          e.preventDefault();
          btnPrev.click();
        }
      } else if (e.key === 'ArrowRight') {
        const btnNext = document.getElementById('btnQuizNext');
        if (btnNext && !btnNext.disabled) {
          e.preventDefault();
          btnNext.click();
        }
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        this.clearCurrentOption();
        this.showToast('Selection cleared', 'warning', 1200);
      }
    });

    // Mobile navigation drawer toggle
    const toggleBtn = document.getElementById('mobileToggleBtn');
    const sidebar = document.getElementById('appSidebar');
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
      });

      sidebar.addEventListener('click', (e) => {
        if (e.target.closest('.nav-link')) {
          sidebar.classList.remove('mobile-open');
        }
      });
    }

    // View Navigation Links
    const navDashboard = document.getElementById('navDashboard');
    if (navDashboard) {
      navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#dashboard';
      });
    }

    const navSubjects = document.getElementById('navSubjects');
    if (navSubjects) {
      navSubjects.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#subjects';
      });
    }

    const navQuizzes = document.getElementById('navQuizzes');
    if (navQuizzes) {
      navQuizzes.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#quizzes';
      });
    }

    // Dashboard Quiz card button
    const btnLaunchQuiz = document.getElementById('btnLaunchQuizFromCard');
    if (btnLaunchQuiz) {
      btnLaunchQuiz.addEventListener('click', () => {
        window.location.hash = '#quizzes';
      });
    }

    // Quiz Setup Form Submit
    const quizSetupForm = document.getElementById('quizSetupForm');
    if (quizSetupForm) {
      quizSetupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const subjectSelect = document.getElementById('quizSubjectSelect');
        const difficultySelect = document.getElementById('quizDifficultySelect');
        const countSelect = document.getElementById('quizCountSelect');

        const subjectId = subjectSelect ? subjectSelect.value : '';
        const difficulty = difficultySelect ? difficultySelect.value : '';
        const count = countSelect ? parseInt(countSelect.value, 10) : 5;

        if (!subjectId) {
          this.showQuizSetupAlert('Please select a subject to start the drill.');
          return;
        }

        this.startQuiz(subjectId, difficulty, count);
      });
    }

    // Dynamic question availability triggers
    const quizSubSelect = document.getElementById('quizSubjectSelect');
    if (quizSubSelect) {
      quizSubSelect.addEventListener('change', () => this.updateQuizAvailability());
    }

    const quizDiffSelect = document.getElementById('quizDifficultySelect');
    if (quizDiffSelect) {
      quizDiffSelect.addEventListener('change', () => this.updateQuizAvailability());
    }

    const quizCntSelect = document.getElementById('quizCountSelect');
    if (quizCntSelect) {
      quizCntSelect.addEventListener('change', () => this.updateQuizAvailability());
    }

    const btnCancelQuiz = document.getElementById('btnCancelQuizToDashboard');
    if (btnCancelQuiz) {
      btnCancelQuiz.addEventListener('click', () => {
        window.location.hash = '#dashboard';
      });
    }

    // Quiz Runner Controls
    const btnQuizPrev = document.getElementById('btnQuizPrev');
    if (btnQuizPrev) {
      btnQuizPrev.addEventListener('click', () => {
        if (this.quiz.currentIndex > 0) {
          this.quiz.currentIndex--;
          this.renderCurrentQuestion();
        }
      });
    }

    const btnQuizNext = document.getElementById('btnQuizNext');
    if (btnQuizNext) {
      btnQuizNext.addEventListener('click', () => {
        if (this.quiz.currentIndex < this.quiz.questions.length - 1) {
          this.quiz.currentIndex++;
          this.renderCurrentQuestion();
        }
      });
    }

    const btnQuizClear = document.getElementById('btnQuizClear');
    if (btnQuizClear) {
      btnQuizClear.addEventListener('click', () => {
        this.clearCurrentOption();
      });
    }

    const btnQuizSubmit = document.getElementById('btnQuizSubmit');
    if (btnQuizSubmit) {
      btnQuizSubmit.addEventListener('click', () => {
        this.confirmAndSubmitQuiz();
      });
    }

    // Quiz Options Click Delegation
    const optionsContainer = document.getElementById('quizOptionsContainer');
    if (optionsContainer) {
      optionsContainer.addEventListener('click', (e) => {
        const optionBtn = e.target.closest('.quiz-option-btn');
        if (optionBtn) {
          const optionId = optionBtn.getAttribute('data-option-id');
          if (optionId) this.selectOption(optionId);
        }
      });
    }

    // Quiz Results Actions
    const btnRetakeQuiz = document.getElementById('btnRetakeQuiz');
    if (btnRetakeQuiz) {
      btnRetakeQuiz.addEventListener('click', () => {
        if (this.quiz.subjectId) {
          this.startQuiz(this.quiz.subjectId, this.quiz.difficulty, this.quiz.count);
        }
      });
    }

    const btnNewSubjectQuiz = document.getElementById('btnNewSubjectQuiz');
    if (btnNewSubjectQuiz) {
      btnNewSubjectQuiz.addEventListener('click', () => {
        this.showQuizSection('setup');
      });
    }

    const btnResultsBack = document.getElementById('btnResultsBackToDashboard');
    if (btnResultsBack) {
      btnResultsBack.addEventListener('click', () => {
        window.location.hash = '#dashboard';
      });
    }

    // Subject Explorer Navigation Buttons
    const btnSubjectsBack = document.getElementById('btnSubjectsBackToDashboard');
    if (btnSubjectsBack) {
      btnSubjectsBack.addEventListener('click', () => {
        window.location.hash = '#dashboard';
      });
    }

    const btnSubjectsQuiz = document.getElementById('btnSubjectsGoToQuiz');
    if (btnSubjectsQuiz) {
      btnSubjectsQuiz.addEventListener('click', () => {
        window.location.hash = '#quizzes';
      });
    }

    // Coming Soon Navigation Buttons
    const btnComingSoonQuiz = document.getElementById('btnComingSoonToQuiz');
    if (btnComingSoonQuiz) {
      btnComingSoonQuiz.addEventListener('click', () => {
        window.location.hash = '#quizzes';
      });
    }

    const btnComingSoonDashboard = document.getElementById('btnComingSoonToDashboard');
    if (btnComingSoonDashboard) {
      btnComingSoonDashboard.addEventListener('click', () => {
        window.location.hash = '#dashboard';
      });
    }

// Subject search handled by enhanced clearable input listener above

    // Feature Info Triggers (Opens intentional module modal or settings)
    document.querySelectorAll('.btn-feature-info').forEach(btn => {
      btn.addEventListener('click', () => {
        const featureName = btn.getAttribute('data-feature-name') || '';
        const nameToKey = {
          'Flashcard Studio': 'flashcards',
          'CBT Mock Exam Centre': 'mock-exam',
          'ECE Game Arena': 'games',
          'Mistake Notebook': 'mistakes',
          'Formula Library': 'formulas',
          'Progress Analytics': 'analytics',
          'Revision Scheduler': 'revision',
          'Aspirant Settings': 'settings'
        };
        const key = nameToKey[featureName] || 'flashcards';
        if (key === 'settings') {
          this.openSettingsModal();
        } else {
          this.openFeatureModal(key);
        }
      });
    });

    // Sidebar Coming Soon & Settings links
    document.querySelectorAll('.nav-soon').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const featureKey = link.getAttribute('data-feature');
        if (featureKey) {
          if (featureKey === 'settings') {
            this.openSettingsModal();
          } else {
            this.openFeatureModal(featureKey);
          }
        }
      });
    });

    // Modal Close Handlers
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    const modalOkBtn = document.getElementById('modalOkBtn');
    const modalOverlay = document.getElementById('appModal');

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', () => this.closeModal());
    if (modalOkBtn) modalOkBtn.addEventListener('click', () => this.closeModal());
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) this.closeModal();
      });
    }

    // Accessible Escape Key Listener for Modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeModal();
    });

    // ------------------------------------------------------------------------
    // Student Authentication & Account Events
    // ------------------------------------------------------------------------
    // Auth Mode Switcher Tabs
    const tabSignIn = document.getElementById('tabSignInBtn');
    const tabSignUp = document.getElementById('tabSignUpBtn');
    if (tabSignIn) {
      tabSignIn.addEventListener('click', () => {
        window.location.hash = '#login';
      });
    }
    if (tabSignUp) {
      tabSignUp.addEventListener('click', () => {
        window.location.hash = '#signup';
      });
    }

    const linkSwitchToSignup = document.getElementById('linkSwitchToSignup');
    if (linkSwitchToSignup) {
      linkSwitchToSignup.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#signup';
      });
    }

    const linkSwitchToLogin = document.getElementById('linkSwitchToLogin');
    if (linkSwitchToLogin) {
      linkSwitchToLogin.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.hash = '#login';
      });
    }

    // Password Visibility Toggles
    const setupPasswordToggle = (toggleBtnId, inputId) => {
      const btn = document.getElementById(toggleBtnId);
      const input = document.getElementById(inputId);
      if (btn && input) {
        btn.addEventListener('click', () => {
          const isPassword = input.type === 'password';
          input.type = isPassword ? 'text' : 'password';
          const icon = btn.querySelector('i');
          if (icon) {
            icon.className = isPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
          }
        });
      }
    };
    setupPasswordToggle('toggleLoginPw', 'loginPassword');
    setupPasswordToggle('toggleSignupPw', 'signupPassword');
    setupPasswordToggle('toggleSignupConfirmPw', 'signupConfirmPassword');

    // Auth Forms Submit
    const formSignIn = document.getElementById('formSignIn');
    if (formSignIn) {
      formSignIn.addEventListener('submit', (e) => this.handleLoginSubmit(e));
    }

    const formSignUp = document.getElementById('formSignUp');
    if (formSignUp) {
      formSignUp.addEventListener('submit', (e) => this.handleSignupSubmit(e));
    }

    // Topbar User Profile Dropdown Menu & Logout
    const userProfileBtn = document.getElementById('userProfileBtn');
    const userDropdownMenu = document.getElementById('userDropdownMenu');
    if (userProfileBtn && userDropdownMenu) {
      userProfileBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = userDropdownMenu.style.display === 'block';
        userDropdownMenu.style.display = isOpen ? 'none' : 'block';
        userProfileBtn.setAttribute('aria-expanded', !isOpen);
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('#topbarLoggedIn')) {
          userDropdownMenu.style.display = 'none';
          userProfileBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const dropdownLogoutBtn = document.getElementById('dropdownLogoutBtn');
    if (dropdownLogoutBtn) {
      dropdownLogoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleLogout();
      });
    }
  },

  // ------------------------------------------------------------------------
  // API Health-Check Monitor (Calls GET /api/health)
  // ------------------------------------------------------------------------
  async checkHealth() {
    const pill = document.getElementById('topbarHealthPill');
    const pillText = document.getElementById('topbarHealthText');
    const pulseDot = document.getElementById('systemPulseDot');
    const detailsText = document.getElementById('healthDetailsText');
    const apiUrlDisplay = document.getElementById('apiUrlDisplay');

    if (apiUrlDisplay) apiUrlDisplay.textContent = `${API_BASE_URL}/health`;

    // Loading State
    if (pill) {
      pill.className = 'health-pill';
      if (pillText) pillText.textContent = 'Checking...';
    }

    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        headers: { 'Accept': 'application/json' }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      this.healthStatus = data;

      const dbStatus = data.database?.status || 'unknown';
      const isDbConnected = dbStatus === 'connected';

      if (isDbConnected) {
        // Fully Operational (Server + Database)
        if (pill) pill.className = 'health-pill online';
        if (pillText) pillText.textContent = 'System Operational';
        if (pulseDot) pulseDot.style.color = 'var(--success)';
        if (detailsText) {
          detailsText.innerHTML = `
            <strong style="color: var(--success);"><i class="fa-solid fa-circle-check"></i> Connected:</strong> Express API (Uptime: ${data.uptimeSeconds}s) &bull; PostgreSQL: <code>${data.database.name || 'gate_ece_db'}</code> (${data.database.latencyMs}ms latency)
          `;
        }
      } else {
        // Degraded (Server up, Database not connected yet)
        if (pill) pill.className = 'health-pill degraded';
        if (pillText) pillText.textContent = 'DB Offline';
        if (pulseDot) pulseDot.style.color = 'var(--warning)';
        if (detailsText) {
          detailsText.innerHTML = `
            <strong style="color: var(--warning);"><i class="fa-solid fa-triangle-exclamation"></i> Server Online (Port 5000)</strong> &bull; Database pending connection: <em>${data.database?.error || 'Local PostgreSQL service offline'}</em>.
          `;
        }
      }
    } catch (err) {
      // Backend completely offline / network error
      this.healthStatus = { status: 'offline', error: err.message };

      if (pill) pill.className = 'health-pill offline';
      if (pillText) pillText.textContent = 'API Offline';
      if (pulseDot) pulseDot.style.color = 'var(--danger)';
      if (detailsText) {
        detailsText.innerHTML = `
          <strong style="color: var(--danger);"><i class="fa-solid fa-circle-xmark"></i> Backend Server Offline:</strong> Unable to reach <code>${API_BASE_URL}/health</code>. Start the backend in terminal with: <code style="color: #fff; background: rgba(0,0,0,0.4); padding: 2px 6px; border-radius: 4px;">npm start</code>.
        `;
      }
    }
  },

  // ------------------------------------------------------------------------
  // Subjects Loader (Fetches /api/subjects or falls back gracefully)
  // ------------------------------------------------------------------------
  async loadSubjects() {
    const container = document.getElementById('subjectsGridContainer');
    if (!container) return;

    // Show Loading State
    container.innerHTML = `
      <div class="loading-box" style="grid-column: 1 / -1;">
        <div class="spinner" aria-hidden="true"></div>
        <span>Loading official GATE ECE subjects from API...</span>
      </div>
    `;

    // Reference dataset with rich topic hierarchies from data/syllabus.js if loaded
    const authoritativeDataset = (typeof GATE_SUBJECTS !== 'undefined' && Array.isArray(GATE_SUBJECTS) && GATE_SUBJECTS.length > 0)
      ? GATE_SUBJECTS
      : FALLBACK_SUBJECTS;
    const authoritativeMap = new Map(authoritativeDataset.map(s => [s.id, s]));

    try {
      // Attempt to fetch from real API
      const response = await fetch(`${API_BASE_URL}/subjects`, {
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        const rawList = Array.isArray(data) ? data : (data.data || data.subjects);
        if (Array.isArray(rawList) && rawList.length > 0) {
          const enrichedList = rawList.map(s => {
            const auth = authoritativeMap.get(s.id) || {};
            return {
              ...s,
              icon: s.icon || auth.icon || 'fa-book',
              color: s.color || auth.color || '#38bdf8',
              weightage: s.weightage || auth.weightage || '8-10 Marks',
              avg_questions: s.avg_questions || auth.avgQuestions || auth.avg_questions || 5,
              description: s.description || auth.description || '',
              topics: (auth.topics && auth.topics.length > 0) ? auth.topics : (s.topics || [])
            };
          });

          this.subjects = enrichedList;
          this.filteredSubjects = [...enrichedList];
          this.renderSubjects();
          this.populateQuizSubjects();

          // If current hash route is subjects, re-render explorer
          if (window.location.hash.startsWith('#subjects')) {
            const parts = window.location.hash.split('/');
            this.renderSubjectExplorer(parts[1] || enrichedList[0].id);
          }
          console.log(`[GATE ECE] Loaded ${enrichedList.length} subjects from API endpoint (${data.source || 'api'})`);
          return;
        }
      }

      // If endpoint returns non-OK or empty, fall back to authoritative dataset
      console.warn('[GATE ECE] Backend /api/subjects returned empty or error. Using authoritative syllabus subjects.');
      this.subjects = [...authoritativeDataset];
      this.filteredSubjects = [...authoritativeDataset];
      this.renderSubjects();
      this.populateQuizSubjects();
      if (window.location.hash.startsWith('#subjects')) {
        const parts = window.location.hash.split('/');
        this.renderSubjectExplorer(parts[1] || authoritativeDataset[0].id);
      }
    } catch (err) {
      // Network failure: fall back to authoritative subjects so the dashboard remains functional
      console.warn(`[GATE ECE] Network failure fetching subjects: ${err.message}. Using authoritative syllabus subjects.`);
      this.subjects = [...authoritativeDataset];
      this.filteredSubjects = [...authoritativeDataset];
      this.renderSubjects();
      this.populateQuizSubjects();
      if (window.location.hash.startsWith('#subjects')) {
        const parts = window.location.hash.split('/');
        this.renderSubjectExplorer(parts[1] || authoritativeDataset[0].id);
      }
    }
  },

  // ------------------------------------------------------------------------
  // Render Subjects Grid (Dashboard View)
  // ------------------------------------------------------------------------
  renderSubjects() {
    const container = document.getElementById('subjectsGridContainer');
    if (!container) return;

    if (this.filteredSubjects.length === 0) {
      container.innerHTML = `
        <div class="empty-state-card">
          <div class="empty-state-icon">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          </div>
          <h3 class="empty-state-title">No matching GATE ECE subjects found</h3>
          <p class="empty-state-desc">
            We couldn't find any official syllabus area matching your filter keyword. Try searching by full name (e.g. "Signals", "Math") or subject code (e.g. "EC01").
          </p>
          <button type="button" class="btn btn-primary btn-sm" id="btnEmptyClearFilter">
            <i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Clear Search Filter
          </button>
        </div>
      `;
      const btnClear = container.querySelector('#btnEmptyClearFilter');
      if (btnClear) {
        btnClear.addEventListener('click', () => {
          const input = document.getElementById('subjectSearchInput');
          if (input) input.value = '';
          const clearBtn = document.getElementById('btnClearSubjectSearch');
          if (clearBtn) clearBtn.style.display = 'none';
          this.filterSubjects('');
          if (input) input.focus();
        });
      }
      return;
    }

    let html = '';
    this.filteredSubjects.forEach(sub => {
      const color = sub.color || '#38bdf8';
      const icon = sub.icon || 'fa-book';
      const code = sub.code || 'ECE';
      const weightage = sub.weightage || '8-10 Marks';

      html += `
        <article class="subject-card" data-subject-id="${sub.id}" style="border-left: 4px solid ${color};" tabindex="0" role="button" aria-label="View syllabus details for ${sub.name}">
          <div>
            <div class="subject-card-header">
              <span class="subject-badge-pill" style="color: ${color}; border: 1px solid ${color}44;">
                <i class="fa-solid ${icon}" aria-hidden="true"></i> ${code}
              </span>
              <span class="subject-weightage">${weightage}</span>
            </div>

            <div style="margin-top: 0.65rem;">
              <h3 class="subject-name">${sub.name}</h3>
              <p class="subject-desc">${sub.description}</p>
            </div>
          </div>

          <div class="subject-card-footer">
            <span>Explore Syllabus & Topics</span>
            <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
          </div>
        </article>
      `;
    });

    container.innerHTML = html;

    // Attach click and Enter-key listener to subject cards to open dedicated Subject Page
    container.querySelectorAll('.subject-card').forEach(card => {
      const sId = card.getAttribute('data-subject-id');

      const triggerOpen = () => {
        if (sId) {
          window.location.hash = `#subjects/${sId}`;
        }
      };

      card.addEventListener('click', triggerOpen);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerOpen();
        }
      });
    });
  },

  // Filter subjects by keyword
  filterSubjects(query) {
    if (!query) {
      this.filteredSubjects = [...this.subjects];
    } else {
      this.filteredSubjects = this.subjects.filter(s => {
        const text = `${s.name} ${s.code} ${s.description}`.toLowerCase();
        return text.includes(query);
      });
    }
    this.renderSubjects();
  },

  // ------------------------------------------------------------------------
  // Modals (Subject Details & Planned Features)
  // ------------------------------------------------------------------------
  openSubjectModal(subject) {
    const modal = document.getElementById('appModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    if (!modal || !title || !body) return;

    title.innerHTML = `
      <span style="color: ${subject.color || 'var(--accent-cyan)'};">
        <i class="fa-solid ${subject.icon || 'fa-book'}" aria-hidden="true"></i> ${subject.name} (${subject.code})
      </span>
    `;

    const topicsList = subject.topics && subject.topics.length > 0
      ? subject.topics.map(t => `<li style="padding: 0.35rem 0; border-bottom: 1px solid var(--border-subtle);">${typeof t === 'string' ? t : (t.name || t)}</li>`).join('')
      : '<li style="padding: 0.35rem 0;">Core subject syllabus areas defined per official GATE ECE guidelines.</li>';

    body.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 0.85rem;">
          <div style="display: flex; justify-content: space-between; font-size: 0.82rem; margin-bottom: 0.35rem;">
            <strong style="color: #fff;">Expected Weightage:</strong>
            <span style="color: var(--accent-cyan); font-weight: 700;">${subject.weightage}</span>
          </div>
          <p style="font-size: 0.85rem; color: var(--text-secondary); margin: 0;">${subject.description}</p>
        </div>

        <div>
          <h3 style="font-size: 0.95rem; color: #fff; margin-bottom: 0.5rem;">Syllabus Focus Areas</h3>
          <ul style="list-style: none; padding: 0; font-size: 0.85rem; color: var(--text-primary);">
            ${topicsList}
          </ul>
        </div>

        <div style="display: flex; gap: 0.75rem; align-items: center; justify-content: space-between; flex-wrap: wrap; padding: 0.85rem; background: var(--accent-cyan-subtle); border: 1px solid var(--border-medium); border-radius: var(--radius-sm);">
          <span style="font-size: 0.82rem; color: var(--accent-cyan);">
            <i class="fa-solid fa-bolt" aria-hidden="true"></i> Practice drills are live for this subject!
          </span>
          <button class="btn btn-primary btn-sm" id="btnModalStartSubjectQuiz" data-subject-id="${subject.id}">
            <i class="fa-solid fa-play" aria-hidden="true"></i> Practice ${subject.code} Quiz
          </button>
        </div>
      </div>
    `;

    modal.classList.add('active');

    // Attach handler to modal quiz button
    const btnModalQuiz = modal.querySelector('#btnModalStartSubjectQuiz');
    if (btnModalQuiz) {
      btnModalQuiz.addEventListener('click', () => {
        const sId = btnModalQuiz.getAttribute('data-subject-id');
        this.closeModal();
        if (sId) {
          window.location.hash = `#quizzes/${sId}`;
        } else {
          window.location.hash = '#quizzes';
        }
      });
    }
  },

  // ------------------------------------------------------------------------
  // View Router (Dashboard, Subjects Explorer, Quiz Zone, Coming Soon, Auth)
  // ------------------------------------------------------------------------
  showView(viewName, param = null) {
    this.currentView = viewName;
    const views = {
      dashboard: document.getElementById('viewDashboard'),
      subjects: document.getElementById('viewSubjects'),
      quiz: document.getElementById('viewQuiz'),
      comingSoon: document.getElementById('viewComingSoon'),
      auth: document.getElementById('viewAuth')
    };

    // Hide all view panels
    Object.values(views).forEach(v => {
      if (v) v.style.display = 'none';
    });

    const topbarTitle = document.getElementById('topbarTitle');
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    navLinks.forEach(link => link.classList.remove('active'));

    if (viewName === 'auth') {
      if (views.auth) views.auth.style.display = 'block';
      const isSignup = param === 'signup';
      if (topbarTitle) topbarTitle.textContent = isSignup ? 'Create Student Account' : 'Student Sign In';
      this.switchAuthTab(isSignup ? 'signup' : 'login');
    } else if (viewName === 'subjects') {
      if (views.subjects) views.subjects.style.display = 'block';
      if (topbarTitle) topbarTitle.textContent = 'Subject & Syllabus Explorer';
      const navSubjects = document.getElementById('navSubjects');
      if (navSubjects) navSubjects.classList.add('active');
      const subjectId = param || (this.subjects[0]?.id || 'eng_math');
      this.renderSubjectExplorer(subjectId);
    } else if (viewName === 'quiz') {
      if (views.quiz) views.quiz.style.display = 'block';
      if (topbarTitle) topbarTitle.textContent = 'Subject-Wise Quiz Zone';
      const navQuizzes = document.getElementById('navQuizzes');
      if (navQuizzes) navQuizzes.classList.add('active');
      this.showQuizSection('setup');
      if (param) {
        const select = document.getElementById('quizSubjectSelect');
        if (select) select.value = param;
      }
      this.updateQuizAvailability();
    } else if (viewName === 'comingSoon') {
      if (views.comingSoon) views.comingSoon.style.display = 'block';
      const featureKey = param || 'flashcards';
      const featureData = this.getFeatureDetails(featureKey);
      if (topbarTitle) topbarTitle.textContent = featureData.name || 'Upcoming Feature';
      const activeLink = document.querySelector(`.sidebar-nav [data-feature="${featureKey}"]`);
      if (activeLink) activeLink.classList.add('active');
      this.renderComingSoon(featureKey);
    } else {
      // Default: dashboard
      if (views.dashboard) views.dashboard.style.display = 'block';
      if (topbarTitle) topbarTitle.textContent = 'Student Dashboard';
      const navDashboard = document.getElementById('navDashboard');
      if (navDashboard) navDashboard.classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  // ------------------------------------------------------------------------
  // Student Authentication & Session Management
  // ------------------------------------------------------------------------
  async checkAuthSession() {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        const data = await response.json();
        this.currentUser = data.user || null;
      } else {
        this.currentUser = null;
      }
    } catch (err) {
      this.currentUser = null;
    }
    this.renderAuthUI();
  },

  renderAuthUI() {
    const loggedOutSection = document.getElementById('topbarLoggedOut');
    const loggedInSection = document.getElementById('topbarLoggedIn');
    const topbarStudentName = document.getElementById('topbarStudentName');
    const dropdownStudentName = document.getElementById('dropdownStudentName');
    const dropdownStudentEmail = document.getElementById('dropdownStudentEmail');
    const welcomeHeading = document.getElementById('welcomeHeading');

    if (this.currentUser) {
      if (loggedOutSection) loggedOutSection.style.display = 'none';
      if (loggedInSection) loggedInSection.style.display = 'block';
      if (topbarStudentName) topbarStudentName.textContent = this.currentUser.name;
      if (dropdownStudentName) dropdownStudentName.textContent = this.currentUser.name;
      if (dropdownStudentEmail) dropdownStudentEmail.textContent = this.currentUser.email;
      if (welcomeHeading) {
        welcomeHeading.textContent = `Welcome, ${this.currentUser.name}!`;
      }
    } else {
      if (loggedOutSection) loggedOutSection.style.display = 'flex';
      if (loggedInSection) loggedInSection.style.display = 'none';
      if (welcomeHeading) {
        welcomeHeading.textContent = 'Welcome to GATE ECE Learning Hub';
      }
    }
  },

  switchAuthTab(tab) {
    const tabSignIn = document.getElementById('tabSignInBtn');
    const tabSignUp = document.getElementById('tabSignUpBtn');
    const formSignIn = document.getElementById('formSignIn');
    const formSignUp = document.getElementById('formSignUp');
    const alertBox = document.getElementById('authAlertBox');
    if (alertBox) alertBox.style.display = 'none';

    if (tab === 'signup') {
      if (tabSignUp) {
        tabSignUp.classList.add('active');
        tabSignUp.setAttribute('aria-selected', 'true');
      }
      if (tabSignIn) {
        tabSignIn.classList.remove('active');
        tabSignIn.setAttribute('aria-selected', 'false');
      }
      if (formSignUp) formSignUp.style.display = 'flex';
      if (formSignIn) formSignIn.style.display = 'none';
    } else {
      if (tabSignIn) {
        tabSignIn.classList.add('active');
        tabSignIn.setAttribute('aria-selected', 'true');
      }
      if (tabSignUp) {
        tabSignUp.classList.remove('active');
        tabSignUp.setAttribute('aria-selected', 'false');
      }
      if (formSignIn) formSignIn.style.display = 'flex';
      if (formSignUp) formSignUp.style.display = 'none';
    }
  },

  showAuthAlert(message, type = 'error') {
    const box = document.getElementById('authAlertBox');
    const text = document.getElementById('authAlertText');
    const icon = document.getElementById('authAlertIcon');
    if (!box || !text) return;

    box.className = `auth-alert ${type}`;
    text.textContent = message;
    if (icon) {
      icon.className = type === 'error'
        ? 'fa-solid fa-circle-exclamation auth-alert-icon'
        : 'fa-solid fa-circle-check auth-alert-icon';
    }
    box.style.display = 'flex';
  },

  async handleLoginSubmit(e) {
    e.preventDefault();
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const btnSubmit = document.getElementById('btnSubmitLogin');
    const spinner = document.getElementById('loginSpinner');

    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';

    if (!email || !password) {
      this.showAuthAlert('Please enter both your email address and password.', 'error');
      return;
    }

    if (btnSubmit) btnSubmit.disabled = true;
    if (spinner) spinner.style.display = 'inline-block';

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password.');
      }

      this.currentUser = data.user;
      this.renderAuthUI();
      this.showAuthAlert('Signed in successfully! Loading your dashboard...', 'success');

      if (emailInput) emailInput.value = '';
      if (passwordInput) passwordInput.value = '';

      setTimeout(() => {
        window.location.hash = '#dashboard';
      }, 350);
    } catch (err) {
      this.showAuthAlert(err.message, 'error');
    } finally {
      if (btnSubmit) btnSubmit.disabled = false;
      if (spinner) spinner.style.display = 'none';
    }
  },

  async handleSignupSubmit(e) {
    e.preventDefault();
    const nameInput = document.getElementById('signupName');
    const emailInput = document.getElementById('signupEmail');
    const passwordInput = document.getElementById('signupPassword');
    const confirmInput = document.getElementById('signupConfirmPassword');
    const btnSubmit = document.getElementById('btnSubmitSignup');
    const spinner = document.getElementById('signupSpinner');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';
    const confirmPassword = confirmInput ? confirmInput.value : '';

    if (!name || name.length < 2) {
      this.showAuthAlert('Please enter your full name (at least 2 characters).', 'error');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      this.showAuthAlert('Please enter a valid email address (e.g., student@example.com).', 'error');
      return;
    }

    if (!password || password.length < 6) {
      this.showAuthAlert('Password must be at least 6 characters long.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      this.showAuthAlert('Passwords do not match. Please verify your password confirmation.', 'error');
      return;
    }

    if (btnSubmit) btnSubmit.disabled = true;
    if (spinner) spinner.style.display = 'inline-block';

    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, password, confirmPassword })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create student account.');
      }

      this.currentUser = data.user;
      this.renderAuthUI();
      this.showAuthAlert('Account created successfully! Welcome to GATE ECE Learning Hub.', 'success');

      if (nameInput) nameInput.value = '';
      if (emailInput) emailInput.value = '';
      if (passwordInput) passwordInput.value = '';
      if (confirmInput) confirmInput.value = '';

      setTimeout(() => {
        window.location.hash = '#dashboard';
      }, 400);
    } catch (err) {
      this.showAuthAlert(err.message, 'error');
    } finally {
      if (btnSubmit) btnSubmit.disabled = false;
      if (spinner) spinner.style.display = 'none';
    }
  },

  async handleLogout() {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      console.warn('Logout network error:', err);
    }

    this.currentUser = null;
    this.renderAuthUI();

    const dropdown = document.getElementById('userDropdownMenu');
    if (dropdown) dropdown.style.display = 'none';

    window.location.hash = '#login';
  },

  // ------------------------------------------------------------------------
  // Subject & Syllabus Explorer Renderer
  // ------------------------------------------------------------------------
  renderSubjectExplorer(selectedId) {
    const tabsContainer = document.getElementById('subjectTabsContainer');
    const detailContainer = document.getElementById('subjectDetailContainer');
    if (!tabsContainer || !detailContainer) return;

    if (!this.subjects || this.subjects.length === 0) {
      detailContainer.innerHTML = `
        <div class="loading-box">
          <div class="spinner" aria-hidden="true"></div>
          <span>Loading subject syllabus...</span>
        </div>
      `;
      return;
    }

    const currentSub = this.subjects.find(s => s.id === selectedId) || this.subjects[0];

    // Render horizontal tabs for all 10 subjects
    tabsContainer.innerHTML = this.subjects.map(s => {
      const isActive = s.id === currentSub.id;
      return `
        <button class="subject-tab-btn ${isActive ? 'active' : ''}" data-subject-id="${s.id}">
          <i class="fa-solid ${s.icon || 'fa-book'}" style="color: ${s.color || 'var(--accent-cyan)'};" aria-hidden="true"></i>
          <span>${s.code}</span>
        </button>
      `;
    }).join('');

    // Attach click listeners to tabs
    tabsContainer.querySelectorAll('.subject-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const sId = btn.getAttribute('data-subject-id');
        window.location.hash = `#subjects/${sId}`;
      });
    });

    // Render Subject Hero & Topics
    const color = currentSub.color || '#38bdf8';
    const topics = currentSub.topics || [];

    const topicsHtml = topics.length > 0
      ? topics.map(topic => {
          const topicName = typeof topic === 'string' ? topic : (topic.name || 'Core Topic');
          const subtopics = Array.isArray(topic.subtopics) ? topic.subtopics : [];
          const subtopicsHtml = subtopics.length > 0
            ? subtopics.map(sub => `<span class="subtopic-pill">${sub}</span>`).join('')
            : '<span class="subtopic-pill" style="font-style: italic;">Standard GATE curriculum depth</span>';

          return `
            <div class="syllabus-topic-card" style="border-left: 3px solid ${color};">
              <div>
                <div class="syllabus-topic-header">
                  <span class="syllabus-topic-bullet" style="background: ${color};"></span>
                  <h4 class="syllabus-topic-name">${topicName}</h4>
                </div>
                <div class="subtopics-list">
                  ${subtopicsHtml}
                </div>
              </div>
            </div>
          `;
        }).join('')
      : '<p style="color: var(--text-muted); padding: 1rem;">Official GATE ECE curriculum depth applied.</p>';

    detailContainer.innerHTML = `
      <div class="subject-detail-hero" style="border-left: 5px solid ${color};">
        <div class="subject-hero-header">
          <div class="subject-hero-title-group">
            <div class="subject-hero-icon" style="color: ${color};">
              <i class="fa-solid ${currentSub.icon || 'fa-book'}" aria-hidden="true"></i>
            </div>
            <div>
              <span class="subject-badge-pill" style="color: ${color}; border: 1px solid ${color}44;">
                ${currentSub.code}
              </span>
              <h2 class="subject-hero-title">${currentSub.name}</h2>
            </div>
          </div>
          <div>
            <button class="btn btn-primary" id="btnSubjectStartQuiz" data-subject-id="${currentSub.id}">
              <i class="fa-solid fa-play" aria-hidden="true"></i> Start Practice Quiz
            </button>
          </div>
        </div>

        <p style="color: var(--text-secondary); margin-top: 1rem; font-size: 0.95rem; line-height: 1.6; max-width: 800px;">
          ${currentSub.description || ''}
        </p>

        <div class="subject-meta-chips">
          <span class="subject-meta-chip">
            <i class="fa-solid fa-award" style="color: var(--accent-cyan);" aria-hidden="true"></i>
            Expected Weightage: <strong>${currentSub.weightage || '8-10 Marks'}</strong>
          </span>
          <span class="subject-meta-chip">
            <i class="fa-solid fa-calculator" style="color: var(--accent-blue-light);" aria-hidden="true"></i>
            Avg Questions in GATE: <strong>${currentSub.avg_questions || currentSub.avgQuestions || 5} questions</strong>
          </span>
          <span class="subject-meta-chip">
            <i class="fa-solid fa-circle-check" style="color: var(--success);" aria-hidden="true"></i>
            Marking Scheme: <strong>+Marks / -1/3 Negative per MCQ</strong>
          </span>
        </div>
      </div>

      <div class="syllabus-topics-container">
        <h3 class="section-title">
          <i class="fa-solid fa-layer-group" style="color: ${color};" aria-hidden="true"></i>
          Key Syllabus Topics & Subtopic Breakdown
        </h3>
        <p class="section-sub">
          Official syllabus focus areas per GATE Electronics and Communication Engineering standard.
        </p>
        <div class="syllabus-grid">
          ${topicsHtml}
        </div>
      </div>
    `;

    // Attach listener to Start Practice Quiz button
    const btnStart = detailContainer.querySelector('#btnSubjectStartQuiz');
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        window.location.hash = `#quizzes/${currentSub.id}`;
      });
    }
  },

  // ------------------------------------------------------------------------
  // Coming Soon Registry & Renderer
  // ------------------------------------------------------------------------
  getFeatureDetails(featureKey) {
    const registry = {
      'flashcards': {
        name: 'Flashcard Studio',
        icon: 'fa-layer-group',
        desc: 'Active recall concept deck designed with spaced-repetition intervals and 3D card flips to solidify formulas and theorem retention.',
        features: [
          'Pre-built high-yield equation decks for all 10 GATE ECE subjects',
          'Spaced repetition algorithms (Know vs Revise review queues)',
          'Formula condition constraints, boundary limits, and parameter units',
          'Offline deck review and topic-wise mastery tracking'
        ]
      },
      'mock-exam': {
        name: 'CBT Mock Exam Centre',
        icon: 'fa-clock-rotate-left',
        desc: 'Full-length 3-hour GATE test simulation replicating the official Computer-Based Test environment.',
        features: [
          'Full 65-question paper structure (15 marks General Aptitude + 85 marks Technical)',
          'Official GATE virtual scientific calculator interface',
          'Question Palette (Answered, Not Answered, Marked for Review, Visited)',
          'Comprehensive score card with percentile and sectional speed metrics'
        ]
      },
      'games': {
        name: 'ECE Game Arena',
        icon: 'fa-gamepad',
        desc: 'Fast-paced interactive challenges designed to build lightning-fast circuit intuition and formula recall.',
        features: [
          'Formula Speedrun: Beat the clock matching equations to physical concepts',
          'Truth Table Sprint: Wire up virtual logic gates to match target outputs',
          'Component Pinout Challenge: Identify IC configurations and op-amp terminals',
          'Bode Plot & Nyquist Intuition Puzzles: Predict stability from pole-zero maps'
        ]
      },
      'mistakes': {
        name: 'Mistake Notebook',
        icon: 'fa-book-bookmark',
        desc: 'Intelligent revision queue that automatically records questions answered incorrectly during practice drills.',
        features: [
          'Zero-effort logging: every wrong practice response is saved automatically',
          'Error categorization: Calculation Error vs Conceptual Trap vs Formula Miss',
          'Personal notes input and bookmarking for high-priority review',
          'Retry loop: practice mistakes until you score 100% on re-attempt'
        ]
      },
      'formulas': {
        name: 'Formula Library',
        icon: 'fa-square-root-variable',
        desc: 'Searchable directory of verified engineering equations, variable definitions, and valid operating conditions.',
        features: [
          'Keyword search across all 10 GATE subjects',
          'Clear variable symbols, definitions, and standard SI units',
          'Boundary assumptions (e.g. low-frequency approximation, small-signal validity)',
          'One-click download of subject-wise formula cheat sheets'
        ]
      },
      'analytics': {
        name: 'Progress Analytics',
        icon: 'fa-chart-line',
        desc: 'Insightful learning analytics calculating topic accuracy, speed, and continuous preparation streaks.',
        features: [
          'Subject-by-subject accuracy breakdown',
          'Average solving speed per 1-mark and 2-mark question',
          'Weakness radar highlighting topics requiring immediate revision',
          'Consecutive study streak counter to keep you consistent'
        ]
      },
      'revision': {
        name: 'Revision Scheduler',
        icon: 'fa-calendar-check',
        desc: 'Scientifically paced revision calendar applying the Ebbinghaus forgetting curve to schedule review sessions.',
        features: [
          'Daily "Due for Revision" queue automatically populated',
          'Review intervals at Day 1, Day 3, Day 7, Day 14, and Day 30',
          'Integrated review of due flashcards and mistake questions',
          'Revision calendar view with upcoming retention milestones'
        ]
      },
      'settings': {
        name: 'Aspirant Settings',
        icon: 'fa-gear',
        desc: 'Personalize your GATE preparation dashboard, target score goals, and exam countdowns.',
        features: [
          'Target GATE year selection (GATE 2026 / 2027)',
          'Daily practice goal: configure target questions per day',
          'Timer preferences and negative marking warning toggles',
          'Local study session data export and backup'
        ]
      }
    };

    return registry[featureKey] || {
      name: 'Upcoming Module',
      icon: 'fa-cubes-stacked',
      desc: 'This module is planned in our progressive roadmap and will unlock as respective API endpoints are connected.',
      features: [
        'Integrated with the 10 GATE ECE subjects',
        'Direct connection to PostgreSQL data models',
        'Mobile responsive practice workflows',
        'Personal progress tracking without third-party tracking'
      ]
    };
  },

  renderComingSoon(featureKey) {
    const data = this.getFeatureDetails(featureKey);
    const titleEl = document.getElementById('comingSoonTitle');
    const descEl = document.getElementById('comingSoonDesc');
    const iconEl = document.getElementById('comingSoonIcon');
    const listEl = document.getElementById('comingSoonFeaturesList');

    if (titleEl) titleEl.textContent = data.name;
    if (descEl) descEl.textContent = data.desc;
    if (iconEl) iconEl.className = `fa-solid ${data.icon}`;
    if (listEl) {
      listEl.innerHTML = data.features.map(f => `
        <li>
          <i class="fa-solid fa-check" aria-hidden="true"></i>
          <span>${f}</span>
        </li>
      `).join('');
    }
  },

  showQuizSection(sectionName) {
    const setupSec = document.getElementById('quizSetupSection');
    const runnerSec = document.getElementById('quizRunnerSection');
    const resultsSec = document.getElementById('quizResultsSection');

    if (setupSec) setupSec.style.display = sectionName === 'setup' ? 'block' : 'none';
    if (runnerSec) runnerSec.style.display = sectionName === 'runner' ? 'block' : 'none';
    if (resultsSec) resultsSec.style.display = sectionName === 'results' ? 'block' : 'none';

    // Clear setup alert
    const alertBox = document.getElementById('quizSetupAlert');
    if (alertBox) alertBox.style.display = 'none';
  },

  showQuizSetupAlert(message) {
    const alertBox = document.getElementById('quizSetupAlert');
    if (alertBox) {
      alertBox.textContent = message;
      alertBox.style.display = 'flex';
    }
  },

  populateQuizSubjects() {
    const select = document.getElementById('quizSubjectSelect');
    if (!select) return;

    const currentVal = select.value;
    select.innerHTML = '<option value="" disabled selected>-- Choose a Subject --</option>';

    const list = this.subjects.length > 0 ? this.subjects : FALLBACK_SUBJECTS;
    list.forEach(sub => {
      const opt = document.createElement('option');
      opt.value = sub.id;
      opt.textContent = `${sub.name} (${sub.code}) - ${sub.weightage}`;
      select.appendChild(opt);
    });

    if (currentVal) select.value = currentVal;
    this.updateQuizAvailability();
  },

  async updateQuizAvailability() {
    const subjectSelect = document.getElementById('quizSubjectSelect');
    const difficultySelect = document.getElementById('quizDifficultySelect');
    const countSelect = document.getElementById('quizCountSelect');
    const box = document.getElementById('quizAvailabilityBox');
    const btnStart = document.getElementById('btnStartQuiz');
    const alertBox = document.getElementById('quizSetupAlert');

    if (alertBox) alertBox.style.display = 'none';
    if (!subjectSelect || !box) return;

    const subjectId = subjectSelect.value;
    const difficulty = difficultySelect ? difficultySelect.value : '';
    const requestedCount = countSelect ? parseInt(countSelect.value, 10) : 5;

    if (!subjectId) {
      box.style.display = 'none';
      if (btnStart) btnStart.disabled = false;
      return;
    }

    const subjectObj = this.subjects.find(s => s.id === subjectId) || {};
    const subjectName = subjectObj.name || subjectId;

    box.style.display = 'block';
    box.innerHTML = `
      <div style="font-size: 0.85rem; color: var(--text-muted); display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0;">
        <div class="spinner" style="width: 14px; height: 14px; border-width: 2px;" aria-hidden="true"></div>
        <span>Checking available questions for ${subjectName}...</span>
      </div>
    `;

    try {
      const url = `${API_BASE_URL}/questions?subject=${encodeURIComponent(subjectId)}${difficulty ? `&difficulty=${encodeURIComponent(difficulty)}` : ''}&limit=50`;
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!res.ok) throw new Error('Failed to query questions');
      const data = await res.json();
      const count = Array.isArray(data.data) ? data.data.length : (data.count || 0);

      if (count > 0) {
        if (btnStart) btnStart.disabled = false;
        const countLabel = count === 1 ? '1 Question Available' : `${count} Questions Available`;

        // Synchronize drill size options with actual available count so requested drill size is accurate
        const currentCountVal = parseInt(countSelect.value, 10) || 5;
        let drillOptions = [];
        if (count === 1) {
          drillOptions.push({ value: 1, text: '1 Question (All Available for this Filter)' });
        } else if (count === 2) {
          drillOptions.push({ value: 1, text: '1 Question (Single Practice)' });
          drillOptions.push({ value: 2, text: '2 Questions (All Available for this Filter)' });
        } else {
          drillOptions.push({ value: 1, text: '1 Question (Single Practice)' });
          drillOptions.push({ value: 3, text: '3 Questions (Quick Drill)' });
          if (count >= 5) drillOptions.push({ value: 5, text: '5 Questions (Standard Practice)' });
          if (count >= 10) drillOptions.push({ value: 10, text: '10 Questions (Deep Dive)' });
        }

        // Determine best selected count
        let selectedCount = count;
        if (drillOptions.some(o => o.value === currentCountVal)) {
          selectedCount = currentCountVal;
        } else if (currentCountVal > count) {
          selectedCount = count; // Cap to available
        } else {
          selectedCount = drillOptions[0].value;
        }

        countSelect.innerHTML = drillOptions.map(opt => 
          `<option value="${opt.value}" ${opt.value === selectedCount ? 'selected' : ''}>${opt.text}</option>`
        ).join('');

        const isLimitedByDifficulty = (difficulty !== '') && (count < 3);

        box.innerHTML = `
          <div class="quiz-availability-panel">
            <div class="quiz-availability-header">
              <span class="quiz-available-count-pill available">
                <i class="fa-solid fa-circle-check" aria-hidden="true"></i> ${countLabel}
              </span>
              <span style="font-size: 0.8rem; color: var(--text-muted);">
                ${subjectName} &bull; ${difficulty || 'All Difficulties'}
              </span>
            </div>
            ${isLimitedByDifficulty ? `
              <div class="quiz-availability-detail" style="color: var(--text-secondary); margin-top: 0.5rem; font-size: 0.84rem; line-height: 1.5;">
                <p style="margin-bottom: 0.35rem;">
                  <i class="fa-solid fa-circle-info" style="color: var(--accent-cyan);" aria-hidden="true"></i> 
                  <strong>Question Bank Status:</strong> In the current dataset, <strong>${subjectName}</strong> has <strong>1 question at "${difficulty}"</strong> difficulty. Additional questions exist under other difficulty tiers (3 questions total for ${subjectName}).
                </p>
                <p style="margin-bottom: 0.5rem;">
                  To take a <strong>3-question drill</strong>, switch difficulty to <strong>"All Difficulties"</strong>, or proceed below with the 1-question fundamentals drill.
                </p>
                <button type="button" class="btn btn-secondary btn-sm" id="btnSwitchAllDifficulties" style="font-size: 0.8rem; padding: 0.35rem 0.75rem;">
                  <i class="fa-solid fa-layer-group" aria-hidden="true"></i> Switch to "All Difficulties" (3 Questions Available)
                </button>
              </div>
            ` : (currentCountVal > count ? `
              <p class="quiz-availability-detail" style="color: var(--warning); margin-top: 0.25rem;">
                <i class="fa-solid fa-circle-info" aria-hidden="true"></i> Drill size adjusted to ${count} available questions without duplicates.
              </p>
            ` : `
              <p class="quiz-availability-detail" style="color: var(--text-secondary); margin-top: 0.25rem;">
                Ready for practice drill. Standard GATE marking (+marks / -1/3 negative marking for MCQs).
              </p>
            `)}
          </div>
        `;

        const btnSwitchDiff = document.getElementById('btnSwitchAllDifficulties');
        if (btnSwitchDiff && difficultySelect) {
          btnSwitchDiff.addEventListener('click', () => {
            difficultySelect.value = '';
            this.updateQuizAvailability();
          });
        }
      } else {
        if (btnStart) btnStart.disabled = true;
        box.innerHTML = `
          <div class="quiz-empty-box">
            <div class="quiz-empty-box-header">
              <i class="fa-solid fa-folder-open" aria-hidden="true"></i> No Questions Found for Selected Filter
            </div>
            <p class="quiz-empty-box-desc">
              No practice questions match <strong>${subjectName}</strong> under the <strong>${difficulty || 'All Difficulties'}</strong> filter.
            </p>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="btnResetQuizDifficulty">
                <i class="fa-solid fa-rotate-left" aria-hidden="true"></i> Switch to "All Difficulties"
              </button>
              <button type="button" class="btn btn-secondary btn-sm" id="btnPickAnotherSubject">
                <i class="fa-solid fa-book" aria-hidden="true"></i> Choose Another Subject
              </button>
            </div>
          </div>
        `;

        const btnResetDiff = document.getElementById('btnResetQuizDifficulty');
        if (btnResetDiff && difficultySelect) {
          btnResetDiff.addEventListener('click', () => {
            difficultySelect.value = '';
            this.updateQuizAvailability();
          });
        }

        const btnPickSub = document.getElementById('btnPickAnotherSubject');
        if (btnPickSub && subjectSelect) {
          btnPickSub.addEventListener('click', () => {
            subjectSelect.focus();
          });
        }
      }
    } catch (err) {
      box.innerHTML = `
        <div class="quiz-alert error" style="margin-top: 0.5rem;">
          <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Unable to check question bank: ${err.message}.
        </div>
      `;
      if (btnStart) btnStart.disabled = false;
    }
  },

  async startQuiz(subjectId, difficulty, count) {
    const btnStart = document.getElementById('btnStartQuiz');
    const alertBox = document.getElementById('quizSetupAlert');
    if (alertBox) alertBox.style.display = 'none';

    if (btnStart) {
      btnStart.disabled = true;
      btnStart.innerHTML = '<div class="spinner" style="width: 16px; height: 16px; border-width: 2px;" aria-hidden="true"></div> Loading Questions...';
    }

    try {
      const response = await fetch(`${API_BASE_URL}/quiz/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ subjectId, difficulty, count })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to start quiz session.');
      }

      const loadedQuestions = data.questions || [];
      if (loadedQuestions.length === 0) {
        const subObj = this.subjects.find(s => s.id === subjectId) || {};
        throw new Error(`No questions found for "${subObj.name || subjectId}". Try selecting another subject or difficulty.`);
      }

      this.quiz = {
        sessionId: data.sessionId,
        subjectId: data.subjectId,
        difficulty: difficulty || '',
        count: loadedQuestions.length,
        questions: loadedQuestions,
        currentIndex: 0,
        answers: {},
        startTime: Date.now(),
        results: null
      };

      this.showQuizSection('runner');
      this.renderCurrentQuestion();
    } catch (err) {
      this.showQuizSetupAlert(`Error: ${err.message}`);
    } finally {
      if (btnStart) {
        btnStart.disabled = false;
        btnStart.innerHTML = '<i class="fa-solid fa-play" aria-hidden="true"></i> Start Quiz Drill';
      }
    }
  },

  renderCurrentQuestion() {
    const q = this.quiz.questions[this.quiz.currentIndex];
    if (!q) return;

    const total = this.quiz.questions.length;
    const currentNum = this.quiz.currentIndex + 1;

    // Badges & Step Indicator
    const subjectBadge = document.getElementById('quizCurrentSubjectBadge');
    const difficultyBadge = document.getElementById('quizCurrentDifficultyBadge');
    const marksBadge = document.getElementById('quizCurrentMarksBadge');
    const stepIndicator = document.getElementById('quizStepIndicator');
    const progressFill = document.getElementById('quizProgressFill');

    const subjectObj = this.subjects.find(s => s.id === (q.subject_id || this.quiz.subjectId)) || {};

    if (subjectBadge) {
      subjectBadge.textContent = subjectObj.code || 'GATE ECE';
      subjectBadge.style.color = subjectObj.color || 'var(--accent-cyan)';
      subjectBadge.style.borderColor = `${subjectObj.color || 'var(--accent-cyan)'}44`;
    }

    if (difficultyBadge) difficultyBadge.textContent = q.difficulty || 'GATE Standard';
    
    const marks = Number(q.marks) || 1.0;
    const penalty = (marks / 3).toFixed(2);
    if (marksBadge) marksBadge.textContent = `+${marks} / -${penalty} Marks`;

    if (stepIndicator) stepIndicator.textContent = `Question ${currentNum} of ${total}`;
    if (progressFill) progressFill.style.width = `${(currentNum / total) * 100}%`;

    // Question Text & Topic
    const topicTag = document.getElementById('quizQuestionTopic');
    const questionTitle = document.getElementById('quizRunnerQuestionTitle');
    if (topicTag) topicTag.textContent = q.topic || subjectObj.name || 'General Drill';
    if (questionTitle) questionTitle.textContent = q.question_text || q.questionText;

    // Options Container
    const optionsContainer = document.getElementById('quizOptionsContainer');
    if (optionsContainer) {
      const selectedOption = this.quiz.answers[q.id];
      const rawOptions = Array.isArray(q.options) 
        ? q.options 
        : (typeof q.options === 'string' ? JSON.parse(q.options) : []);

      let html = '';
      rawOptions.forEach(opt => {
        const isSelected = selectedOption === opt.id;
        html += `
          <button type="button" class="quiz-option-btn ${isSelected ? 'selected' : ''}" data-option-id="${opt.id}" role="radio" aria-checked="${isSelected}">
            <span class="option-letter">${opt.id}</span>
            <span>${opt.text}</span>
          </button>
        `;
      });
      optionsContainer.innerHTML = html;
    }

    // Previous / Next button states
    const btnPrev = document.getElementById('btnQuizPrev');
    const btnNext = document.getElementById('btnQuizNext');
    const singleHint = document.getElementById('quizSingleQuestionHint');

    if (btnPrev) {
      btnPrev.disabled = (this.quiz.currentIndex === 0);
    }

    if (btnNext) {
      if (total === 1) {
        btnNext.disabled = true;
        if (singleHint) singleHint.style.display = 'inline-flex';
      } else {
        if (singleHint) singleHint.style.display = 'none';
        btnNext.disabled = (this.quiz.currentIndex === total - 1);
      }
    }
  },

  selectOption(optionId) {
    const q = this.quiz.questions[this.quiz.currentIndex];
    if (!q) return;

    this.quiz.answers[q.id] = optionId;
    this.renderCurrentQuestion();
  },

  clearCurrentOption() {
    const q = this.quiz.questions[this.quiz.currentIndex];
    if (!q) return;

    delete this.quiz.answers[q.id];
    this.renderCurrentQuestion();
  },

  confirmAndSubmitQuiz() {
    const total = this.quiz.questions.length;
    const answered = Object.keys(this.quiz.answers).length;
    const unanswered = total - answered;

    if (unanswered > 0) {
      const proceed = confirm(`You have ${unanswered} unanswered question(s). Unanswered questions receive 0 marks. Submit quiz now?`);
      if (!proceed) return;
    }

    this.submitQuiz();
  },

  async submitQuiz() {
    const btnSubmit = document.getElementById('btnQuizSubmit');
    if (btnSubmit) {
      btnSubmit.disabled = true;
      btnSubmit.innerHTML = '<div class="spinner" style="width: 16px; height: 16px; border-width: 2px;" aria-hidden="true"></div> Scoring...';
    }

    const durationSeconds = this.quiz.startTime 
      ? Math.round((Date.now() - this.quiz.startTime) / 1000) 
      : 0;

    // Build complete answers payload, with null for skipped questions
    const answersPayload = {};
    this.quiz.questions.forEach(q => {
      answersPayload[q.id] = (this.quiz.answers[q.id] !== undefined && this.quiz.answers[q.id] !== null)
        ? this.quiz.answers[q.id]
        : null;
    });

    try {
      const response = await fetch(`${API_BASE_URL}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          sessionId: this.quiz.sessionId,
          subjectId: this.quiz.subjectId,
          answers: answersPayload,
          durationSeconds
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Submission failed.');
      }

      this.quiz.results = data.results;
      this.showQuizSection('results');
      this.renderQuizResults(data.results);
    } catch (err) {
      alert(`Submission Error: ${err.message}`);
    } finally {
      if (btnSubmit) {
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = '<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> Submit Quiz';
      }
    }
  },

  renderQuizResults(results) {
    if (!results) return;

    const resScore = document.getElementById('resFinalScore');
    const resTotalMarks = document.getElementById('resTotalMarks');
    const resAccuracy = document.getElementById('resAccuracy');
    const resCorrect = document.getElementById('resCorrectCount');
    const resWrong = document.getElementById('resWrongCount');
    const resSkipped = document.getElementById('resSkippedCount');
    const reviewContainer = document.getElementById('quizReviewListContainer');

    if (resScore) resScore.textContent = results.score.toFixed(2);
    if (resTotalMarks) resTotalMarks.textContent = results.totalMarks.toFixed(1);
    if (resAccuracy) resAccuracy.textContent = `${results.accuracy}%`;
    if (resCorrect) resCorrect.textContent = results.correctCount;
    if (resWrong) resWrong.textContent = results.wrongCount;
    if (resSkipped) resSkipped.textContent = results.skippedCount;

    if (!reviewContainer) return;

    let html = '';
    results.review.forEach((item, idx) => {
      let statusClass = 'skipped';
      let statusBadge = '<span class="review-badge-skipped"><i class="fa-solid fa-minus-circle"></i> Skipped (0 Marks)</span>';

      if (item.is_correct) {
        statusClass = 'correct';
        statusBadge = `<span class="review-badge-correct"><i class="fa-solid fa-check-circle"></i> Correct (+${item.marks_awarded} Marks)</span>`;
      } else if (item.user_answer !== null) {
        statusClass = 'wrong';
        statusBadge = `<span class="review-badge-wrong"><i class="fa-solid fa-times-circle"></i> Incorrect (${item.marks_awarded} Marks)</span>`;
      }

      html += `
        <article class="quiz-review-card ${statusClass}">
          <div class="review-header">
            <span class="quiz-topic-tag">Question ${idx + 1} &bull; ${item.topic || 'General Drill'}</span>
            ${statusBadge}
          </div>

          <h3 style="font-size: 1rem; color: #fff; line-height: 1.5; margin-bottom: 0.75rem;">
            ${item.question_text}
          </h3>

          <div class="review-answers-box">
            <div>
              <strong style="color: var(--text-secondary);">Your Choice:</strong>
              <span style="font-weight: 700; color: ${item.is_correct ? 'var(--success)' : (item.user_answer ? 'var(--danger)' : 'var(--text-muted)')};">
                ${item.user_answer ? `Option ${item.user_answer}` : 'Unanswered (Skipped)'}
              </span>
            </div>
            <div>
              <strong style="color: var(--text-secondary);">Correct Answer:</strong>
              <span style="font-weight: 700; color: var(--success);">
                Option ${item.correct_answer}
              </span>
            </div>
          </div>

          <div class="review-explanation">
            <strong style="color: var(--accent-cyan); display: flex; align-items: center; gap: 0.35rem; margin-bottom: 0.4rem;">
              <i class="fa-solid fa-lightbulb"></i> Step-by-Step Educational Explanation:
            </strong>
            <p style="margin: 0; color: var(--text-primary); font-size: 0.88rem;">${item.explanation || 'No detailed derivation available.'}</p>
          </div>
        </article>
      `;
    });

    reviewContainer.innerHTML = html;
  },

  openFeatureModal(featureKeyOrName) {
    const modal = document.getElementById('appModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    if (!modal || !title || !body) return;

    const nameToKey = {
      'Flashcard Studio': 'flashcards',
      'CBT Mock Exam Centre': 'mock-exam',
      'ECE Game Arena': 'games',
      'Mistake Notebook': 'mistakes',
      'Formula Library': 'formulas',
      'Progress Analytics': 'analytics',
      'Revision Scheduler': 'revision',
      'Aspirant Settings': 'settings',
      'flashcards': 'flashcards',
      'mock-exam': 'mock-exam',
      'games': 'games',
      'mistakes': 'mistakes',
      'formulas': 'formulas',
      'analytics': 'analytics',
      'revision': 'revision',
      'settings': 'settings'
    };

    const key = nameToKey[featureKeyOrName] || featureKeyOrName;
    if (key === 'settings') {
      this.openSettingsModal();
      return;
    }

    const data = this.getFeatureDetails(key);

    title.innerHTML = `
      <span style="color: var(--accent-cyan); display: flex; align-items: center; gap: 0.5rem;">
        <i class="fa-solid ${data.icon || 'fa-cubes-stacked'}" aria-hidden="true"></i> ${data.name}
      </span>
    `;

    const featuresList = (data.features && data.features.length > 0)
      ? data.features.map(f => `
          <li style="display: flex; align-items: flex-start; gap: 0.5rem; padding: 0.35rem 0; font-size: 0.85rem; color: var(--text-primary);">
            <i class="fa-solid fa-check" style="color: var(--accent-cyan); margin-top: 3px; font-size: 0.75rem;" aria-hidden="true"></i>
            <span>${f}</span>
          </li>
        `).join('')
      : '<li>Comprehensive GATE curriculum depth planned.</li>';

    body.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div style="display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
          <span class="coming-soon-pill">Module in Development &bull; Backend API Pending</span>
        </div>

        <p style="font-size: 0.92rem; color: #fff; line-height: 1.6; margin: 0;">
          ${data.desc}
        </p>

        <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 0.9rem;">
          <h4 style="font-size: 0.85rem; font-weight: 700; color: #fff; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.04em;">
            <i class="fa-solid fa-list-check" style="color: var(--accent-cyan);" aria-hidden="true"></i> Planned Learning Capabilities
          </h4>
          <ul style="list-style: none; padding: 0; margin: 0;">
            ${featuresList}
          </ul>
        </div>

        <div style="display: flex; gap: 0.75rem; justify-content: space-between; align-items: center; flex-wrap: wrap; padding: 0.85rem; background: var(--accent-cyan-subtle); border: 1px solid var(--border-medium); border-radius: var(--radius-sm);">
          <span style="font-size: 0.82rem; color: var(--accent-cyan);">
            <i class="fa-solid fa-bolt" aria-hidden="true"></i> Practice drills are live right now in the Quiz Zone!
          </span>
          <button type="button" class="btn btn-primary btn-sm" id="btnModalGoToQuiz">
            <i class="fa-solid fa-play" aria-hidden="true"></i> Practice Quiz Zone
          </button>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const btnGoQuiz = body.querySelector('#btnModalGoToQuiz');
    if (btnGoQuiz) {
      btnGoQuiz.addEventListener('click', () => {
        this.closeModal();
        window.location.hash = '#quizzes';
      });
    }
  },

  openSettingsModal() {
    const modal = document.getElementById('appModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    if (!modal || !title || !body) return;

    const savedName = localStorage.getItem('gate_ece_student_name') || 'GATE Aspirant';
    const savedYear = localStorage.getItem('gate_ece_target_year') || '2026';
    const savedDrillSize = localStorage.getItem('gate_ece_drill_size') || '5';
    const savedNegativeWarning = localStorage.getItem('gate_ece_negative_warning') !== 'false';

    title.innerHTML = `
      <span style="color: var(--accent-cyan); display: flex; align-items: center; gap: 0.5rem;">
        <i class="fa-solid fa-gear" aria-hidden="true"></i> Aspirant Settings
      </span>
    `;

    body.innerHTML = `
      <form id="settingsModalForm" class="settings-form">
        <div class="settings-group">
          <label for="settingsNameInput" class="settings-label">
            <i class="fa-solid fa-user" aria-hidden="true"></i> Aspirant Display Name:
          </label>
          <input type="text" id="settingsNameInput" class="settings-input" value="${savedName}" maxlength="30" placeholder="e.g. Rahul Sharma" required />
        </div>

        <div class="settings-group">
          <label for="settingsYearSelect" class="settings-label">
            <i class="fa-solid fa-calendar" aria-hidden="true"></i> Target GATE Year:
          </label>
          <select id="settingsYearSelect" class="form-select">
            <option value="2026" ${savedYear === '2026' ? 'selected' : ''}>GATE 2026 (Primary Target)</option>
            <option value="2027" ${savedYear === '2027' ? 'selected' : ''}>GATE 2027 (Long-term Prep)</option>
          </select>
        </div>

        <div class="settings-group">
          <label for="settingsDrillSizeSelect" class="settings-label">
            <i class="fa-solid fa-list-ol" aria-hidden="true"></i> Preferred Default Drill Size:
          </label>
          <select id="settingsDrillSizeSelect" class="form-select">
            <option value="3" ${savedDrillSize === '3' ? 'selected' : ''}>3 Questions (Quick Drill)</option>
            <option value="5" ${savedDrillSize === '5' ? 'selected' : ''}>5 Questions (Standard Practice)</option>
            <option value="10" ${savedDrillSize === '10' ? 'selected' : ''}>10 Questions (Deep Dive)</option>
          </select>
        </div>

        <div class="settings-checkbox-row">
          <input type="checkbox" id="settingsNegativeMarkingWarning" ${savedNegativeWarning ? 'checked' : ''} />
          <label for="settingsNegativeMarkingWarning">Display negative marking warning on quiz start</label>
        </div>

        <div id="settingsSaveSuccessAlert" class="quiz-alert success" style="display: none;">
          <i class="fa-solid fa-circle-check" aria-hidden="true"></i> Preferences saved successfully to local browser storage!
        </div>

        <div style="display: flex; gap: 0.75rem; justify-content: flex-end; margin-top: 0.5rem; flex-wrap: wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="btnSettingsResetDefaults">
            Reset Defaults
          </button>
          <button type="submit" class="btn btn-primary btn-sm">
            <i class="fa-solid fa-floppy-disk" aria-hidden="true"></i> Save Preferences
          </button>
        </div>
      </form>
    `;

    modal.classList.add('active');

    const form = body.querySelector('#settingsModalForm');
    const alertBox = body.querySelector('#settingsSaveSuccessAlert');
    const btnReset = body.querySelector('#btnSettingsResetDefaults');

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('settingsNameInput');
        const yearSelect = document.getElementById('settingsYearSelect');
        const drillSelect = document.getElementById('settingsDrillSizeSelect');
        const warningCheck = document.getElementById('settingsNegativeMarkingWarning');

        const name = nameInput ? nameInput.value.trim() : 'GATE Aspirant';
        const year = yearSelect ? yearSelect.value : '2026';
        const drill = drillSelect ? drillSelect.value : '5';
        const warning = warningCheck ? warningCheck.checked : true;

        localStorage.setItem('gate_ece_student_name', name);
        localStorage.setItem('gate_ece_target_year', year);
        localStorage.setItem('gate_ece_drill_size', drill);
        localStorage.setItem('gate_ece_negative_warning', String(warning));

        if (alertBox) {
          alertBox.style.display = 'flex';
          setTimeout(() => {
            if (alertBox) alertBox.style.display = 'none';
          }, 3000);
        }

        const quizCountSelect = document.getElementById('quizCountSelect');
        if (quizCountSelect) quizCountSelect.value = drill;
      });
    }

    if (btnReset) {
      btnReset.addEventListener('click', () => {
        localStorage.removeItem('gate_ece_student_name');
        localStorage.removeItem('gate_ece_target_year');
        localStorage.removeItem('gate_ece_drill_size');
        localStorage.removeItem('gate_ece_negative_warning');
        this.openSettingsModal();
      });
    }
  },


  // ------------------------------------------------------------------------
  // Marking Guide Modal (Explains GATE Negative Marking)
  // ------------------------------------------------------------------------
  openMarkingGuideModal() {
    const modal = document.getElementById('appModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    if (!modal || !title || !body) return;

    title.innerHTML = `
      <span style="color: var(--accent-cyan); display: flex; align-items: center; gap: 0.5rem;">
        <i class="fa-solid fa-scale-balanced" aria-hidden="true"></i> Official GATE Marking Scheme &amp; Scoring Rules
      </span>
    `;

    body.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        <p style="color: var(--text-secondary); margin: 0; font-size: 0.9rem; line-height: 1.6;">
          The Graduate Aptitude Test in Engineering (GATE) uses rigorous grading rules to balance accuracy and depth. Our Quiz Zone strictly mirrors these official marking rules:
        </p>

        <div class="marking-rules-list">
          <div class="marking-rule-item">
            <div class="marking-rule-icon" style="background: rgba(16, 185, 129, 0.15); color: var(--success); border: 1px solid rgba(16, 185, 129, 0.3);">
              <i class="fa-solid fa-plus"></i>
            </div>
            <div>
              <strong style="color: #fff; font-size: 0.9rem;">Correct Multiple-Choice Answers (MCQ)</strong>
              <p style="font-size: 0.82rem; color: var(--text-secondary); margin: 0.2rem 0 0 0;">
                Awards full marks for each correct choice (<strong style="color: var(--success);">+1.00</strong> or <strong style="color: var(--success);">+2.00</strong> marks based on question weight).
              </p>
            </div>
          </div>

          <div class="marking-rule-item">
            <div class="marking-rule-icon" style="background: rgba(239, 68, 68, 0.15); color: var(--danger); border: 1px solid rgba(239, 68, 68, 0.3);">
              <i class="fa-solid fa-minus"></i>
            </div>
            <div>
              <strong style="color: #fff; font-size: 0.9rem;">Negative Marking Penalty (1/3 Deduction)</strong>
              <p style="font-size: 0.82rem; color: var(--text-secondary); margin: 0.2rem 0 0 0;">
                For every incorrect MCQ answer, <strong style="color: var(--danger);">1/3 of the question marks</strong> is deducted (<strong style="color: var(--danger);">-0.33</strong> for 1-mark questions, <strong style="color: var(--danger);">-0.67</strong> for 2-mark questions).
              </p>
            </div>
          </div>

          <div class="marking-rule-item">
            <div class="marking-rule-icon" style="background: rgba(56, 189, 248, 0.15); color: var(--accent-blue-light); border: 1px solid rgba(56, 189, 248, 0.3);">
              <i class="fa-solid fa-forward"></i>
            </div>
            <div>
              <strong style="color: #fff; font-size: 0.9rem;">Skipped Questions (Zero Deduction)</strong>
              <p style="font-size: 0.82rem; color: var(--text-secondary); margin: 0.2rem 0 0 0;">
                Unanswered or skipped questions carry <strong style="color: var(--text-primary);">0 marks penalty</strong>. If you are not confident, skipping preserves your net score.
              </p>
            </div>
          </div>
        </div>

        <div style="background: var(--accent-cyan-subtle); border: 1px solid var(--border-medium); border-radius: var(--radius-sm); padding: 1rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem;">
          <span style="font-size: 0.85rem; color: var(--accent-cyan); font-weight: 600;">
            <i class="fa-solid fa-bolt" aria-hidden="true"></i> Practice drills are active with live marking!
          </span>
          <button type="button" class="btn btn-primary btn-sm" id="btnModalGoToQuiz">
            <i class="fa-solid fa-play" aria-hidden="true"></i> Open Quiz Zone
          </button>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const btnGo = modal.querySelector('#btnModalGoToQuiz');
    if (btnGo) {
      btnGo.addEventListener('click', () => {
        this.closeModal();
        window.location.hash = '#quizzes';
      });
    }
  },

  // ------------------------------------------------------------------------
  // System Health Diagnostics Modal
  // ------------------------------------------------------------------------
  openHealthDiagnosticsModal() {
    const modal = document.getElementById('appModal');
    const title = document.getElementById('modalTitle');
    const body = document.getElementById('modalBody');

    if (!modal || !title || !body) return;

    const data = this.healthStatus || {};
    const dbStatus = data.database?.status || 'unknown';
    const isDbConnected = dbStatus === 'connected';
    const isApiOnline = Boolean(data.status === 'ok' || data.uptimeSeconds);

    title.innerHTML = `
      <span style="color: ${isApiOnline ? 'var(--accent-cyan)' : 'var(--danger)'}; display: flex; align-items: center; gap: 0.5rem;">
        <i class="fa-solid fa-heart-pulse" aria-hidden="true"></i> System Health Diagnostics
      </span>
    `;

    body.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1.25rem;">
        <div class="diagnostics-grid">
          <div class="diagnostics-card">
            <div class="diagnostics-label">REST API Status</div>
            <div class="diagnostics-val" style="color: ${isApiOnline ? 'var(--success)' : 'var(--danger)'};">
              <i class="fa-solid ${isApiOnline ? 'fa-circle-check' : 'fa-circle-xmark'}"></i> ${isApiOnline ? 'Online (200 OK)' : 'Offline'}
            </div>
          </div>

          <div class="diagnostics-card">
            <div class="diagnostics-label">API Port &amp; Uptime</div>
            <div class="diagnostics-val">
              <i class="fa-solid fa-server" style="color: var(--accent-cyan);"></i> Port 5000 &bull; ${data.uptimeSeconds || 0}s
            </div>
          </div>

          <div class="diagnostics-card">
            <div class="diagnostics-label">PostgreSQL Database</div>
            <div class="diagnostics-val" style="color: ${isDbConnected ? 'var(--success)' : 'var(--warning)'};">
              <i class="fa-solid ${isDbConnected ? 'fa-database' : 'fa-triangle-exclamation'}"></i> ${isDbConnected ? 'Connected' : 'Offline / In-Memory'}
            </div>
          </div>

          <div class="diagnostics-card">
            <div class="diagnostics-label">Database Name &amp; Latency</div>
            <div class="diagnostics-val">
              <code>${data.database?.name || 'gate_ece_db'}</code> &bull; ${data.database?.latencyMs ?? 'N/A'}ms
            </div>
          </div>
        </div>

        <div style="background: var(--bg-secondary); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); padding: 1rem;">
          <h4 style="font-size: 0.9rem; color: #fff; margin-bottom: 0.4rem;">
            <i class="fa-solid fa-circle-info" style="color: var(--accent-cyan);"></i> Operational Architecture Note:
          </h4>
          <p style="font-size: 0.84rem; color: var(--text-secondary); line-height: 1.55; margin: 0;">
            ${isDbConnected 
              ? 'Your Express backend is actively connected to the PostgreSQL database pool. All user accounts, question banks, and quiz attempts are persisted in PostgreSQL tables.'
              : 'The Express API is running smoothly. When PostgreSQL is offline, the backend seamlessly uses its in-memory authoritative dataset fallback so you can practice quizzes and review syllabus without interruption.'}
          </p>
        </div>

        <div style="display: flex; gap: 0.75rem; justify-content: flex-end; align-items: center; flex-wrap: wrap;">
          <button type="button" class="btn btn-secondary btn-sm" id="btnModalRefreshHealth">
            <i class="fa-solid fa-rotate" aria-hidden="true"></i> Re-check Status
          </button>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const btnRefresh = modal.querySelector('#btnModalRefreshHealth');
    if (btnRefresh) {
      btnRefresh.addEventListener('click', async () => {
        btnRefresh.disabled = true;
        btnRefresh.innerHTML = '<div class="spinner" style="width:12px;height:12px;border-width:2px;"></div> Checking...';
        await this.checkHealth();
        this.openHealthDiagnosticsModal();
        this.showToast('System health status refreshed', 'success');
      });
    }
  },

  // ------------------------------------------------------------------------
  // Toast Notification System
  // ------------------------------------------------------------------------
  showToast(message, type = 'info', duration = 3200) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconMap = {
      success: 'fa-circle-check',
      warning: 'fa-triangle-exclamation',
      error: 'fa-circle-exclamation',
      info: 'fa-circle-info'
    };
    const icon = iconMap[type] || 'fa-circle-info';

    toast.innerHTML = `
      <i class="fa-solid ${icon}" aria-hidden="true"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px) scale(0.96)';
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 250);
    }, duration);
  },

  closeModal() {
    const modal = document.getElementById('appModal');
    if (modal) modal.classList.remove('active');
  }
};

// Initialize Application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
