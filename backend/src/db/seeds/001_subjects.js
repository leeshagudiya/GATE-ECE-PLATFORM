/**
 * GATE ECE Learning Hub - Seed Data for 10 Official Subjects Only
 * Authoritative GATE ECE curriculum subjects with code, weightage, and descriptions.
 * Do NOT invent question or flashcard content in this phase.
 */

const SUBJECTS_SEED = [
  {
    id: "eng_math",
    name: "Engineering Mathematics",
    code: "EM",
    weightage: "13-15 Marks",
    avg_questions: 8,
    description: "Linear Algebra, Calculus, Differential Equations, Vector Analysis, Complex Variables, Probability and Statistics.",
    icon: "fa-calculator",
    color: "#38bdf8"
  },
  {
    id: "general_aptitude",
    name: "General Aptitude",
    code: "GA",
    weightage: "15 Marks (Fixed)",
    avg_questions: 10,
    description: "Verbal Ability, Quantitative Aptitude, Analytical Reasoning, and Spatial Aptitude. Universal scoring booster for all aspirants.",
    icon: "fa-brain",
    color: "#818cf8"
  },
  {
    id: "networks",
    name: "Network Theory",
    code: "NET",
    weightage: "8-11 Marks",
    avg_questions: 5,
    description: "Network solution methods, theorems, transient response, AC steady state analysis, resonant circuits, and two-port networks.",
    icon: "fa-project-diagram",
    color: "#34d399"
  },
  {
    id: "edc",
    name: "Electronic Devices",
    code: "EDC",
    weightage: "8-10 Marks",
    avg_questions: 5,
    description: "Semiconductor physics, carrier transport, P-N junction diodes, Zener diodes, BJT physics, MOS capacitors, and MOSFET operation.",
    icon: "fa-microchip",
    color: "#f472b6"
  },
  {
    id: "analog",
    name: "Analog Circuits",
    code: "AC",
    weightage: "8-11 Marks",
    avg_questions: 6,
    description: "Diode circuits, small-signal BJT/MOSFET amplifiers, operational amplifier applications, active filters, feedback, and oscillators.",
    icon: "fa-wave-square",
    color: "#fb923c"
  },
  {
    id: "digital",
    name: "Digital Circuits",
    code: "DC",
    weightage: "8-10 Marks",
    avg_questions: 5,
    description: "Boolean algebra, combinational logic design, sequential circuits (flip-flops, counters, registers), ADC/DAC converters, and memories.",
    icon: "fa-toggle-on",
    color: "#a78bfa"
  },
  {
    id: "signals",
    name: "Signals and Systems",
    code: "SS",
    weightage: "7-9 Marks",
    avg_questions: 5,
    description: "Continuous and discrete signals, LTI systems, convolution, continuous and discrete Fourier transforms, Laplace transform, and Z-transform.",
    icon: "fa-chart-area",
    color: "#22d3ee"
  },
  {
    id: "control",
    name: "Control Systems",
    code: "CS",
    weightage: "8-10 Marks",
    avg_questions: 5,
    description: "Transfer functions, block diagram reduction, signal flow graphs, time response, Routh-Hurwitz, Root locus, Bode plots, Nyquist, and state space.",
    icon: "fa-sliders-h",
    color: "#4ade80"
  },
  {
    id: "communications",
    name: "Communications",
    code: "COMM",
    weightage: "9-12 Marks",
    avg_questions: 6,
    description: "Random processes and noise, analog modulation (AM/FM/PM), digital modulation (ASK, PSK, QAM), information theory, and digital receiver SNR.",
    icon: "fa-satellite-dish",
    color: "#60a5fa"
  },
  {
    id: "emft",
    name: "Electromagnetics",
    code: "EMFT",
    weightage: "8-10 Marks",
    avg_questions: 5,
    description: "Maxwell's equations, uniform plane waves, reflection/refraction, transmission lines, Smith chart, rectangular waveguides, and dipole antennas.",
    icon: "fa-magnet",
    color: "#e879f9"
  }
];

module.exports = { SUBJECTS_SEED };
