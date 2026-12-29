/**
 * GATE ECE Learning Hub - High-Yield Flashcard Deck
 * Front and Back concept cards for high-speed retention and spaced repetition.
 */

const GATE_FLASHCARDS = [
  // 1. Network Theory
  {
    id: "fc_net_1",
    subjectId: "networks",
    topicId: "net_basics",
    front: "What is the condition for Maximum Power Transfer in AC circuits with complex source impedance $Z_s = R_s + jX_s$?",
    back: "The load impedance $Z_L$ must be the complex conjugate of the source impedance:\n$$Z_L = Z_s^* = R_s - j X_s$$\nUnder this condition, the maximum power delivered is:\n$$P_{max} = \\frac{|V_{th}|^2}{4 R_s}$$",
    tags: ["Theorems", "AC Circuits"]
  },
  {
    id: "fc_net_2",
    subjectId: "networks",
    topicId: "net_transients",
    front: "What are the boundary conditions for an Inductor and a Capacitor at $t = 0^+$ immediately after switching?",
    back: "1. Inductor: Current cannot change instantaneously.\n$$i_L(0^+) = i_L(0^-)$$\n(Acts as an open circuit if initially uncharged: $i=0$)\n\n2. Capacitor: Voltage cannot change instantaneously.\n$$v_C(0^+) = v_C(0^-)$$\n(Acts as a short circuit if initially uncharged: $v=0$)",
    tags: ["Transients", "Initial Conditions"]
  },
  {
    id: "fc_net_3",
    subjectId: "networks",
    topicId: "net_ac_steady",
    front: "In a series RLC resonant circuit, what is the relationship between Bandwidth (BW), Resonant Frequency ($\\omega_0$), and Quality Factor ($Q$)?",
    back: "$$\\text{Bandwidth (BW)} = \\frac{\\omega_0}{Q} = \\frac{R}{L}\\text{ (rad/s)}$$\nWhere:\n$$Q = \\frac{1}{R} \\sqrt{\\frac{L}{C}} = \\frac{\\omega_0 L}{R} = \\frac{1}{\\omega_0 R C}$$\nHigher $Q$ implies sharper resonance and narrower bandwidth.",
    tags: ["Resonance", "AC Circuits"]
  },

  // 2. Electronic Devices (EDC)
  {
    id: "fc_edc_1",
    subjectId: "edc",
    topicId: "edc_physics",
    front: "State the Einstein Relation connecting carrier diffusivity ($D$) and mobility ($\\mu$).",
    back: "$$\\frac{D_n}{\\mu_n} = \\frac{D_p}{\\mu_p} = V_t = \\frac{k T}{q}$$\nWhere $V_t$ is the thermal voltage $\\approx 25.86\\text{ mV}$ (or $26\\text{ mV}$) at $T = 300\\text{ K}$.",
    tags: ["Semiconductors", "Einstein Relation"]
  },
  {
    id: "fc_edc_2",
    subjectId: "edc",
    topicId: "edc_pn_junction",
    front: "What is the primary difference between Zener Breakdown and Avalanche Breakdown mechanisms in diodes?",
    back: "1. Zener Breakdown:\n- Occurs in heavily doped junctions ($V_Z < 4\\text{ V}$)\n- Direct quantum mechanical tunneling due to high electric field\n- Negative temperature coefficient.\n\n2. Avalanche Breakdown:\n- Occurs in lightly doped junctions ($V_{BR} > 6\\text{ V}$)\n- Impact ionization (carrier collision)\n- Positive temperature coefficient.",
    tags: ["Breakdown", "Diodes"]
  },
  {
    id: "fc_edc_3",
    subjectId: "edc",
    topicId: "edc_mosfet",
    front: "What is the condition for an enhancement n-MOSFET to enter the saturation region?",
    back: "1. Channel must exist: $V_{GS} \\ge V_{th}$\n2. Pinch-off at drain end:\n$$V_{DS} \\ge V_{GS} - V_{th}$$\nDrain current in saturation:\n$$I_D = \\frac{1}{2} \\mu_n C_{ox} \\left(\\frac{W}{L}\\right) (V_{GS} - V_{th})^2 (1 + \\lambda V_{DS})$$",
    tags: ["MOSFET", "Pinch-off"]
  },

  // 3. Analog Circuits
  {
    id: "fc_an_1",
    subjectId: "analog",
    topicId: "an_opamp",
    front: "What are the two golden rules for an ideal Op-Amp with negative feedback?",
    back: "1. Virtual Short / Virtual Ground:\n$$V_+ = V_-$$\n(Differential input voltage $V_d = 0$ due to infinite open-loop gain $A_{OL} \\to \\infty$).\n\n2. Zero Input Currents:\n$$I_+ = I_- = 0$$\n(Due to infinite input resistance $R_{in} \\to \\infty$).",
    tags: ["Op-Amps", "Golden Rules"]
  },
  {
    id: "fc_an_2",
    subjectId: "analog",
    topicId: "an_feedback",
    front: "What is the Barkhausen Criterion for sustained oscillations in a feedback circuit?",
    back: "For sustained sinusoidal oscillations at frequency $\\omega_0$:\n1. Magnitude of loop gain must be unity:\n$$|A \\beta| = 1$$\n2. Total phase shift around the closed loop must be $0^\\circ$ or an integer multiple of $360^\\circ$:\n$$\\angle(A \\beta) = 0^\\circ\\text{ or } 2\\pi n$$",
    tags: ["Oscillators", "Feedback"]
  },

  // 4. Digital Circuits
  {
    id: "fc_dig_1",
    subjectId: "digital",
    topicId: "dig_sequential",
    front: "Define Setup Time ($t_{setup}$) and Hold Time ($t_{hold}$) for a flip-flop.",
    back: "1. Setup Time ($t_{setup}$): Minimum time the data input must remain stable BEFORE the active clock edge.\n\n2. Hold Time ($t_{hold}$): Minimum time the data input must remain stable AFTER the active clock edge.\n\nViolation causes metastability!",
    tags: ["Timing", "Flip-Flops"]
  },
  {
    id: "fc_dig_2",
    subjectId: "digital",
    topicId: "dig_data_converters",
    front: "What is the analog resolution of an $n$-bit Digital-to-Analog Converter (DAC) with reference voltage $V_{ref}$?",
    back: "$$\\text{Resolution} = \\frac{V_{FS}}{2^n - 1} \\approx \\frac{V_{ref}}{2^n}$$\nStep size equals $1\\text{ LSB}$. For an 8-bit DAC with $V_{ref} = 5\\text{ V}$:\n$$\\text{Step Size} = \\frac{5}{255} \\approx 19.6\\text{ mV}$$",
    tags: ["DAC", "Converters"]
  },

  // 5. Signals & Systems
  {
    id: "fc_sig_1",
    subjectId: "signals",
    topicId: "sig_fourier",
    front: "State the Duality Property of the Continuous-Time Fourier Transform (CTFT).",
    back: "If $x(t) \\xleftrightarrow{\\mathcal{F}} X(\\omega)$, then:\n$$X(t) \\xleftrightarrow{\\mathcal{F}} 2\\pi x(-\\omega)$$\nOr in terms of cyclic frequency $f$:\n$$X(t) \\xleftrightarrow{\\mathcal{F}} x(-f)$$\nAllows finding transforms of rectangular pulses $\\leftrightarrow$ sinc functions.",
    tags: ["Fourier", "Duality"]
  },
  {
    id: "fc_sig_2",
    subjectId: "signals",
    topicId: "sig_laplace",
    front: "What is the relationship between the pole locations of a system transfer function $H(s)$ and its BIBO stability?",
    back: "For a causal LTI continuous-time system to be Bounded-Input Bounded-Output (BIBO) stable:\n- All poles of $H(s)$ must lie strictly in the open left half of the $s$-plane ($\ ext{Re}(p_i) < 0$).\n- The imaginary axis ($j\\omega$-axis) must be included within the Region of Convergence (ROC).",
    tags: ["Stability", "Laplace"]
  },

  // 6. Control Systems
  {
    id: "fc_cs_1",
    subjectId: "control",
    topicId: "cs_time_response",
    front: "In a second-order underdamped control system, give the formula for Settling Time ($t_s$) for $2\\%$ tolerance band.",
    back: "$$t_s (2\\% \\text{ band}) = \\frac{4}{\\zeta \\omega_n} = 4\\tau$$\nFor $5\\%$ tolerance band:\n$$t_s (5\\% \\text{ band}) = \\frac{3}{\\zeta \\omega_n} = 3\\tau$$\nWhere $\\zeta$ is damping ratio and $\\omega_n$ is natural frequency.",
    tags: ["Time Domain", "Settling Time"]
  },
  {
    id: "fc_cs_2",
    subjectId: "control",
    topicId: "cs_frequency",
    front: "Define Gain Margin (GM) and Phase Margin (PM) from the open loop frequency response.",
    back: "1. Phase Margin (PM):\n$$PM = 180^\\circ + \\angle G(j\\omega_{gc}) H(j\\omega_{gc})$$\nWhere $\\omega_{gc}$ is the Gain Crossover Frequency ($|GH| = 1$ or $0\\text{ dB}$).\n\n2. Gain Margin (GM):\n$$GM = \\frac{1}{|G(j\\omega_{pc}) H(j\\omega_{pc})|} = -20\\log_{10}|GH|\\text{ (in dB)}$$\nWhere $\\omega_{pc}$ is Phase Crossover Frequency ($\\angle GH = -180^\\circ$).",
    tags: ["Frequency Response", "Stability Margins"]
  },

  // 7. Communications
  {
    id: "fc_comm_1",
    subjectId: "communications",
    topicId: "comm_info_theory",
    front: "What is Shannon's Channel Capacity Theorem for an AWGN channel with bandwidth $B$ and signal-to-noise ratio SNR?",
    back: "$$C = B \\log_2 \\left(1 + \\frac{S}{N}\\right)\\text{ bits/second}$$\nWhere $\\frac{S}{N}$ is the signal-to-noise ratio in linear scale (NOT in dB).\nAs $B \\to \\infty$:\n$$C_{\\infty} = 1.44 \\frac{S}{N_0}$$",
    tags: ["Information Theory", "Shannon Capacity"]
  },
  {
    id: "fc_comm_2",
    subjectId: "communications",
    topicId: "comm_analog",
    front: "What is Carson's Rule for the transmission bandwidth of a Frequency Modulated (FM) wave?",
    back: "$$B_{FM} = 2 (\\Delta f + f_m) = 2 f_m (\\beta + 1)$$\nWhere:\n- $\\Delta f$: Peak frequency deviation\n- $f_m$: Maximum modulating signal frequency\n- $\\beta = \\frac{\\Delta f}{f_m}$: Modulation index of FM",
    tags: ["FM", "Carson's Rule"]
  },

  // 8. Electromagnetics (EMFT)
  {
    id: "fc_emft_1",
    subjectId: "emft",
    topicId: "emft_tlines",
    front: "What is the input impedance ($Z_{in}$) of a lossless transmission line of length $\\lambda/4$ (quarter-wave transformer) terminated in $Z_L$?",
    back: "$$Z_{in} = \\frac{Z_0^2}{Z_L}$$\nKey application: Impedance matching between transmission line $Z_1$ and load $R_L$ requires a quarter-wave transformer with characteristic impedance:\n$$Z_0 = \\sqrt{Z_1 \\cdot R_L}$$",
    tags: ["Transmission Lines", "Quarter-Wave"]
  },
  {
    id: "fc_emft_2",
    subjectId: "emft",
    topicId: "emft_waves",
    front: "What is the Skin Depth ($\\delta$) of an electromagnetic plane wave in a good conductor?",
    back: "$$\\delta = \\sqrt{\\frac{2}{\\omega \\mu \\sigma}} = \\frac{1}{\\sqrt{\\pi f \\mu \\sigma}}$$\nSkin depth is the depth at which the wave amplitude drops to $1/e \\approx 36.8\\%$ of its surface value.\nAt high frequencies, current is restricted to a thin layer at the conductor surface.",
    tags: ["Skin Depth", "Good Conductor"]
  },

  // 9. Engineering Mathematics
  {
    id: "fc_em_1",
    subjectId: "eng_math",
    topicId: "em_linear_algebra",
    front: "State the Cayley-Hamilton Theorem for square matrices.",
    back: "Every square matrix $A$ satisfies its own characteristic equation:\nIf $P(\\lambda) = \\det(A - \\lambda I) = 0$, then:\n$$P(A) = 0$$\nUsed to compute higher powers $A^k$ and matrix inverses $A^{-1}$ efficiently.",
    tags: ["Matrices", "Eigenvalues"]
  },
  {
    id: "fc_em_2",
    subjectId: "eng_math",
    topicId: "em_probability",
    front: "For a Poisson distributed random variable $X$ with parameter $\\lambda$, what are its mean and variance?",
    back: "For Poisson distribution $P(X = k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}$:\n$$\\text{Mean } E[X] = \\lambda$$\n$$\\text{Variance } \\text{Var}(X) = \\lambda$$\n$$\\text{Standard Deviation } \\sigma = \\sqrt{\\lambda}$$\nUnique property: Mean is always EQUAL to Variance!",
    tags: ["Probability", "Poisson"]
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { GATE_FLASHCARDS };
}
