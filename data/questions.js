/**
 * GATE ECE Learning Hub - Standard Verified Question Bank
 * Contains original, peer-reviewed engineering problems across all 10 GATE ECE subjects.
 * Supports MCQ, MSQ, and NAT (Numerical Answer Type) formats with GATE marking rules.
 */

const GATE_QUESTIONS = [
  // =========================================================================
  // 1. NETWORK THEORY
  // =========================================================================
  {
    id: "NET_Q1",
    subjectId: "networks",
    topicId: "net_basics",
    questionType: "MCQ",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "In a linear resistive DC network, when a variable load resistor $R_L$ is connected across terminals A and B, the open circuit voltage is measured as $V_{th} = 24\\text{ V}$. When the terminals are short-circuited, the short-circuit current is $I_{sc} = 4\\text{ A}$. What is the maximum power that can be transferred to $R_L$?",
    options: [
      { id: "A", text: "24 W" },
      { id: "B", text: "48 W" },
      { id: "C", text: "96 W" },
      { id: "D", text: "12 W" }
    ],
    correctAnswer: "A",
    explanation: "Step 1: Find Thevenin Resistance $R_{th}$:\n$$R_{th} = \\frac{V_{th}}{I_{sc}} = \\frac{24\\text{ V}}{4\\text{ A}} = 6\\ \\Omega$$\n\nStep 2: By Maximum Power Transfer Theorem, maximum power is delivered to the load when $R_L = R_{th} = 6\\ \\Omega$.\n\nStep 3: Calculate $P_{max}$:\n$$P_{max} = \\frac{V_{th}^2}{4 R_{th}} = \\frac{24^2}{4 \\times 6} = \\frac{576}{24} = 24\\text{ W}$$\n\nCorrect option is A.",
    source: "Original Standard Drill"
  },
  {
    id: "NET_Q2",
    subjectId: "networks",
    topicId: "net_transients",
    questionType: "NAT",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "A series $R$-$L$ circuit with $R = 10\\ \\Omega$ and $L = 2\\text{ H}$ is connected to a $50\\text{ V}$ DC source at $t = 0$. Assuming initial current through the inductor is zero ($i(0^-) = 0$), calculate the current $i(t)$ through the circuit at time $t = 0.2\\text{ seconds}$ in Amperes (A). (Round off to 2 decimal places)",
    correctAnswer: 3.16,
    tolerance: 0.05,
    explanation: "Step 1: The time constant $\\tau$ of a series $RL$ circuit is:\n$$\\tau = \\frac{L}{R} = \\frac{2\\text{ H}}{10\\ \\Omega} = 0.2\\text{ s}$$\n\nStep 2: The current transient response is given by:\n$$i(t) = I_f + [i(0^+) - I_f] e^{-t/\\tau}$$\nWhere $I_f = \\frac{V}{R} = \\frac{50}{10} = 5\\text{ A}$, and $i(0^+) = 0\\text{ A}$.\n$$i(t) = 5(1 - e^{-t/0.2})\\text{ A}$$\n\nStep 3: At $t = 0.2\\text{ s}$:\n$$i(0.2) = 5(1 - e^{-1}) = 5(1 - 0.3679) = 5 \\times 0.6321 = 3.1605\\text{ A}$$\n\nAnswer is approximately 3.16 A.",
    source: "Original Standard Drill"
  },
  {
    id: "NET_Q3",
    subjectId: "networks",
    topicId: "net_ac_steady",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Medium",
    questionText: "A series RLC circuit has $R = 5\\ \\Omega$, $L = 20\\text{ mH}$, and $C = 2\\ \\mu\\text{F}$. What is the quality factor ($Q$-factor) of this circuit at resonance?",
    options: [
      { id: "A", text: "10" },
      { id: "B", text: "20" },
      { id: "C", text: "50" },
      { id: "D", text: "100" }
    ],
    correctAnswer: "B",
    explanation: "For a series RLC resonant circuit, the Quality factor $Q$ is given by:\n$$Q = \\frac{1}{R} \\sqrt{\\frac{L}{C}}$$\nSubstitute the given values:\n$$Q = \\frac{1}{5} \\sqrt{\\frac{20 \\times 10^{-3}}{2 \\times 10^{-6}}} = \\frac{1}{5} \\sqrt{10^4} = \\frac{100}{5} = 20$$\n\nCorrect option is B.",
    source: "Original Standard Drill"
  },
  {
    id: "NET_Q4",
    subjectId: "networks",
    topicId: "net_two_port",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Easy",
    questionText: "For a two-port network described by transmission parameters (ABCD parameters), the condition for the network to be reciprocal is:",
    options: [
      { id: "A", text: "$A = D$" },
      { id: "B", text: "$AD - BC = 1$" },
      { id: "C", text: "$AD - BC = 0$" },
      { id: "D", text: "$B = C$" }
    ],
    correctAnswer: "B",
    explanation: "For transmission (ABCD) parameters:\n1. Condition for Reciprocity: $AD - BC = 1$\n2. Condition for Symmetry: $A = D$\n\nThus, option B is correct.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 2. ELECTRONIC DEVICES (EDC)
  // =========================================================================
  {
    id: "EDC_Q1",
    subjectId: "edc",
    topicId: "edc_physics",
    questionType: "NAT",
    marks: 1,
    difficulty: "Easy",
    questionText: "In non-degenerate silicon at room temperature ($T = 300\\text{ K}$), the electron mobility is $\\mu_n = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s})$. Given the thermal voltage $V_t = kT/q = 26\\text{ mV}$, calculate the electron diffusion coefficient $D_n$ in $\\text{cm}^2/\\text{s}$. (Round off to 1 decimal place)",
    correctAnswer: 35.1,
    tolerance: 0.5,
    explanation: "According to the Einstein relation:\n$$\\frac{D_n}{\\mu_n} = V_t = \\frac{kT}{q}$$\n$$D_n = \\mu_n \\times V_t = 1350\\text{ cm}^2/(\\text{V}\\cdot\\text{s}) \\times 0.026\\text{ V} = 35.1\\text{ cm}^2/\\text{s}$$\n\nCorrect answer is 35.1 $\\text{cm}^2/\\text{s}$.",
    source: "Original Standard Drill"
  },
  {
    id: "EDC_Q2",
    subjectId: "edc",
    topicId: "edc_pn_junction",
    questionType: "MCQ",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "An abrupt silicon P-N junction diode has doping concentrations $N_A = 10^{17}\\text{ cm}^{-3}$ and $N_D = 10^{15}\\text{ cm}^{-3}$. Which of the following statements regarding the depletion region width is TRUE?",
    options: [
      { id: "A", text: "The depletion width extends equally into both P and N regions." },
      { id: "B", text: "The depletion layer extends predominantly into the lightly doped N region." },
      { id: "C", text: "The depletion layer extends predominantly into the heavily doped P region." },
      { id: "D", text: "The electric field is maximum at the metallurgical junction and zero everywhere else." }
    ],
    correctAnswer: "B",
    explanation: "From charge neutrality across the depletion layer:\n$$q N_A W_p = q N_D W_n \\implies \\frac{W_n}{W_p} = \\frac{N_A}{N_D}$$\nHere, $N_A = 10^{17}$ and $N_D = 10^{15}$, so $\\frac{W_n}{W_p} = \\frac{10^{17}}{10^{15}} = 100$.\nThus, $W_n = 100 W_p$. The depletion layer penetrates almost entirely into the lightly doped N-region ($p^+$-$n$ junction).\nOption B is correct.",
    source: "Original Standard Drill"
  },
  {
    id: "EDC_Q3",
    subjectId: "edc",
    topicId: "edc_mosfet",
    questionType: "MCQ",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "An n-channel MOSFET with threshold voltage $V_{th} = 1.0\\text{ V}$ has terminal voltages $V_S = 0\\text{ V}$, $V_G = 3.0\\text{ V}$, and $V_D = 4.0\\text{ V}$. In which operating region does this MOSFET operate?",
    options: [
      { id: "A", text: "Cutoff region" },
      { id: "B", text: "Linear (Triode) region" },
      { id: "C", text: "Saturation (Pinch-off) region" },
      { id: "D", text: "Subthreshold conduction region" }
    ],
    correctAnswer: "C",
    explanation: "Check operating conditions:\n1. $V_{GS} = V_G - V_S = 3.0 - 0 = 3.0\\text{ V} > V_{th}$ ($1.0\\text{ V}$), so channel is formed (NOT in cutoff).\n2. Drain-to-source overdrive voltage:\n$$V_{DS,sat} = V_{GS} - V_{th} = 3.0 - 1.0 = 2.0\\text{ V}$$\n3. Given $V_{DS} = V_D - V_S = 4.0\\text{ V}$.\nSince $V_{DS} (4.0\\text{ V}) \\ge V_{GS} - V_{th} (2.0\\text{ V})$, the channel is pinched off at the drain side.\nTherefore, the MOSFET operates in the SATURATION region.\nOption C is correct.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 3. ANALOG CIRCUITS
  // =========================================================================
  {
    id: "AN_Q1",
    subjectId: "analog",
    topicId: "an_opamp",
    questionType: "NAT",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "An ideal op-amp inverting amplifier has input resistance $R_1 = 2\\text{ k}\\Omega$ and feedback resistance $R_f = 20\\text{ k}\\Omega$. If the input voltage is $v_{in} = 0.5\\text{ V}$ and the op-amp is powered with supplies $\\pm 15\\text{ V}$, calculate the output voltage $v_{out}$ in Volts.",
    correctAnswer: -5.0,
    tolerance: 0.1,
    explanation: "For an ideal op-amp inverting amplifier with negative feedback:\n$$A_v = -\\frac{R_f}{R_1} = -\\frac{20\\text{ k}\\Omega}{2\\text{ k}\\Omega} = -10$$\nOutput voltage:\n$$v_{out} = A_v \\times v_{in} = -10 \\times 0.5\\text{ V} = -5.0\\text{ V}$$\nSince $-5\\text{ V}$ is well within the $\\pm 15\\text{ V}$ supply rails, no saturation occurs.\nAnswer is -5.0 V.",
    source: "Original Standard Drill"
  },
  {
    id: "AN_Q2",
    subjectId: "analog",
    topicId: "an_diodes",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Medium",
    questionText: "A Zener diode voltage regulator circuit has an unregulated DC input $V_s = 20\\text{ V}$, a series resistance $R_s = 200\\ \\Omega$, and a Zener breakdown voltage $V_Z = 10\\text{ V}$. If the load resistor is $R_L = 1\\text{ k}\\Omega$, what is the current flowing through the Zener diode ($I_Z$)?",
    options: [
      { id: "A", text: "50 mA" },
      { id: "B", text: "40 mA" },
      { id: "C", text: "10 mA" },
      { id: "D", text: "25 mA" }
    ],
    correctAnswer: "B",
    explanation: "Step 1: Check if Zener breaks down by finding open-circuit voltage across Zener:\n$$V_{open} = 20 \\times \\frac{1000}{1000 + 200} = 16.67\\text{ V} > 10\\text{ V}$$\nSo the Zener diode is operating in breakdown and holds $V_L = V_Z = 10\\text{ V}$.\n\nStep 2: Total source current $I_s$:\n$$I_s = \\frac{V_s - V_Z}{R_s} = \\frac{20 - 10}{200\\ \\Omega} = \\frac{10}{200} = 0.05\\text{ A} = 50\\text{ mA}$$\n\nStep 3: Load current $I_L$:\n$$I_L = \\frac{V_Z}{R_L} = \\frac{10\\text{ V}}{1000\\ \\Omega} = 10\\text{ mA}$$\n\nStep 4: Zener current $I_Z$:\n$$I_Z = I_s - I_L = 50\\text{ mA} - 10\\text{ mA} = 40\\text{ mA}$$\nOption B is correct.",
    source: "Original Standard Drill"
  },
  {
    id: "AN_Q3",
    subjectId: "analog",
    topicId: "an_feedback",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Medium",
    questionText: "In a negative feedback amplifier, which topology increases both input impedance and output impedance?",
    options: [
      { id: "A", text: "Voltage-Series (Series-Shunt)" },
      { id: "B", text: "Current-Series (Series-Series)" },
      { id: "C", text: "Voltage-Shunt (Shunt-Shunt)" },
      { id: "D", text: "Current-Shunt (Shunt-Series)" }
    ],
    correctAnswer: "B",
    explanation: "Rules for Feedback Impedance Modifications:\n- Series mixing at the input increases input impedance ($R_{if} = R_i(1+A\\beta)$).\n- Current sampling at the output increases output impedance ($R_{of} = R_o(1+A\\beta)$).\nTherefore, Current-Series (Series-Series) feedback increases BOTH input and output impedance.\nOption B is correct.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 4. DIGITAL CIRCUITS
  // =========================================================================
  {
    id: "DIG_Q1",
    subjectId: "digital",
    topicId: "dig_boolean",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Easy",
    questionText: "The Boolean expression $Y = A\\bar{B}C + AB\\bar{C} + ABC + A\\bar{B}\\bar{C}$ simplifies to:",
    options: [
      { id: "A", text: "$A$" },
      { id: "B", text: "$B$" },
      { id: "C", text: "$C$" },
      { id: "D", text: "$A + B + C$" }
    ],
    correctAnswer: "A",
    explanation: "Group common terms with Boolean algebra:\n$$Y = A(\\bar{B}C + AB\\bar{C} + BC + \\bar{B}\\bar{C}) = A[\\bar{B}(C + \\bar{C}) + B(C + \\bar{C})]$$\nSince $C + \\bar{C} = 1$:\n$$Y = A[\\bar{B}(1) + B(1)] = A[\\bar{B} + B] = A(1) = A$$\nOption A is correct.",
    source: "Original Standard Drill"
  },
  {
    id: "DIG_Q2",
    subjectId: "digital",
    topicId: "dig_sequential",
    questionType: "NAT",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "A 4-bit binary ripple counter uses flip-flops that each have a propagation delay of $t_{pd} = 15\\text{ ns}$. What is the maximum clock frequency in MHz at which the counter can operate reliably?",
    correctAnswer: 16.67,
    tolerance: 0.5,
    explanation: "In an $n$-bit asynchronous (ripple) counter, the clock pulse ripples through all $n$ flip-flops in series. Total delay before all outputs settle:\n$$T_{total} = n \\times t_{pd} = 4 \\times 15\\text{ ns} = 60\\text{ ns}$$\nFor reliable operation, the clock period $T_{clk}$ must satisfy:\n$$T_{clk} \\ge T_{total} = 60 \\times 10^{-9}\\text{ s}$$\nMaximum clock frequency:\n$$f_{max} = \\frac{1}{T_{total}} = \\frac{1}{60 \\times 10^{-9}\\text{ s}} = \\frac{10^9}{60} \\approx 16.67 \\times 10^6\\text{ Hz} = 16.67\\text{ MHz}$$\nAnswer is approximately 16.67 MHz.",
    source: "Original Standard Drill"
  },
  {
    id: "DIG_Q3",
    subjectId: "digital",
    topicId: "dig_combinational",
    questionType: "MCQ",
    marks: 2,
    difficulty: "Medium",
    questionText: "How many 2-to-1 multiplexers are required to construct a 16-to-1 multiplexer without any external logic gates?",
    options: [
      { id: "A", text: "8" },
      { id: "B", text: "15" },
      { id: "C", text: "16" },
      { id: "D", text: "31" }
    ],
    correctAnswer: "B",
    explanation: "Tree structure of 2-to-1 MUXes to build $2^N$-to-1 MUX:\n- Stage 1: $16 / 2 = 8$ MUXes\n- Stage 2: $8 / 2 = 4$ MUXes\n- Stage 3: $4 / 2 = 2$ MUXes\n- Stage 4: $2 / 2 = 1$ MUX\nTotal = $8 + 4 + 2 + 1 = 15$ MUXes.\nIn general, for $N$-to-1 using 2-to-1 MUX, total required is $N - 1 = 16 - 1 = 15$.\nOption B is correct.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 5. SIGNALS AND SYSTEMS
  // =========================================================================
  {
    id: "SIG_Q1",
    subjectId: "signals",
    topicId: "sig_basics",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Easy",
    questionText: "The continuous-time signal $x(t) = e^{-2t} u(t)$ is categorized as which type of signal?",
    options: [
      { id: "A", text: "Energy signal with finite energy" },
      { id: "B", text: "Power signal with non-zero average power" },
      { id: "C", text: "Neither energy nor power signal" },
      { id: "D", text: "Both energy and power signal" }
    ],
    correctAnswer: "A",
    explanation: "Compute the total signal energy $E$:\n$$E = \\int_{-\\infty}^{\\infty} |x(t)|^2 dt = \\int_{0}^{\\infty} (e^{-2t})^2 dt = \\int_{0}^{\\infty} e^{-4t} dt = \\left[ \\frac{e^{-4t}}{-4} \\right]_0^\\infty = 0 - \\left(-\\frac{1}{4}\\right) = 0.25\\text{ Joules}$$\nSince $0 < E < \\infty$ and its average power $P = 0$, $x(t)$ is an ENERGY SIGNAL.\nOption A is correct.",
    source: "Original Standard Drill"
  },
  {
    id: "SIG_Q2",
    subjectId: "signals",
    topicId: "sig_ztrans",
    questionType: "NAT",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "A continuous-time bandlimited signal $x(t)$ has highest frequency component $f_m = 4\\text{ kHz}$. According to the Nyquist Sampling Theorem, what is the minimum sampling rate (Nyquist Rate) in samples per second (Hz)?",
    correctAnswer: 8000,
    tolerance: 0,
    explanation: "By the Nyquist Sampling Theorem, to avoid aliasing and allow exact reconstruction of a continuous signal bandlimited to $f_m$, the minimum sampling frequency $f_s$ must be:\n$$f_s \\ge 2 f_m = 2 \\times 4000\\text{ Hz} = 8000\\text{ Hz}$$\nNyquist rate is 8000 Hz.",
    source: "Original Standard Drill"
  },
  {
    id: "SIG_Q3",
    subjectId: "signals",
    topicId: "sig_laplace",
    questionType: "MCQ",
    marks: 2,
    difficulty: "Medium",
    questionText: "The bilateral Laplace transform of $x(t) = -e^{-3t} u(-t)$ is $\\frac{1}{s+3}$. What is the Region of Convergence (ROC)?",
    options: [
      { id: "A", text: "$\\text{Re}(s) > -3$" },
      { id: "B", text: "$\\text{Re}(s) < -3$" },
      { id: "C", text: "$-3 < \\text{Re}(s) < 3$" },
      { id: "D", text: "Entire $s$-plane except $s = -3$" }
    ],
    correctAnswer: "B",
    explanation: "For a left-sided exponential signal $x(t) = -e^{-a t} u(-t)$, the ROC is of the form $\\text{Re}(s) < -a$.\nHere $a = 3$, so the ROC is $\\text{Re}(s) < -3$ (to the left of the vertical line through $s = -3$).\nOption B is correct.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 6. CONTROL SYSTEMS
  // =========================================================================
  {
    id: "CS_Q1",
    subjectId: "control",
    topicId: "cs_time_response",
    questionType: "NAT",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "A second-order unity negative feedback system has closed-loop transfer function $T(s) = \\frac{25}{s^2 + 6s + 25}$. Calculate the percentage peak overshoot (% $M_p$) of the system for a unit step input. (Round off to 1 decimal place)",
    correctAnswer: 9.5,
    tolerance: 0.5,
    explanation: "Standard form of second order system:\n$$T(s) = \\frac{\\omega_n^2}{s^2 + 2\\zeta \\omega_n s + \\omega_n^2}$$\nComparing terms:\n$$\\omega_n^2 = 25 \\implies \\omega_n = 5\\text{ rad/s}$$\n$$2\\zeta \\omega_n = 6 \\implies 2\\zeta(5) = 6 \\implies \\zeta = 0.6$$\n\nPercentage Peak Overshoot formula:\n$$\\% M_p = e^{-\\frac{\\pi \\zeta}{\\sqrt{1 - \\zeta^2}}} \\times 100\\%$$\nSubstitute $\\zeta = 0.6$:\n$$\\sqrt{1 - \\zeta^2} = \\sqrt{1 - 0.36} = 0.8$$\n$$\\frac{\\pi \\zeta}{\\sqrt{1 - \\zeta^2}} = \\frac{3.14159 \\times 0.6}{0.8} = 2.3562$$\n$$\\% M_p = e^{-2.3562} \\times 100 = 0.0948 \\times 100 \\approx 9.5\\%$$\nAnswer is 9.5%.",
    source: "Original Standard Drill"
  },
  {
    id: "CS_Q2",
    subjectId: "control",
    topicId: "cs_stability",
    questionType: "MCQ",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "The characteristic equation of a feedback control system is given by $s^3 + 3s^2 + 3s + 1 + K = 0$. For the system to remain stable, the gain $K$ must satisfy:",
    options: [
      { id: "A", text: "$0 < K < 8$" },
      { id: "B", text: "$-1 < K < 8$" },
      { id: "C", text: "$K > 8$" },
      { id: "D", text: "$K > -1$" }
    ],
    correctAnswer: "B",
    explanation: "Construct Routh array for $s^3 + 3s^2 + 3s + (1+K) = 0$:\n\n$s^3$ | 1       3\n$s^2$ | 3       1+K\n$s^1$ | $\\frac{3(3) - (1+K)}{3} = \\frac{8 - K}{3}$\n$s^0$ | $1+K$\n\nFor stability, all coefficients in column 1 must be strictly positive:\n1. $\\frac{8 - K}{3} > 0 \\implies 8 - K > 0 \\implies K < 8$\n2. $1 + K > 0 \\implies K > -1$\n\nCombining both conditions: $-1 < K < 8$.\nOption B is correct.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 7. COMMUNICATIONS
  // =========================================================================
  {
    id: "COMM_Q1",
    subjectId: "communications",
    topicId: "comm_analog",
    questionType: "NAT",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "A standard AM transmitter radiates $10\\text{ kW}$ of total power when unmodulated. When modulated sinusoidally with modulation index $\\mu = 0.8$, calculate the new total radiated power $P_t$ in kW. (Round off to 1 decimal place)",
    correctAnswer: 13.2,
    tolerance: 0.1,
    explanation: "Total power in standard amplitude modulation (AM):\n$$P_t = P_c \\left(1 + \\frac{\\mu^2}{2}\\right)$$\nGiven $P_c = 10\\text{ kW}$ and $\\mu = 0.8$:\n$$\\frac{\\mu^2}{2} = \\frac{0.64}{2} = 0.32$$\n$$P_t = 10 \\times (1 + 0.32) = 10 \\times 1.32 = 13.2\\text{ kW}$$\nAnswer is 13.2 kW.",
    source: "Original Standard Drill"
  },
  {
    id: "COMM_Q2",
    subjectId: "communications",
    topicId: "comm_digital",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Medium",
    questionText: "Which digital modulation scheme offers the highest power efficiency (lowest required $E_b/N_0$ for a given bit error probability)?",
    options: [
      { id: "A", text: "Binary Amplitude Shift Keying (BASK / OOK)" },
      { id: "B", text: "Binary Phase Shift Keying (BPSK)" },
      { id: "C", text: "16-QAM" },
      { id: "D", text: "Non-coherent BFSK" }
    ],
    correctAnswer: "B",
    explanation: "Coherent BPSK (and QPSK) provides antipodal signaling with euclidean distance $d = 2\\sqrt{E_b}$, yielding the lowest bit error rate $P_b = Q\\left(\\sqrt{\\frac{2E_b}{N_0}}\\right)$ among binary modulation schemes. Hence, it is the most power-efficient.\nOption B is correct.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 8. ELECTROMAGNETICS (EMFT)
  // =========================================================================
  {
    id: "EMFT_Q1",
    subjectId: "emft",
    topicId: "emft_tlines",
    questionType: "NAT",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "A lossless transmission line with characteristic impedance $Z_0 = 50\\ \\Omega$ is terminated in a pure resistive load $R_L = 150\\ \\Omega$. Calculate the Voltage Standing Wave Ratio (VSWR) on the line.",
    correctAnswer: 3.0,
    tolerance: 0.05,
    explanation: "Step 1: Compute reflection coefficient $\\Gamma$ at the load:\n$$\\Gamma = \\frac{R_L - Z_0}{R_L + Z_0} = \\frac{150 - 50}{150 + 50} = \\frac{100}{200} = 0.5$$\n\nStep 2: Calculate VSWR ($S$):\n$$S = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|} = \\frac{1 + 0.5}{1 - 0.5} = \\frac{1.5}{0.5} = 3.0$$\nVSWR is 3.0.",
    source: "Original Standard Drill"
  },
  {
    id: "EMFT_Q2",
    subjectId: "emft",
    topicId: "emft_waves",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Easy",
    questionText: "The intrinsic impedance (wave impedance $\\eta$) of free space is approximately equal to:",
    options: [
      { id: "A", text: "$50\\ \\Omega$" },
      { id: "B", text: "$73\\ \\Omega$" },
      { id: "C", text: "$120\\pi\\ \\Omega\\ (\\approx 377\\ \\Omega)$" },
      { id: "D", text: "$300\\ \\Omega$" }
    ],
    correctAnswer: "C",
    explanation: "The intrinsic impedance of free space is given by:\n$$\\eta_0 = \\sqrt{\\frac{\\mu_0}{\\varepsilon_0}} = \\sqrt{\\frac{4\\pi \\times 10^{-7}}{8.854 \\times 10^{-12}}} \\approx 120\\pi\\ \\Omega \\approx 376.73\\ \\Omega \\approx 377\\ \\Omega$$\nOption C is correct.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 9. ENGINEERING MATHEMATICS
  // =========================================================================
  {
    id: "EM_Q1",
    subjectId: "eng_math",
    topicId: "em_linear_algebra",
    questionType: "MCQ",
    marks: 2,
    difficulty: "GATE Standard",
    questionText: "For the matrix $M = \\begin{pmatrix} 4 & 2 \\\\ 2 & 1 \\end{pmatrix}$, what are the eigenvalues?",
    options: [
      { id: "A", text: "$\\lambda = 0$ and $\\lambda = 5$" },
      { id: "B", text: "$\\lambda = 2$ and $\\lambda = 3$" },
      { id: "C", text: "$\\lambda = 1$ and $\\lambda = 4$" },
      { id: "D", text: "$\\lambda = 0$ and $\\lambda = 4$" }
    ],
    correctAnswer: "A",
    explanation: "Properties of Eigenvalues:\n1. $\\text{Trace}(M) = \\lambda_1 + \\lambda_2 = 4 + 1 = 5$\n2. $\\text{Determinant}(M) = \\lambda_1 \\times \\lambda_2 = (4)(1) - (2)(2) = 4 - 4 = 0$\n\nSince the product of eigenvalues is 0 and sum is 5, the eigenvalues are $\\lambda = 0$ and $\\lambda = 5$.\nOption A is correct.",
    source: "Original Standard Drill"
  },
  {
    id: "EM_Q2",
    subjectId: "eng_math",
    topicId: "em_probability",
    questionType: "NAT",
    marks: 1,
    difficulty: "Medium",
    questionText: "Two fair six-faced dice are rolled simultaneously. What is the probability of obtaining a sum equal to 7? (Give answer as a decimal rounded off to 3 decimal places)",
    correctAnswer: 0.167,
    tolerance: 0.01,
    explanation: "Total possible outcomes when rolling 2 dice = $6 \\times 6 = 36$.\nOutcomes giving sum = 7:\n(1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1) $\\implies$ 6 favorable outcomes.\n$$P(\\text{Sum} = 7) = \\frac{6}{36} = \\frac{1}{6} \\approx 0.1667$$\nAnswer is 0.167.",
    source: "Original Standard Drill"
  },

  // =========================================================================
  // 10. GENERAL APTITUDE
  // =========================================================================
  {
    id: "GA_Q1",
    subjectId: "general_aptitude",
    topicId: "ga_quantitative",
    questionType: "NAT",
    marks: 1,
    difficulty: "Easy",
    questionText: "A train traveling at a constant speed of $72\\text{ km/h}$ takes 20 seconds to cross a telegraph post beside the tracks. What is the length of the train in meters?",
    correctAnswer: 400,
    tolerance: 0,
    explanation: "Step 1: Convert speed from km/h to m/s:\n$$v = 72 \\times \\frac{5}{18} = 4 \\times 5 = 20\\text{ m/s}$$\n\nStep 2: Distance covered to pass a point object is equal to the length of the train:\n$$L = \\text{Speed} \\times \\text{Time} = 20\\text{ m/s} \\times 20\\text{ s} = 400\\text{ meters}$$\nAnswer is 400 meters.",
    source: "Original Standard Drill"
  },
  {
    id: "GA_Q2",
    subjectId: "general_aptitude",
    topicId: "ga_verbal",
    questionType: "MCQ",
    marks: 1,
    difficulty: "Easy",
    questionText: "Choose the word that is most nearly opposite in meaning to the word **EPHEMERAL**:",
    options: [
      { id: "A", text: "Transient" },
      { id: "B", text: "Permanent" },
      { id: "C", text: "Fleeting" },
      { id: "D", text: "Momentary" }
    ],
    correctAnswer: "B",
    explanation: "'Ephemeral' means lasting for a very short time; fleeting or transient. Its direct antonym is 'Permanent' or everlasting.\nOption B is correct.",
    source: "Original Standard Drill"
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { GATE_QUESTIONS };
}
