/**
 * GATE ECE Learning Hub - Sample Practice Question Seed Data
 * Clearly labeled practice drill questions for engineering development and testing.
 * IMPORTANT: These are clearly labeled sample practice questions, NOT presented as official past GATE papers.
 */

const QUESTIONS_SEED = [
  // ---------------------------------------------------------------------------
  // 1. NETWORK THEORY (networks)
  // ---------------------------------------------------------------------------
  {
    id: "NET_SAMPLE_01",
    subject_id: "networks",
    topic: "Network Theorems",
    question_text: "In a linear resistive DC network, when a variable load resistor R_L is connected across terminals A and B, the open-circuit voltage is measured as V_th = 24 V. When the terminals are short-circuited, the short-circuit current is I_sc = 4 A. What is the maximum power that can be transferred to R_L?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "24 W" },
      { id: "B", text: "48 W" },
      { id: "C", text: "96 W" },
      { id: "D", text: "12 W" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Step 1: Calculate Thevenin resistance R_th = V_th / I_sc = 24 V / 4 A = 6 Ohms.\nStep 2: By the Maximum Power Transfer Theorem, maximum power is delivered when R_L = R_th = 6 Ohms.\nStep 3: P_max = (V_th)^2 / (4 * R_th) = (24)^2 / (4 * 6) = 576 / 24 = 24 W.\nTherefore, the correct answer is Option A (24 W).",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "NET_SAMPLE_02",
    subject_id: "networks",
    topic: "AC Resonant Circuits",
    question_text: "A series RLC circuit has resistance R = 5 Ohms, inductance L = 20 mH, and capacitance C = 2 microfarads. What is the quality factor (Q-factor) of this circuit at resonance?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "10" },
      { id: "B", text: "20" },
      { id: "C", text: "50" },
      { id: "D", text: "100" }
    ]),
    correct_answer: "B",
    tolerance: null,
    explanation: "For a series RLC resonant circuit, the Quality factor is Q = (1 / R) * sqrt(L / C).\nSubstitute the given values:\nQ = (1 / 5) * sqrt((20 * 10^-3) / (2 * 10^-6)) = (1 / 5) * sqrt(10,000) = (1 / 5) * 100 = 20.\nTherefore, Option B is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "NET_SAMPLE_03",
    subject_id: "networks",
    topic: "Two-Port Networks",
    question_text: "For a two-port network described by transmission parameters (ABCD parameters), which of the following is the necessary and sufficient condition for the network to be reciprocal?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "A = D" },
      { id: "B", text: "AD - BC = 1" },
      { id: "C", text: "AD - BC = 0" },
      { id: "D", text: "B = C" }
    ]),
    correct_answer: "B",
    tolerance: null,
    explanation: "For transmission (ABCD) parameters:\n1. Condition for Reciprocity: AD - BC = 1.\n2. Condition for Symmetry: A = D.\nTherefore, Option B is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 2. ENGINEERING MATHEMATICS (eng_math)
  // ---------------------------------------------------------------------------
  {
    id: "MATH_SAMPLE_01",
    subject_id: "eng_math",
    topic: "Linear Algebra",
    question_text: "Consider a 3x3 real symmetric matrix A whose eigenvalues are 2, 3, and 5. What is the determinant of the matrix (A^2 + 2I), where I is the 3x3 identity matrix?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "1782" },
      { id: "B", text: "2376" },
      { id: "C", text: "891" },
      { id: "D", text: "1188" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "If lambda is an eigenvalue of matrix A, then (lambda^2 + 2) is an eigenvalue of (A^2 + 2I).\nFor lambda_1 = 2: 2^2 + 2 = 6.\nFor lambda_2 = 3: 3^2 + 2 = 11.\nFor lambda_3 = 5: 5^2 + 2 = 27.\nThe determinant is the product of its eigenvalues:\ndet(A^2 + 2I) = 6 * 11 * 27 = 1,782.\nTherefore, Option A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "MATH_SAMPLE_02",
    subject_id: "eng_math",
    topic: "Differential Equations",
    question_text: "What is the integrating factor (I.F.) for the linear first-order differential equation: (dy / dx) + (2x / (1 + x^2)) * y = x^3?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "1 + x^2" },
      { id: "B", text: "ln(1 + x^2)" },
      { id: "C", text: "e^(1 + x^2)" },
      { id: "D", text: "1 / (1 + x^2)" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "The equation has standard form dy/dx + P(x)y = Q(x), where P(x) = 2x / (1 + x^2).\nIntegral of P(x) dx = integral(2x / (1 + x^2) dx) = ln(1 + x^2).\nIntegrating Factor = e^(integral P(x) dx) = e^(ln(1 + x^2)) = 1 + x^2.\nTherefore, Option A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "MATH_SAMPLE_03",
    subject_id: "eng_math",
    topic: "Probability & Statistics",
    question_text: "A fair six-sided die is rolled twice independently. What is the probability that the sum of the numbers obtained is greater than or equal to 10?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "1/6" },
      { id: "B", text: "1/4" },
      { id: "C", text: "5/36" },
      { id: "D", text: "1/12" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Total outcomes = 6 * 6 = 36.\nOutcomes with sum >= 10:\nSum = 10: (4,6), (5,5), (6,4) -> 3 outcomes.\nSum = 11: (5,6), (6,5) -> 2 outcomes.\nSum = 12: (6,6) -> 1 outcome.\nTotal favorable outcomes = 3 + 2 + 1 = 6.\nProbability = 6 / 36 = 1/6.\nTherefore, Option A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 3. DIGITAL CIRCUITS (digital)
  // ---------------------------------------------------------------------------
  {
    id: "DIG_SAMPLE_01",
    subject_id: "digital",
    topic: "Sequential Circuits",
    question_text: "What is the minimum number of flip-flops required to construct a synchronous MOD-25 counter?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "4" },
      { id: "B", text: "5" },
      { id: "C", text: "6" },
      { id: "D", text: "25" }
    ]),
    correct_answer: "B",
    tolerance: null,
    explanation: "To count up to MOD-N, the number of flip-flops n must satisfy: 2^(n-1) < N <= 2^n.\nHere N = 25.\nFor n = 4, 2^4 = 16 < 25 (insufficient).\nFor n = 5, 2^5 = 32 >= 25 (sufficient).\nTherefore, minimum 5 flip-flops are required. Correct option is B.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "DIG_SAMPLE_02",
    subject_id: "digital",
    topic: "Combinational Circuits",
    question_text: "A 4-to-1 multiplexer has select lines S1 (MSB) and S0 (LSB). When inputs I0 = 1, I1 = 0, I2 = 0, and I3 = 1 are applied, which boolean logic function does the output Y represent with respect to inputs S1 and S0?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "Y = S1 XOR S0" },
      { id: "B", text: "Y = S1 XNOR S0" },
      { id: "C", text: "Y = S1 AND S0" },
      { id: "D", text: "Y = S1 NAND S0" }
    ]),
    correct_answer: "B",
    tolerance: null,
    explanation: "Output equation for 4:1 MUX is Y = (S1' S0' I0) + (S1' S0 I1) + (S1 S0' I2) + (S1 S0 I3).\nSubstitute given input values:\nY = (S1' S0' * 1) + 0 + 0 + (S1 S0 * 1) = S1' S0' + S1 S0.\nThis is the definition of the XNOR logic gate: Y = S1 XNOR S0.\nTherefore, Option B is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "DIG_SAMPLE_03",
    subject_id: "digital",
    topic: "Data Converters",
    question_text: "An 8-bit Successive Approximation Register (SAR) Analog-to-Digital Converter has a reference voltage of V_ref = 5.12 V. What is the resolution (step size) of this ADC?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "10 mV" },
      { id: "B", text: "20 mV" },
      { id: "C", text: "40 mV" },
      { id: "D", text: "50 mV" }
    ]),
    correct_answer: "B",
    tolerance: null,
    explanation: "Resolution = V_ref / 2^n.\nHere n = 8 bits, so 2^8 = 256 steps.\nResolution = 5.12 V / 256 = 0.020 V = 20 mV.\nTherefore, Option B is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 4. SIGNALS AND SYSTEMS (signals)
  // ---------------------------------------------------------------------------
  {
    id: "SIG_SAMPLE_01",
    subject_id: "signals",
    topic: "LTI Systems & Convolution",
    question_text: "The impulse response of a continuous-time LTI system is given by h(t) = e^(-2t) * u(t). What is the step response s(t) of this system for t >= 0?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "0.5 * (1 - e^(-2t)) * u(t)" },
      { id: "B", text: "(1 - e^(-2t)) * u(t)" },
      { id: "C", text: "2 * (1 - e^(-2t)) * u(t)" },
      { id: "D", text: "e^(-2t) * u(t)" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "The step response s(t) is the integral of the impulse response h(tau) from 0 to t:\ns(t) = integral_0^t e^(-2*tau) d(tau) = [ -0.5 * e^(-2*tau) ]_0^t = -0.5 * e^(-2t) - (-0.5 * 1) = 0.5 * (1 - e^(-2t)).\nTherefore, Option A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "SIG_SAMPLE_02",
    subject_id: "signals",
    topic: "Signal Classifications",
    question_text: "A signal x(t) = cos(100*pi*t) + sin(250*pi*t) is given. What is the fundamental period T_0 of x(t)?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "0.04 s" },
      { id: "B", text: "0.02 s" },
      { id: "C", text: "0.08 s" },
      { id: "D", text: "0.01 s" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Omega_1 = 100*pi => T_1 = 2*pi / (100*pi) = 1/50 = 2/100 s.\nOmega_2 = 250*pi => T_2 = 2*pi / (250*pi) = 2/250 = 1/125 s.\nT_1 / T_2 = (1/50) / (2/250) = (1/50) * (125) = 2.5 = 5/2 (rational, hence periodic).\nFundamental period T_0 = 2 * T_1 = 5 * T_2 = 2 * (1/50) = 0.04 s.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "SIG_SAMPLE_03",
    subject_id: "signals",
    topic: "Laplace Transform",
    question_text: "A causal continuous-time LTI system has transfer function H(s) = (s + 2) / (s^2 + 3s + 2). What is the region of convergence (ROC) of H(s)?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "Re(s) > -1" },
      { id: "B", text: "Re(s) > -2" },
      { id: "C", text: "-2 < Re(s) < -1" },
      { id: "D", text: "Re(s) < -2" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Factorize the denominator: s^2 + 3s + 2 = (s + 1)(s + 2).\nNotice the pole-zero cancellation at s = -2, yielding H(s) = 1 / (s + 1) with a single pole at s = -1.\nFor a causal system, the ROC is to the right of the rightmost pole.\nHence, ROC is Re(s) > -1.\nTherefore, Option A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 5. CONTROL SYSTEMS (control)
  // ---------------------------------------------------------------------------
  {
    id: "CTRL_SAMPLE_01",
    subject_id: "control",
    topic: "Stability & Routh-Hurwitz",
    question_text: "The characteristic equation of a closed-loop system is given by s^3 + 3s^2 + 3s + 1 + K = 0. According to the Routh-Hurwitz stability criterion, for the system to remain stable, what is the valid range of gain K?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "-1 < K < 8" },
      { id: "B", text: "0 < K < 8" },
      { id: "C", text: "K > 8" },
      { id: "D", text: "-1 < K < 9" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Construct the Routh array for s^3 + 3s^2 + 3s + (1 + K) = 0:\nRow s^3: 1, 3\nRow s^2: 3, 1+K\nRow s^1: [3(3) - 1(1+K)] / 3 = (9 - 1 - K) / 3 = (8 - K) / 3\nRow s^0: 1 + K\nFor stability, all first column elements must be positive:\n1) (8 - K) / 3 > 0 ==> K < 8\n2) 1 + K > 0 ==> K > -1\nCombining both gives: -1 < K < 8.\nTherefore, Option A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "CTRL_SAMPLE_02",
    subject_id: "control",
    topic: "Time Domain Analysis",
    question_text: "For a unity negative feedback control system with open loop transfer function G(s) = 100 / (s*(s + 5)), what is the steady-state error e_ss for a unit step input r(t) = u(t)?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "0" },
      { id: "B", text: "0.05" },
      { id: "C", text: "0.2" },
      { id: "D", text: "Infinity" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "The open loop transfer function G(s) has one pole at the origin (s = 0), so this is a Type-1 system.\nPosition error constant K_p = lim_{s->0} G(s) = lim_{s->0} [100 / (s*(s+5))] = Infinity.\nSteady state error for unit step input = 1 / (1 + K_p) = 1 / (1 + Infinity) = 0.\nTherefore, Option A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "CTRL_SAMPLE_03",
    subject_id: "control",
    topic: "Transient Response",
    question_text: "A second-order closed-loop system has damping ratio zeta = 0.5 and natural frequency omega_n = 10 rad/s. What is the peak time t_p of the step response?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "0.363 s" },
      { id: "B", text: "0.314 s" },
      { id: "C", text: "0.628 s" },
      { id: "D", text: "0.181 s" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Damped frequency omega_d = omega_n * sqrt(1 - zeta^2) = 10 * sqrt(1 - 0.25) = 10 * sqrt(0.75) = 10 * 0.866 = 8.66 rad/s.\nPeak time t_p = pi / omega_d = 3.1416 / 8.66 = 0.3628 s = 0.363 s.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 6. ELECTRONIC DEVICES (edc)
  // ---------------------------------------------------------------------------
  {
    id: "EDC_SAMPLE_01",
    subject_id: "edc",
    topic: "Semiconductor Physics",
    question_text: "In silicon at room temperature (T = 300 K), the electron mobility is mu_n = 1350 cm^2/(V*s). Given thermal voltage V_t = kT/q = 26 mV, what is the electron diffusion coefficient D_n in cm^2/s according to Einstein relation?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "35.1 cm^2/s" },
      { id: "B", text: "51.9 cm^2/s" },
      { id: "C", text: "26.0 cm^2/s" },
      { id: "D", text: "13.5 cm^2/s" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Einstein's relation states: D_n / mu_n = V_t = kT / q.\nTherefore D_n = mu_n * V_t = 1350 cm^2/(V*s) * 0.026 V = 35.1 cm^2/s.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "EDC_SAMPLE_02",
    subject_id: "edc",
    topic: "P-N Junction",
    question_text: "An abrupt silicon P-N junction has acceptor doping N_A = 10^17 cm^-3 and donor doping N_D = 10^16 cm^-3. Given intrinsic concentration n_i = 10^10 cm^-3 and V_t = 26 mV, what is the built-in potential V_bi?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "0.779 V" },
      { id: "B", text: "0.624 V" },
      { id: "C", text: "0.892 V" },
      { id: "D", text: "0.550 V" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Built-in potential V_bi = V_t * ln( (N_A * N_D) / (n_i^2) ).\nSubstitute values: V_bi = 0.026 * ln( (10^17 * 10^16) / 10^20 ) = 0.026 * ln(10^13) = 0.026 * 13 * ln(10) = 0.026 * 13 * 2.3026 = 0.7783 V = 0.779 V.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "EDC_SAMPLE_03",
    subject_id: "edc",
    topic: "MOSFET Physics",
    question_text: "An n-channel MOSFET with threshold voltage V_th = 0.8 V is operated with gate-to-source voltage V_GS = 2.5 V and drain-to-source voltage V_DS = 3.0 V. In which region of operation is this MOSFET biased?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "Saturation (Pinch-off) Region" },
      { id: "B", text: "Linear (Triode) Region" },
      { id: "C", text: "Cut-off Region" },
      { id: "D", text: "Subthreshold Region" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Step 1: Check V_GS vs V_th: V_GS = 2.5 V > V_th = 0.8 V (Channel is inverted / ON).\nStep 2: Overdrive voltage V_ov = V_GS - V_th = 2.5 - 0.8 = 1.7 V.\nStep 3: Compare V_DS with V_ov: V_DS = 3.0 V >= V_ov = 1.7 V.\nSince V_DS >= V_GS - V_th, the channel is pinched off at the drain end, placing the device in Saturation.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 7. ANALOG CIRCUITS (analog)
  // ---------------------------------------------------------------------------
  {
    id: "AN_SAMPLE_01",
    subject_id: "analog",
    topic: "Operational Amplifiers",
    question_text: "In an ideal inverting operational amplifier circuit, input resistor R1 = 10 kOhms and feedback resistor Rf = 100 kOhms. What is the closed-loop voltage gain A_v = V_out / V_in?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "-10" },
      { id: "B", text: "+10" },
      { id: "C", text: "-11" },
      { id: "D", text: "+11" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "For an ideal inverting op-amp configuration with virtual ground at the inverting node:\nA_v = - (Rf / R1) = - (100 kOhms / 10 kOhms) = -10.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "AN_SAMPLE_02",
    subject_id: "analog",
    topic: "Diode Circuits",
    question_text: "A 6.8 V Zener diode with zero incremental resistance maintains regulation with a series resistor R_s = 200 Ohms connected to an unregulated DC supply V_in = 12 V. What is the Zener current I_Z when no load (open circuit) is connected?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "26 mA" },
      { id: "B", text: "34 mA" },
      { id: "C", text: "60 mA" },
      { id: "D", text: "18 mA" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Under no-load conditions (I_L = 0), all current passing through R_s flows through the Zener diode.\nI_Z = (V_in - V_Z) / R_s = (12 V - 6.8 V) / 200 Ohms = 5.2 V / 200 Ohms = 0.026 A = 26 mA.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "AN_SAMPLE_03",
    subject_id: "analog",
    topic: "Transistor Amplifiers",
    question_text: "A BJT Common Emitter amplifier without emitter degeneration has transconductance g_m = 40 mA/V and collector load resistance R_C = 2.5 kOhms. Neglecting Early effect (r_o = Infinity), what is the small-signal midband voltage gain A_v?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "-100" },
      { id: "B", text: "+100" },
      { id: "C", text: "-40" },
      { id: "D", text: "-250" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "For a simple common emitter amplifier:\nA_v = - g_m * R_C = - (40 * 10^-3 A/V) * (2500 Ohms) = - 100.\nThe negative sign indicates a 180-degree phase shift between input and output.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 8. COMMUNICATIONS (communications)
  // ---------------------------------------------------------------------------
  {
    id: "COMM_SAMPLE_01",
    subject_id: "communications",
    topic: "Analog Communications",
    question_text: "An amplitude modulated (AM) signal is generated with carrier power P_c = 1000 W. When sinusoidal modulation is applied with a modulation index of mu = 0.8, what is the total transmitted power P_t?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "1320 W" },
      { id: "B", text: "1640 W" },
      { id: "C", text: "1800 W" },
      { id: "D", text: "1200 W" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "The total transmitted power in standard AM is: P_t = P_c * (1 + (mu^2 / 2)).\nSubstitute values: P_t = 1000 * (1 + (0.64 / 2)) = 1000 * (1 + 0.32) = 1000 * 1.32 = 1320 W.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "COMM_SAMPLE_02",
    subject_id: "communications",
    topic: "Frequency Modulation",
    question_text: "A frequency modulated (FM) signal has frequency deviation Delta_f = 75 kHz and modulating signal frequency f_m = 15 kHz. According to Carson's rule, what is the transmission bandwidth of this FM signal?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "180 kHz" },
      { id: "B", text: "150 kHz" },
      { id: "C", text: "90 kHz" },
      { id: "D", text: "210 kHz" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Carson's Rule gives bandwidth: BW = 2 * (Delta_f + f_m).\nBW = 2 * (75 kHz + 15 kHz) = 2 * 90 kHz = 180 kHz.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "COMM_SAMPLE_03",
    subject_id: "communications",
    topic: "Information Theory",
    question_text: "A communication channel has a bandwidth of B = 4 kHz and a signal-to-noise ratio SNR = 15 (linear scale). According to Shannon's Channel Capacity theorem, what is the theoretical channel capacity C in kbps?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "16 kbps" },
      { id: "B", text: "32 kbps" },
      { id: "C", text: "60 kbps" },
      { id: "D", text: "8 kbps" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Shannon's capacity formula is C = B * log_2(1 + SNR).\nHere B = 4000 Hz, SNR = 15.\n1 + SNR = 1 + 15 = 16 = 2^4.\nlog_2(16) = 4.\nC = 4000 * 4 = 16,000 bps = 16 kbps.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 9. ELECTROMAGNETICS (emft)
  // ---------------------------------------------------------------------------
  {
    id: "EMFT_SAMPLE_01",
    subject_id: "emft",
    topic: "Uniform Plane Waves",
    question_text: "What is the intrinsic impedance eta_0 of free space (vacuum) for uniform plane waves?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "120*pi Ohms (approx. 377 Ohms)" },
      { id: "B", text: "50 Ohms" },
      { id: "C", text: "75 Ohms" },
      { id: "D", text: "300 Ohms" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Intrinsic impedance of free space eta_0 = sqrt(mu_0 / epsilon_0).\nWith mu_0 = 4*pi*10^-7 H/m and epsilon_0 = 8.854*10^-12 F/m:\neta_0 = 120*pi Ohms = approx. 376.73 Ohms = 377 Ohms.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "EMFT_SAMPLE_02",
    subject_id: "emft",
    topic: "Transmission Lines",
    question_text: "A lossless 50 Ohm transmission line is terminated in a load impedance Z_L = 150 Ohms. What is the Voltage Standing Wave Ratio (VSWR) on the line?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "3.0" },
      { id: "B", text: "2.0" },
      { id: "C", text: "1.5" },
      { id: "D", text: "0.5" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Reflection coefficient Gamma = (Z_L - Z_0) / (Z_L + Z_0) = (150 - 50) / (150 + 50) = 100 / 200 = 0.5.\nVSWR = (1 + |Gamma|) / (1 - |Gamma|) = (1 + 0.5) / (1 - 0.5) = 1.5 / 0.5 = 3.0.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "EMFT_SAMPLE_03",
    subject_id: "emft",
    topic: "Skin Depth & Wave Propagation",
    question_text: "For a good conductor with conductivity sigma and permeability mu, when the operating frequency is increased by a factor of 4, how does the skin depth delta change?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "Decreases to 1/2 of its original value" },
      { id: "B", text: "Increases by a factor of 2" },
      { id: "C", text: "Decreases to 1/4 of its original value" },
      { id: "D", text: "Remains unchanged" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Skin depth delta in a good conductor is given by delta = 1 / sqrt(pi * f * mu * sigma).\nSkin depth is inversely proportional to the square root of frequency: delta proportional to 1 / sqrt(f).\nWhen f is increased by 4, sqrt(4) = 2, so delta decreases by a factor of 2 (i.e. halved).\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },

  // ---------------------------------------------------------------------------
  // 10. GENERAL APTITUDE (general_aptitude)
  // ---------------------------------------------------------------------------
  {
    id: "GA_SAMPLE_01",
    subject_id: "general_aptitude",
    topic: "Quantitative Aptitude",
    question_text: "Pipe A can fill a tank in 6 hours and Pipe B can fill the same tank in 12 hours. If both pipes are opened simultaneously, how many hours will it take to fill the tank completely?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Easy",
    options: JSON.stringify([
      { id: "A", text: "4 hours" },
      { id: "B", text: "3 hours" },
      { id: "C", text: "9 hours" },
      { id: "D", text: "5 hours" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Work done by Pipe A in 1 hour = 1/6.\nWork done by Pipe B in 1 hour = 1/12.\nCombined work in 1 hour = 1/6 + 1/12 = 3/12 = 1/4.\nTherefore, the tank is completely filled in 4 hours.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "GA_SAMPLE_02",
    subject_id: "general_aptitude",
    topic: "Logical Reasoning",
    question_text: "Read the statements:\n1. All engineers are problem solvers.\n2. Some problem solvers are designers.\nWhich conclusion logically follows?",
    question_type: "MCQ",
    marks: 1.0,
    difficulty: "Medium",
    options: JSON.stringify([
      { id: "A", text: "Some problem solvers are engineers." },
      { id: "B", text: "All engineers are designers." },
      { id: "C", text: "All designers are engineers." },
      { id: "D", text: "No designers are problem solvers." }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "Statement 1: All engineers are problem solvers (A subset of B). The conversion by limitation of a universal affirmative proposition 'All A are B' gives 'Some B are A'.\nTherefore, 'Some problem solvers are engineers' necessarily follows.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  },
  {
    id: "GA_SAMPLE_03",
    subject_id: "general_aptitude",
    topic: "Combinatorics & Probability",
    question_text: "In how many distinct ways can the letters of the word 'SYSTEM' be arranged?",
    question_type: "MCQ",
    marks: 2.0,
    difficulty: "GATE Standard",
    options: JSON.stringify([
      { id: "A", text: "360" },
      { id: "B", text: "720" },
      { id: "C", text: "180" },
      { id: "D", text: "120" }
    ]),
    correct_answer: "A",
    tolerance: null,
    explanation: "The word 'SYSTEM' has 6 letters in total: S, Y, S, T, E, M.\nThe letter 'S' appears 2 times.\nNumber of distinct permutations = 6! / 2! = 720 / 2 = 360.\nOption A is correct.",
    source: "Sample Practice Drill (Not Official GATE Exam)"
  }
];

module.exports = { QUESTIONS_SEED };
