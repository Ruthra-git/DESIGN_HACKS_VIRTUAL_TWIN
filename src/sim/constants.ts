import type { PartId, PartMetadata } from '../types/twin';

// Exact E-02 Technical Proposal v5.2 parameters
export const SYS = {
  S_KVA: 500,
  S_VA: 500_000,
  V_LL_RMS: 415,
  F_NOM: 50,
  Z_BASE_OHM: 0.34445,         // 344.45 mΩ
  I_BASE_RMS: 695.6,           // 500e3 / (sqrt(3) * 415)
  I_MAX_PU: 1.20,              // Hardware cycle-by-cycle clamp
  I_MAX_RMS_A: 834.7,          // 1.20 * 695.6
  I_REF_BOOST_CAP_PU: 1.15,    // Angle-step soft cap

  // DC-link & supercapacitor bank (5S1P SkelMod 162 V, 62 F)
  C_FULL_F: 12.4,              // 62 / 5
  C_LEAN_F: 5.5,               // 5–6 F cost-cut option
  V_DC_RATED: 810,
  V_DC_NOM: 750,
  V_DC_FLOOR: 650,
  V_DC_CURTAIL: 790,
  V_DC_CHOP_ON: 800,
  V_DC_CHOP_RESET: 785,
  V_RET_DEADBAND: 10,
  P_RET_MAX_KW: 40,
  K_V_RET: 1.6,                // kW/V proportional return gain
  ESR_BOL_OHM: 0.065,          // 65 mΩ
  ESR_EOL_OHM: 0.130,          // 130 mΩ (200% EOL design limit)
  R_CHOP_OHM: 1.9,             // 1.9 Ω
  CHOP_MAX_MJ: 4.0,            // ≥ 4.0 MJ pulse rated

  // Layer 3 VSM + droop
  H_FIXED: 1.5,
  D_PU: 20,
  H_MIN: 0.8,
  H_MAX: 3.0,
  H_ROC_TH: 0.8,
  H_ROC_SCALE: 1.5,
  H_RATE_LIMIT: 1.5,           // s/s

  // Layer 4 Kalman RoCoF & Boost
  ROCOF_ACTIVATE: -1.5,        // Hz/s
  ROCOF_WITHDRAW: 0.8,         // Hz/s
  ROCOF_PROBE_BLOCK: 0.5,      // Hz/s
  BOOST_DP_MAX_PU: 0.12,       // Max target boost
  BOOST_COMMIT_MIN_PU: 0.11,   // 50 kW commit threshold at 0.90 pu
  T_SUP_S: 4.0,                // Support duration assumed
  X_MIN_PU: 0.4,
  X_MAX_PU: 0.9,
  X_FIXED_ASSUMED_PU: 0.65,    // T13 comparison baseline

  // Thermal & PCM (RT50)
  TJ_MAX_C: 125,
  DTJ_DIP_C: 10.5,
  TCH_MAX_C: 240,
  DTCH_DIP_C: 28,
  PCM_MELT_C: 50.8,
  PCM_MASS_KG: 6.0,
  PCM_LATENT_KJ: 1080,         // 6 kg × ~180 kJ/kg
  R_TH_LEG_KW: 0.045,          // ≤ 0.045 K/W per phase leg
  E_DIP_KJ: 67,                // ~67 kJ per 200 ms 50% sag

  // Midpoint & unbalanced fault limits
  V_MID_LIMIT_V: 37.5,         // ±5% of 750 V
  K2_NEG_SEQ: 2.0,             // pu/pu negative-sequence reactive gain
} as const;

