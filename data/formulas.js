/**
 * GATE ECE Learning Hub - Verified Formula Library Data
 * Mathematical expressions, variable definitions, conditions for use, and examples.
 */

const GATE_FORMULAS = [
  // 1. Network Theory
  {
    id: "f_net_1",
    name: "Maximum Power Transfer Theorem (DC & AC)",
    subjectId: "networks",
    topicId: "net_basics",
    expression: "P_{max} = \\frac{V_{th}^2}{4 R_{th}} \\quad (\\text{DC}), \\quad Z_L = Z_s^* \\quad (\\text{AC})",
    variables: [
      { sym: "V_{th}", desc: "Thevenin equivalent open-circuit voltage across load terminals" },
      { sym: "R_{th}", desc: "Thevenin equivalent internal resistance looking into the network" },
      { sym: "Z_s^*", desc: "Complex conjugate of source internal impedance (R_s - jX_s)" }
    ],
    conditions: "Applicable only when load impedance is variable and source network is linear and fixed.",
    example: "For V_th = 20 V and R_th = 5 ohms, P_max = 20^2 / (4 * 5) = 400 / 20 = 20 W."
  },
  {
    id: "f_net_2",
    name: "Series RLC Resonant Frequency and Quality Factor",
    subjectId: "networks",
    topicId: "net_ac_steady",
    expression: "\\omega_0 = \\frac{1}{\\sqrt{LC}}, \\quad Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}} = \\frac{\\omega_0 L}{R}",
    variables: [
      { sym: "\\omega_0", desc: "Angular resonant frequency in rad/s" },
      { sym: "Q", desc: "Quality factor (selectivity indicator, dimensionless)" },
      { sym: "BW", desc: "Bandwidth in rad/s, where BW = \\omega_0 / Q = R / L" }
    ],
    conditions: "Circuit must be in series connection with sinusoidal excitation at resonant frequency.",
    example: "For L = 10 mH, C = 10 uF, R = 1 ohm: omega_0 = 1/sqrt(10^-2 * 10^-5) = 3162.3 rad/s; Q = (1/1)*sqrt(10^-2 / 10^-5) = sqrt(1000) = 31.62."
  },

  // 2. Electronic Devices (EDC)
  {
    id: "f_edc_1",
    name: "Einstein Relation for Carrier Transport",
    subjectId: "edc",
    topicId: "edc_physics",
    expression: "\\frac{D_n}{\\mu_n} = \\frac{D_p}{\\mu_p} = V_t = \\frac{k T}{q}",
    variables: [
      { sym: "D_n, D_p", desc: "Diffusion coefficients of electrons and holes (cm^2/s)" },
      { sym: "\\mu_n, \\mu_p", desc: "Mobilities of electrons and holes (cm^2 / V*s)" },
      { sym: "V_t", desc: "Thermal voltage (~25.86 mV at 300 K)" }
    ],
    conditions: "Holds strictly for non-degenerate semiconductors in thermal equilibrium.",
    example: "Given electron mobility = 1300 cm^2/(V*s) at T=300 K, D_n = 1300 * 0.026 = 33.8 cm^2/s."
  },
  {
    id: "f_edc_2",
    name: "MOSFET Drain Current in Saturation Region",
    subjectId: "edc",
    topicId: "edc_mosfet",
    expression: "I_D = \\frac{1}{2} \\mu_n C_{ox} \\left(\\frac{W}{L}\\right) (V_{GS} - V_{th})^2 (1 + \\lambda V_{DS})",
    variables: [
      { sym: "\\mu_n C_{ox}", desc: "Process transconductance parameter (k'_n) in A/V^2" },
      { sym: "W/L", desc: "Transistor aspect ratio (gate width to length)" },
      { sym: "V_{GS} - V_{th}", desc: "Overdrive voltage (V_ov)" },
      { sym: "\\lambda", desc: "Channel length modulation parameter (1/V_A)" }
    ],
    conditions: "MOSFET must satisfy V_GS >= V_th and V_DS >= V_GS - V_th (pinch-off at drain).",
    example: "If k'_n(W/L) = 1 mA/V^2 and V_ov = 2 V (ignoring lambda), I_D = 0.5 * 1 * 2^2 = 2 mA."
  },

  // 3. Analog Circuits
  {
    id: "f_an_1",
    name: "Op-Amp Slew Rate & Full-Power Bandwidth",
    subjectId: "analog",
    topicId: "an_opamp",
    expression: "SR = \\left. \\frac{d v_{out}}{dt} \\right|_{max} = 2\\pi f_{max} V_m",
    variables: [
      { sym: "SR", desc: "Slew rate of op-amp (typically expressed in V/us)" },
      { sym: "f_{max}", desc: "Full-power bandwidth without slew-induced distortion" },
      { sym: "V_m", desc: "Peak amplitude of sinusoidal output signal" }
    ],
    conditions: "Valid for large-signal sinusoidal excitation.",
    example: "For SR = 0.5 V/us = 5*10^5 V/s and V_m = 10 V, f_max = (5*10^5)/(2*pi*10) = 7.96 kHz."
  },

  // 4. Digital Circuits
  {
    id: "f_dig_1",
    name: "Maximum Clock Frequency for Sequential Synchronous Circuits",
    subjectId: "digital",
    topicId: "dig_sequential",
    expression: "T_{clk} \\ge t_{cq(max)} + t_{comb(max)} + t_{setup} - t_{skew}",
    variables: [
      { sym: "T_{clk}", desc: "Minimum allowable clock period (f_max = 1 / T_clk)" },
      { sym: "t_{cq}", desc: "Clock-to-Q flip-flop propagation delay" },
      { sym: "t_{comb}", desc: "Maximum combinational logic propagation delay" },
      { sym: "t_{setup}", desc: "Setup time required by destination flip-flop" }
    ],
    conditions: "Ensures no setup time violations occur across synchronous register-to-register paths.",
    example: "For t_cq = 2 ns, t_comb = 5 ns, t_setup = 1 ns (skew=0): T_clk >= 8 ns -> f_max <= 125 MHz."
  },

  // 5. Signals & Systems
  {
    id: "f_sig_1",
    name: "Nyquist Sampling Rate & Minimum Guard Band",
    subjectId: "signals",
    topicId: "sig_ztrans",
    expression: "f_s \\ge 2 f_{max}, \\quad T_s \\le \\frac{1}{2 f_{max}}",
    variables: [
      { sym: "f_s", desc: "Sampling frequency in samples per second (Hz)" },
      { sym: "f_{max}", desc: "Highest significant frequency component present in the analog signal" }
    ],
    conditions: "Signal must be strictly band-limited to f_max to ensure distortionless recovery.",
    example: "For voice signal bandlimited to 3.4 kHz, Nyquist rate is at least 6.8 kHz (Standard telecom uses 8 kHz)."
  },

  // 6. Control Systems
  {
    id: "f_cs_1",
    name: "Second-Order Transient Specifications",
    subjectId: "control",
    topicId: "cs_time_response",
    expression: "\\% M_p = e^{-\\frac{\\pi \\zeta}{\\sqrt{1-\\zeta^2}}} \\times 100\\%, \\quad t_p = \\frac{\\pi}{\\omega_d}, \\quad t_s(2\\%) = \\frac{4}{\\zeta \\omega_n}",
    variables: [
      { sym: "\\% M_p", desc: "Percentage peak overshoot for unit step input" },
      { sym: "\\zeta", desc: "Damping ratio (0 < zeta < 1 for underdamped systems)" },
      { sym: "\\omega_d", desc: "Damped natural frequency = omega_n * sqrt(1 - zeta^2)" },
      { sym: "t_s", desc: "Settling time within 2% steady-state error tolerance" }
    ],
    conditions: "Applies to standard second-order prototype closed loop systems with no finite zeros.",
    example: "For zeta = 0.707 and omega_n = 10 rad/s: % M_p = e^(-pi) * 100 = 4.3%; t_s = 4/(0.707*10) = 0.566 s."
  },

  // 7. Communications
  {
    id: "f_comm_1",
    name: "Shannon's Channel Capacity Theorem (AWGN)",
    subjectId: "communications",
    topicId: "comm_info_theory",
    expression: "C = B \\log_2 \\left(1 + \\frac{S}{N}\\right) = B \\log_2 \\left(1 + \\frac{S}{N_0 B}\\right)",
    variables: [
      { sym: "C", desc: "Maximum achievable information capacity in bits/second" },
      { sym: "B", desc: "Transmission bandwidth in Hertz (Hz)" },
      { sym: "S/N", desc: "Signal to Noise Ratio (linear power ratio)" }
    ],
    conditions: "Channel corrupted by additive white Gaussian noise (AWGN) with two-sided PSD N_0/2.",
    example: "For B = 4 kHz and SNR = 15 (linear): C = 4000 * log_2(1 + 15) = 4000 * log_2(16) = 4000 * 4 = 16 kbps."
  },

  // 8. Electromagnetics (EMFT)
  {
    id: "f_emft_1",
    name: "Transmission Line Reflection Coefficient & VSWR",
    subjectId: "emft",
    topicId: "emft_tlines",
    expression: "\\Gamma = \\frac{Z_L - Z_0}{Z_L + Z_0}, \\quad S = \\text{VSWR} = \\frac{1 + |\\Gamma|}{1 - |\\Gamma|}",
    variables: [
      { sym: "\\Gamma", desc: "Voltage reflection coefficient at the load (-1 <= Gamma <= 1)" },
      { sym: "Z_0", desc: "Characteristic impedance of lossless transmission line" },
      { sym: "Z_L", desc: "Load impedance terminating the line" },
      { sym: "S", desc: "Voltage Standing Wave Ratio (1 <= S < infinity)" }
    ],
    conditions: "Applicable to TEM transmission lines operating under sinusoidal steady state.",
    example: "For Z_0 = 50 ohms and Z_L = 100 ohms: Gamma = (100-50)/(100+50) = 50/150 = 0.333; VSWR = (1+0.333)/(1-0.333) = 1.333/0.667 = 2.0."
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { GATE_FORMULAS };
}
