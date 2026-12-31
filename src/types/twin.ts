export type PowerStageType = 'igbt' | 'sic';
export type BankConfig = 'full' | 'lean';
export type EsrState = 'bol' | 'eol';
export type InertiaMode = 'fixed' | 'adaptive';
export type BackdropMode = 'studio' | 'slate';
export type CameraPreset = 'iso' | 'front' | 'power' | 'bank' | 'thermal' | 'control' | 'rear';
export type ScenarioId = 'NOMINAL' | 'T1' | 'T2' | 'T13' | 'T3' | 'T11' | 'T4' | 'T9' | 'T10';

export type PartId =
  | 'skid'
  | 'supercap'
  | 'npc'
  | 'film_caps'
  | 'busbar'
  | 'pcm_coldplate'
  | 'chopper'
  | 'precharge_fuse'
  | 'lcl_spd'
  | 'transformer'
  | 'control_bay'
  | 'safety_mcu';

export interface HardwareConfig {
  powerStage: PowerStageType;     // 'igbt' (10 kHz) | 'sic' (15 kHz)
  bankConfig: BankConfig;         // 'full' (12.4 F) | 'lean' (5.5 F)
  esrState: EsrState;             // 'bol' (65 mΩ) | 'eol' (130 mΩ)
  inertiaMode: InertiaMode;       // 'fixed' (H=1.5 s) | 'adaptive' (Mode B 0.8-3.0 s)
  vRefStandby: 680 | 720;         // Calm 680 V | Storm 720 V
  ambientC: number;               // °C (25-48)
  fanDegraded: boolean;           // Triggers PCM latent plateau melt demonstration
  useFixedXEst: boolean;          // For T13 comparison: fixed 0.65 pu vs measured X_est
  scr: 1.5 | 2.0 | 2.5;
}

export interface CutawayState {
  enclosure: boolean;   // Remove/slide open IP66 front doors & roof shroud
  pcmCavity: boolean;   // Section open RT50 PCM cold-plate cavity
  npcCover: boolean;    // Lift IGBT/SiC module shrouds & gate-driver shield
  transformer: boolean; // Show Dyn11 isolation transformer bay cutaway
}

export interface LayerStatus {
  id: 'L1' | 'L2' | 'L3' | 'L4' | 'L5';
  name: string;
  rate: string;
  state: 'ok' | 'warn' | 'fault' | 'info' | 'idle';
  detail: string;
}

export interface CheckItem {
  label: string;
  target: string;
  actual: string;
  status: 'pass' | 'warn' | 'fail' | 'pending';
}

export interface TelemetrySample {
  t: number;
  vPcc: number;       // pu
  freq: number;       // Hz
  rocof: number;      // Hz/s (Kalman filtered)
  pKw: number;        // kW (net injected)
  pRefFixedKw: number;// kW (T13 fixed X_est=0.65 comparison trace)
  qKvar: number;      // kVAr
  ia: number;         // A rms
  ib: number;         // A rms
  ic: number;         // A rms
  vDc: number;        // V
  vMidpoint: number;  // V (V_C1 - V_C2)
  tJ: number;         // °C
  tPcm: number;       // °C
  tChopper: number;   // °C
  pcmMelt: number;    // 0..1 fraction
  chopperDuty: number;// 0..1
  deltaThetaDeg: number;
  hActive: number;    // s
  dPStar: number;     // pu
  iLim: number;       // pu
  eRoomKj: number;    // kJ
  eUseKj: number;     // kJ
}

export interface TwinState {
  time: number;               // Scenario elapsed time (s)
  scenario: ScenarioId;
  scenarioProgress: number;   // 0..1
  scenarioComplete: boolean;

  // Grid & AC quantities
  vPccPu: number;
  vPhasePu: [number, number, number];
  freqHz: number;
  rocofTrue: number;
  rocofKf: number;            // Kalman 2-state estimator output
  phaseJumpDeg: number;
  xTruePu: number;
  xEstPu: number;
  xEstValid: boolean;
  probeActive: boolean;
  probeTimer: number;

  // Inverter electrical outputs
  pKw: number;
  pFixedRefKw: number;        // Shadow trace for T13 fixed X_est = 0.65 comparison
  pBoostKw: number;
  pVsmOnlyKw: number;
  qKvar: number;
  idPu: number;
  iqPu: number;
  k2NegSeqPu: number;
  iRmsA: [number, number, number];
  iPeakPu: number;
  currentClamped: boolean;

  // DC link & supercapacitor bank
  vDc: number;                // Capacitor open-circuit + droop terminal V
  vCapCore: number;           // Internal voltage behind ESR
  iDcA: number;
  vC1: number;                // Upper half-bus film cap V
  vC2: number;                // Lower half-bus film cap V
  vMidpointDiff: number;      // V_C1 - V_C2
  esrMohm: number;
  capacitanceF: number;
  curtailmentActive: boolean; // >= 790 V
  chopperActive: boolean;     // >= 800 V (reset 785 V)
  chopperDuty: number;        // 0..1
  chopperEnergyMj: number;
  pRetKw: number;             // Active energy return power

  // Thermal state
  tJ: number;                 // Semiconductor junction °C
  tCase: number;
  tPcm: number;               // RT50 PCM cavity °C (50.8 °C plateau)
  pcmMeltFrac: number;        // 0..1
  tChopper: number;           // Braking resistor °C
  legLossKw: number;

  // Control loop states
  hActive: number;            // s (1.5 fixed or 0.8-3.0 adaptive)
  deltaAngleDeg: number;      // Layer 4 angle step Δθ
  boostActive: boolean;
  boostArmState: 'READY' | 'ACTIVE' | 'SAG_HOLD' | 'REARM_WAIT' | 'WITHDRAWING' | 'BLOCKED';
  rearmTimerMs: number;
  dipCount: number;
  faultActive: boolean;
  unbalancedActive: boolean;

  // Layer 5 Commit Rule
  eRoomKj: number;            // ½C(790² - Vdc²) in kJ
  eUseKj: number;             // ½C(Vdc² - 650²) in kJ
  nDipTj: number;
  nDipTch: number;
  nDipEnergy: number;
  nDip: number;
  iLimPu: number;
  dPStarPu: number;
  committed: boolean;         // dPStar >= 0.11 pu
  derateReason: string;
  watchdogOk: boolean;
  hardTrip: boolean;
  hardTripReason: string;

  // Derived UI summary
  layers: LayerStatus[];
  checks: CheckItem[];
  history: TelemetrySample[];
}

export interface PartMetadata {
  id: PartId;
  name: string;
  subsystem: string;
  spec: string;
  detail: string;
  metrics: { label: string; value: string }[];
}

export interface ScenarioSpec {
  id: ScenarioId;
  shortLabel: string;
  title: string;
  durationS: number;
  defaultScr: 1.5 | 2.0 | 2.5;
  defaultXTrue: number;
  description: string;
  recommendedBank?: BankConfig;
  recommendedAmbient?: number;
  recommendedUseFixedX?: boolean;
}