export const PART_CATALOG: Record<PartId, PartMetadata> = {
  skid: {
    id: 'skid',
    name: 'IP66 Coastal Retrofit Skid',
    subsystem: 'Mechanical Enclosure',
    spec: 'IEC 60529 IP66 · ~2.45 × 1.15 × 2.05 m',
    detail:
      'Powder-coated marine-grade steel AC-coupled PCC bolt-on skid with UV-stabilized salt-mist coating, drip hood, anti-condensation heater, lifting lugs, forklift pockets, and rated cable gland plates.',
    metrics: [
      { label: 'Protection', value: 'IP66 / C5-M' },
      { label: 'Footprint', value: '2.45 × 1.15 m' },
      { label: 'Est. Mass', value: '890–1,090 kg' },
      { label: 'Coupling', value: 'AC PCC Skid' },
    ],
  },
  supercap: {
    id: 'supercap',
    name: '5S1P Supercapacitor DC-Link Bank',
    subsystem: 'Energy Storage',
    spec: '5 × SkelMod 162 V, 62 F (12.4 F, 810 V)',
    detail:
      'Direct-connected 5S1P string rated 810 V with braced seismic tray (175 kg bare / ~215 kg braced). Toggleable Lean Retrofit state represents the 5–6 F value-engineered chopper-emphasized option.',
    metrics: [
      { label: 'Baseline', value: '12.4 F / 810 V' },
      { label: 'Lean Opt.', value: '5–6 F + Chop' },
      { label: 'BOL / EOL ESR', value: '65 / 130 mΩ' },
      { label: 'Mass (Braced)', value: '~215 kg' },
    ],
  },
  npc: {
    id: 'npc',
    name: '3-Level NPC Power Stage',
    subsystem: 'Power Electronics',
    spec: '10 kHz 1,200 V IGBT (15 kHz SiC opt.)',
    detail:
      'Three-phase Neutral-Point-Clamped inverter using 1,200 V / 900 A modules (~3× margin on 375 V half-bus), clamping diode arms, and isolated gate-driver PCBs with hardware desat protection.',
    metrics: [
      { label: 'Topology', value: '3L-NPC' },
      { label: 'Switching', value: '10 / 15 kHz' },
      { label: 'HW Clamp', value: '834.7 A rms' },
      { label: 'Rth,ja / Leg', value: '≤ 0.045 K/W' },
    ],
  },
  film_caps: {
    id: 'film_caps',
    name: 'Split DC-Link Film Capacitors',
    subsystem: 'DC-Link Conditioning',
    spec: '2 × 5 mF (2.5 mF series midpoint)',
    detail:
      'High-ripple metallized polypropylene film capacitors establishing the NPC neutral midpoint N. Closed-loop zero-sequence / redundant-vector SVPWM holds |V_C1 − V_C2| ≤ ±37.5 V during unbalanced faults.',
    metrics: [
      { label: 'Capacitance', value: '2 × 5.0 mF' },
      { label: 'Midpoint Limit', value: '±37.5 V (5%)' },
      { label: '150 Hz Swing', value: '~27 V @ 250 A' },
      { label: 'Dielectric', value: 'MKP Film' },
    ],
  },
  busbar: {
    id: 'busbar',
    name: 'Laminated Low-Inductance Busbar',
    subsystem: 'Power Interconnect',
    spec: '~20 nH Stray Inductance · Cu/Al + Kapton',
    detail:
      'Tightly stacked +DC / N / −DC copper and aluminium plates interleaved with Kapton/Nomex insulation bridging the bank, film caps, and 3L-NPC terminals. Cuts 2 kA/µs turn-off overshoot from ~240 V to ~40 V.',
    metrics: [
      { label: 'Inductance', value: '~20 nH' },
      { label: 'Conv. Ref.', value: '~120 nH' },
      { label: 'Overshoot', value: '~40 V peak' },
      { label: 'Insulation', value: 'Kapton/Nomex' },
    ],
  },
  pcm_coldplate: {
    id: 'pcm_coldplate',
    name: 'Pin-Fin Cold Plate & RT50 PCM',
    subsystem: 'Thermal Buffer',
    spec: '6.0 kg Paraffin RT50 · 50.8 °C Plateau',
    detail:
      'Hermetically sealed aluminum cavity with pin-fin heat spreaders filled with 6.0 kg RT50 phase-change material (~180 kJ/kg, 1,080 kJ latent). Absorbs fan-degraded loss spikes for ~75–135 s while reporting live Tj.',
    metrics: [
      { label: 'PCM Mass', value: '6.0 kg RT50' },
      { label: 'Melt Plateau', value: '50.8 °C' },
      { label: 'Latent Cap.', value: '~1,080 kJ' },
      { label: 'Ride-Through', value: '75–135 s' },
    ],
  },
  chopper: {
    id: 'chopper',
    name: 'Braking Chopper Resistor Bank',
    subsystem: 'Over-Voltage Energy Dump',
    spec: '1.9 Ω · ≥ 4.0 MJ Pulse Rated',
    detail:
      'Low-inductance stainless ribbon resistor bank engaging at 800 V DC (reset 785 V) following 790 V source curtailment. Peak 421 A / 337 kW at 800 V; absorbs 3.21 MJ from 720 V down to <50 V in ~63 s.',
    metrics: [
      { label: 'Resistance', value: '1.9 Ω' },
      { label: 'Energy Rating', value: '≥ 4.0 MJ' },
      { label: 'Engage / Reset', value: '800 / 785 V' },
      { label: 'Peak Power', value: '337 kW' },
    ],
  },
  precharge_fuse: {
    id: 'precharge_fuse',
    name: 'Precharge Unit & DC aR Fuse',
    subsystem: 'DC Protection',
    spec: '15 A Precharge · 1,000 V DC aR Fuse',
    detail:
      'Current-controlled 15 A / ~10 kW precharge module with ≥95% bypass contactor brings the 12.4 F bank to 680 V in ~9.4 min. Paired with a high-speed 1,000 V DC aR fuse isolating ~15 kA bank faults.',
    metrics: [
      { label: 'Precharge', value: '15 A / 10 kW' },
      { label: 'Charge Time', value: '~9.4 min' },
      { label: 'DC Fuse', value: '1,000 V aR' },
      { label: 'Interrupt', value: '~15 kA' },
    ],
  },
  lcl_spd: {
    id: 'lcl_spd',
    name: 'LCL Filter & Type 1+2 SPDs',
    subsystem: 'Grid Interface & Surge',
    spec: '63.5/22.2 µH (IGBT) · IEC 61643 Type 1+2',
    detail:
      '3-phase laminated iron-core LCL inductors with AC filter capacitors tuned between 10×f_grid and f_sw/2, plus IEC 61643-31 DC (12.5 kA 10/350 µs) and IEC 61643-11/12 AC surge protective blocks.',
    metrics: [
      { label: 'LCL (IGBT)', value: '63.5/22.2 µH' },
      { label: 'LCL (SiC)', value: '42.3/14.8 µH' },
      { label: 'DC SPD', value: '12.5 kA T1+2' },
      { label: 'THDV / TDDI', value: '≤ 8% / ≤ 5%' },
    ],
  },
  transformer: {
    id: 'transformer',
    name: 'Dyn11 Isolation Transformer',
    subsystem: 'PCC Reference Bay',
    spec: '500 kVA, 415/415 V, Z=4–5%, K≥4',
    detail:
      'Reference isolation transformer stage showing delta-wye earthing, harmonic K-factor ≥ 4 iron laminations, copper windings, and weak-grid coupling interface (SCR 1.5–2.5, X/R = 5).',
    metrics: [
      { label: 'Rating', value: '500 kVA' },
      { label: 'Vector Group', value: 'Dyn11' },
      { label: 'Impedance', value: '4–5 %' },
      { label: 'K-Factor', value: '≥ 4' },
    ],
  },
  control_bay: {
    id: 'control_bay',
    name: 'TI C2000 F28379D Control Rack',
    subsystem: 'Digital Control (L1–L5)',
    spec: 'Dual-Core 200 MHz · 10 kHz Loop',
    detail:
      'Executes Layer 1–5 hierarchy: SOGI + 2-state αβ Kalman RoCoF (10 kHz), online ±0.5° X_est probe, fixed H=1.5 s VSM (optional Mode B adaptive H), angle-step feed-forward, and Modbus TCP / IEC 61850 GOOSE telemetry.',
    metrics: [
      { label: 'MCU Class', value: 'F28379D' },
      { label: 'Loop Rate', value: '10 kHz' },
      { label: 'KF Settling', value: '18–22 ms' },
      { label: 'Comms', value: 'GOOSE/Modbus' },
    ],
  },
  safety_mcu: {
    id: 'safety_mcu',
    name: 'Safety MCU & 5 ms Watchdog',
    subsystem: 'Independent Protection',
    spec: 'Lockstep-Core · 5 ms HW Watchdog',
    detail:
      'Independent hardware supervisor monitoring PWM heartbeat, DC over-voltage, Tj/T_chopper ceilings, and RCD ground faults. Blocks gate drives, opens AC/DC contactors, and dumps bank energy via 1.9 Ω resistor.',
    metrics: [
      { label: 'Watchdog', value: '5 ms Timeout' },
      { label: 'Gate Block', value: 'Hardware' },
      { label: 'Dump Path', value: '1.9 Ω / 4 MJ' },
      { label: 'Standard', value: 'CEA / IEEE 1547' },
    ],
  },
};
