/**
 * GATE ECE Learning Hub - Syllabus & Subject Hierarchy Configuration
 * 10 Official GATE ECE Subject Areas with Weightages, Topics & Descriptions
 */

const GATE_CONFIG = {
  appName: "GATE ECE Learning Hub",
  shortName: "GATE Hub",
  examYear: "2025/2026",
  tagline: "Master Electronics & Communication for GATE",
  badgeText: "GATE ECE Prep",
  version: "1.0.0"
};

const GATE_SUBJECTS = [
  {
    id: "eng_math",
    name: "Engineering Mathematics",
    code: "EM",
    icon: "fa-calculator",
    svgIcon: "calculator",
    color: "#38bdf8",
    weightage: "13-15 Marks",
    avgQuestions: 8,
    description: "Linear Algebra, Calculus, Differential Equations, Vector Analysis, Complex Variables, Probability and Statistics.",
    topics: [
      { id: "em_linear_algebra", name: "Linear Algebra", subtopics: ["Matrices & Determinants", "Eigenvalues & Eigenvectors", "Rank of Matrix", "System of Linear Equations", "Cayley-Hamilton Theorem"] },
      { id: "em_calculus", name: "Calculus", subtopics: ["Mean Value Theorems", "Maxima & Minima", "Partial Derivatives", "Multiple Integrals", "Vector Calculus (Grad, Div, Curl)"] },
      { id: "em_diff_equations", name: "Differential Equations", subtopics: ["First Order Linear ODE", "Higher Order Linear ODE with Constant Coeffs", "Cauchy-Euler Equations", "Initial Value Problems"] },
      { id: "em_complex_analysis", name: "Complex Analysis", subtopics: ["Analytic Functions", "Cauchy-Riemann Equations", "Cauchy's Integral Theorem & Formula", "Residue Theorem"] },
      { id: "em_probability", name: "Probability & Statistics", subtopics: ["Conditional Probability & Bayes Theorem", "Random Variables (PDF, CDF)", "Mean, Variance, Moments", "Distributions: Binomial, Poisson, Gaussian"] }
    ]
  },
  {
    id: "general_aptitude",
    name: "General Aptitude",
    code: "GA",
    icon: "fa-brain",
    svgIcon: "brain",
    color: "#818cf8",
    weightage: "15 Marks (Fixed)",
    avgQuestions: 10,
    description: "Verbal Ability, Quantitative Aptitude, Analytical Reasoning, and Spatial Aptitude. Universal scoring booster for all aspirants.",
    topics: [
      { id: "ga_quantitative", name: "Quantitative Aptitude", subtopics: ["Data Interpretation", "Percentages, Ratio & Proportions", "Time, Speed & Distance", "Permutations & Combinations", "Geometry & Mensuration"] },
      { id: "ga_verbal", name: "Verbal Ability", subtopics: ["English Grammar & Sentence Completion", "Vocabulary in Context", "Reading Comprehension", "Verbal Analogies"] },
      { id: "ga_analytical", name: "Analytical & Logical Reasoning", subtopics: ["Deductive & Inductive Reasoning", "Number Series & Coding", "Blood Relations & Seating Arrangement", "Syllogisms"] },
      { id: "ga_spatial", name: "Spatial Aptitude", subtopics: ["Paper Folding & Cutting", "Mirror & Water Images", "Cube Rotation & 2D/3D Transformations"] }
    ]
  },
  {
    id: "networks",
    name: "Network Theory",
    code: "NET",
    icon: "fa-project-diagram",
    svgIcon: "network",
    color: "#34d399",
    weightage: "8-11 Marks",
    avgQuestions: 5,
    description: "Network solution methods, theorems, transient response, AC steady state analysis, resonant circuits, and two-port networks.",
    topics: [
      { id: "net_basics", name: "Network Basics & Theorems", subtopics: ["KCL, KVL, Nodal & Mesh Analysis", "Thevenin & Norton Theorems", "Superposition & Maximum Power Transfer", "Reciprocity Theorem"] },
      { id: "net_transients", name: "Transient Analysis", subtopics: ["First-order RL and RC Transients", "Second-order RLC Transients", "Initial & Final Value Conditions", "Laplace Domain Circuit Solutions"] },
      { id: "net_ac_steady", name: "AC Sinusoidal Steady State", subtopics: ["Phasor Analysis & Impedance", "Series & Parallel Resonance (Q-factor, Bandwidth)", "Power Calculations (Real, Reactive, Apparent)"] },
      { id: "net_two_port", name: "Two-Port Networks", subtopics: ["Z, Y, ABCD, and h-Parameters", "Interconnection of Two-Port Networks", "Condition for Reciprocity & Symmetry"] }
    ]
  },
  {
    id: "edc",
    name: "Electronic Devices",
    code: "EDC",
    icon: "fa-microchip",
    svgIcon: "microchip",
    color: "#f472b6",
    weightage: "8-10 Marks",
    avgQuestions: 5,
    description: "Semiconductor physics, carrier transport, P-N junction diodes, Zener diodes, BJT physics, MOS capacitors, and MOSFET operation.",
    topics: [
      { id: "edc_physics", name: "Semiconductor Fundamentals", subtopics: ["Energy Bands in Silicon", "Intrinsic & Extrinsic Carriers, Fermi Level", "Drift, Diffusion, Einstein Relation", "Direct & Indirect Bandgap"] },
      { id: "edc_pn_junction", name: "P-N Junction & Diodes", subtopics: ["Depletion Layer, Built-in Potential", "Forward/Reverse I-V Characteristics", "Transition & Diffusion Capacitances", "Zener & Avalanche Breakdown"] },
      { id: "edc_bjt", name: "BJT Physics", subtopics: ["Base Transport Factor, Emitter Injection Efficiency", "Gummel-Poon Basics, Early Effect", "Current Components & Modes of Operation"] },
      { id: "edc_mosfet", name: "MOS Capacitor & MOSFET", subtopics: ["MOS Capacitor C-V Characteristics (Accumulation, Depletion, Inversion)", "Threshold Voltage & Flatband", "MOSFET I-V (Linear, Saturation)", "Short Channel Effects"] }
    ]
  },
  {
    id: "analog",
    name: "Analog Circuits",
    code: "AC",
    icon: "fa-wave-square",
    svgIcon: "wave",
    color: "#fb923c",
    weightage: "8-11 Marks",
    avgQuestions: 6,
    description: "Diode circuits, small-signal BJT/MOSFET amplifiers, operational amplifier applications, active filters, feedback, and oscillators.",
    topics: [
      { id: "an_diodes", name: "Diode Applications", subtopics: ["Clipping & Clamping Circuits", "Rectifiers & Filter Capacitors", "Zener Voltage Regulators"] },
      { id: "an_amplifiers", name: "Transistor Amplifiers", subtopics: ["BJT & MOSFET Biasing & Stability", "Small Signal Models (h-param, hybrid-pi, T-model)", "Common Emitter/Source, Collector/Drain Gains & Impedances", "Frequency Response & Miller Effect"] },
      { id: "an_opamp", name: "Operational Amplifiers", subtopics: ["Ideal & Practical Op-Amp Characteristics (CMRR, Slew Rate, Offsets)", "Inverting, Non-inverting, Integrator, Differentiator", "Instrumentation Amplifiers", "Schmitt Trigger & Comparators"] },
      { id: "an_feedback", name: "Feedback & Oscillators", subtopics: ["Feedback Topologies (Series-Shunt, Shunt-Series, etc.)", "Barkhausen Criterion for Oscillation", "RC Phase Shift, Wien Bridge, LC Oscillators", "Active Filters (Butterworth 1st/2nd order)"] }
    ]
  },
  {
    id: "digital",
    name: "Digital Circuits",
    code: "DC",
    icon: "fa-toggle-on",
    svgIcon: "toggle",
    color: "#a78bfa",
    weightage: "8-10 Marks",
    avgQuestions: 5,
    description: "Boolean algebra, combinational logic design, sequential circuits (flip-flops, counters, registers), ADC/DAC converters, and memories.",
    topics: [
      { id: "dig_boolean", name: "Boolean Algebra & Gates", subtopics: ["Boolean Laws, De Morgan's Laws", "SOP, POS & Karnaugh Maps (K-Maps)", "Logic Families (TTL, CMOS Propagation Delay, Noise Margin)"] },
      { id: "dig_combinational", name: "Combinational Circuits", subtopics: ["Multiplexers & Demultiplexers", "Decoders & Encoders", "Adders, Subtractors & Carry Look-Ahead", "Magnitude Comparators"] },
      { id: "dig_sequential", name: "Sequential Circuits", subtopics: ["Latches & Flip-Flops (SR, JK, D, T)", "Setup Time & Hold Time Constraints", "Synchronous & Asynchronous Counters", "Shift Registers & State Machines (Mealy/Moore)"] },
      { id: "dig_data_converters", name: "Data Converters & Memory", subtopics: ["D/A Converters (Weighted Resistor, R-2R Ladder)", "A/D Converters (Flash, Successive Approx, Dual Slope)", "SRAM, DRAM, ROM Basics"] }
    ]
  },
  {
    id: "signals",
    name: "Signals and Systems",
    code: "SS",
    icon: "fa-chart-area",
    svgIcon: "signal",
    color: "#22d3ee",
    weightage: "7-9 Marks",
    avgQuestions: 5,
    description: "Continuous and discrete signals, LTI systems, convolution, continuous and discrete Fourier transforms, Laplace transform, and Z-transform.",
    topics: [
      { id: "sig_basics", name: "Signal Classifications & LTI Systems", subtopics: ["Continuous & Discrete Signals (Energy, Power, Periodic)", "System Properties (Linearity, Causality, Stability, Time-Invariance)", "Convolution Integral & Sum, Impulse Response"] },
      { id: "sig_fourier", name: "Fourier Analysis", subtopics: ["Continuous-Time Fourier Series (CTFS)", "Continuous-Time Fourier Transform (CTFT)", "Properties: Duality, Convolution, Modulation", "Discrete-Time Fourier Transform (DTFT) & DFT"] },
      { id: "sig_laplace", name: "Laplace Transform", subtopics: ["Region of Convergence (ROC) & Properties", "Inverse Laplace Transform", "Transfer Function & System Stability", "Initial and Final Value Theorems"] },
      { id: "sig_ztrans", name: "Z-Transform & Sampling", subtopics: ["Z-Transform ROC & Properties", "Inverse Z-Transform", "Nyquist Sampling Theorem, Aliasing, Reconstruction"] }
    ]
  },
  {
    id: "control",
    name: "Control Systems",
    code: "CS",
    icon: "fa-sliders-h",
    svgIcon: "sliders",
    color: "#4ade80",
    weightage: "8-10 Marks",
    avgQuestions: 5,
    description: "Transfer functions, block diagram reduction, signal flow graphs, time response, Routh-Hurwitz, Root locus, Bode plots, Nyquist, and state space.",
    topics: [
      { id: "cs_modeling", name: "Modeling & Transfer Functions", subtopics: ["Block Diagram Reduction", "Mason's Gain Formula & Signal Flow Graphs", "Open Loop vs Closed Loop Systems"] },
      { id: "cs_time_response", name: "Time Domain Analysis", subtopics: ["Standard Test Signals", "First and Second Order Transient Response (Damping Ratio, Natural Freq)", "Peak Overshoot, Settling Time, Rise Time", "Steady State Errors & Error Constants (Kp, Kv, Ka)"] },
      { id: "cs_stability", name: "Stability & Root Locus", subtopics: ["Routh-Hurwitz Stability Criterion", "Root Locus Construction Rules", "Angle of Departure & Arrival, Breakaway Points"] },
      { id: "cs_frequency", name: "Frequency Response Analysis", subtopics: ["Bode Plot: Gain Margin & Phase Margin", "Polar Plots & Nyquist Stability Criterion", "Compensators: Lead, Lag, Lead-Lag", "Controllers: P, PI, PD, PID"] },
      { id: "cs_state_space", name: "State Space Analysis", subtopics: ["State Variable Modeling", "State Transition Matrix (STM) & Solutions", "Controllability & Observability (Kalman's Test)"] }
    ]
  },
  {
    id: "communications",
    name: "Communications",
    code: "COMM",
    icon: "fa-satellite-dish",
    svgIcon: "satellite",
    color: "#60a5fa",
    weightage: "9-12 Marks",
    avgQuestions: 6,
    description: "Random processes and noise, analog modulation (AM/FM/PM), digital modulation (ASK, PSK, QAM), information theory, and digital receiver SNR.",
    topics: [
      { id: "comm_random", name: "Random Processes & Noise", subtopics: ["Stationary Processes, Autocorrelation, PSD", "White Gaussian Noise (AWGN)", "Filtering of Random Processes", "Narrowband Noise"] },
      { id: "comm_analog", name: "Analog Communications", subtopics: ["AM, DSB-SC, SSB-SC Generation & Demodulation", "Angle Modulation: FM, PM, Carson's Rule", "Superheterodyne Receiver", "Noise in AM & FM, Pre-emphasis & De-emphasis"] },
      { id: "comm_digital", name: "Digital Communications", subtopics: ["Pulse Code Modulation (PCM), DPCM, Delta Modulation", "ISI & Nyquist Criterion for Distortionless Transmission", "Matched Filter Receiver & Minimum Error Probability", "Digital Bandpass: BPSK, QPSK, 16-QAM, BER Comparison"] },
      { id: "comm_info_theory", name: "Information Theory & Coding", subtopics: ["Entropy, Mutual Information", "Shannon's Channel Capacity Theorem", "Linear Block Codes & Syndrome Decoding", "Cyclic Codes Basics"] }
    ]
  },
  {
    id: "emft",
    name: "Electromagnetics",
    code: "EMFT",
    icon: "fa-magnet",
    svgIcon: "magnet",
    color: "#e879f9",
    weightage: "8-10 Marks",
    avgQuestions: 5,
    description: "Maxwell's equations, uniform plane waves, reflection/refraction, transmission lines, Smith chart, rectangular waveguides, and dipole antennas.",
    topics: [
      { id: "emft_maxwell", name: "Electrostatics & Maxwell's Equations", subtopics: ["Gauss's Law, Ampere's Law, Faraday's Law", "Displacement Current", "Maxwell's Equations in Differential & Integral Forms", "Boundary Conditions at Media Interfaces"] },
      { id: "emft_waves", name: "Uniform Plane Waves", subtopics: ["Wave Equation, Intrinsic Impedance, Poynting Vector", "Propagation in Lossless, Lossy, and Good Conductors (Skin Depth)", "Polarization (Linear, Circular, Elliptical)", "Normal & Oblique Incidence, Snell's Law, Brewster Angle"] },
      { id: "emft_tlines", name: "Transmission Lines", subtopics: ["Characteristic Impedance (Z0), Propagation Constant", "Reflection Coefficient & Standing Wave Ratio (VSWR)", "Input Impedance of Terminated Lines, Quarter Wave Transformer", "Smith Chart Applications & Impedance Matching"] },
      { id: "emft_waveguides_antennas", name: "Waveguides & Antennas", subtopics: ["Rectangular Waveguide: TE/TM Modes, Cutoff Frequency", "Phase Velocity & Group Velocity", "Hertzian Dipole & Half-Wave Dipole Radiation", "Antenna Parameters: Radiation Resistance, Gain, Directivity, Effective Aperture"] }
    ]
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { GATE_CONFIG, GATE_SUBJECTS };
}
