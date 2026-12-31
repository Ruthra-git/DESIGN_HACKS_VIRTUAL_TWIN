import type { ScenarioId, ScenarioSpec } from '../types/twin';

export const SCENARIOS: ScenarioSpec[] = [
  {
    id: 'NOMINAL',
    shortLabel: 'Calm',
    title: 'Calm Weak Feeder (X_est Probe)',
    durationS: 30,
    defaultScr: 2.0,
    defaultXTrue: 0.65,
    description:
      'Steady SCR 2.0 coastal feeder with periodic ±0.5° online reactance probe every 10 s verifying X_est within ±15%.',
  },
  {
    id: 'T1',
    shortLabel: 'T1 Sag',
    title: 'T1 — 50% Symmetrical Sag (200 ms)',
    durationS: 2.2,
    defaultScr: 2.0,
    defaultXTrue: 0.65,
    description:
      '200 ms 50% PCC voltage dip at SCR 2.0/2.5. Reactive current Iq prioritized up to 1.0 pu; total I ≤ 1.20 pu (834.7 A rms), no trip.',
  },
  {
    id: 'T2',
    shortLabel: 'T2 RoCoF',
    title: 'T2 — 2.0 Hz/s Frequency Fall',
    durationS: 3.0,
    defaultScr: 1.5,
    defaultXTrue: 0.90,
    description:
      'Kalman RoCoF detects -2.0 Hz/s within ≤30 ms and injects angle-step Δθ = ΔP*·X_est delivering ≥50 kW within 50 ms on X = 0.90 pu.',
    recommendedUseFixedX: false,
  },
  {
    id: 'T13',
    shortLabel: 'T13 X_est',
    title: 'T13 — Fixed 0.65 pu vs Measured X_est',
    durationS: 3.0,
    defaultScr: 1.5,
    defaultXTrue: 0.90,
    description:
      'Compares fixed X_est = 0.65 pu (45 kW miss on 0.90 pu feeder) against online measured X_est (≥50 kW inside 50 ms).',
    recommendedUseFixedX: true,
  },
  {
    id: 'T3',
    shortLabel: 'T3 6×Sags',
    title: 'T3 — Six 50% Sags in 88 s (4× Time)',
    durationS: 22.0, // Compresses 88 s thermal/energy sequence cleanly for live inspection
    defaultScr: 2.0,
    defaultXTrue: 0.65,
    description:
      'Six 200 ms 50% sags demonstrating E_room draw, active energy return (680/720 V), 790/800 V chopper firing, and live n_dip budget.',
  },
  {
    id: 'T11',
    shortLabel: 'T11 Derate',
    title: 'T11 — Low Margin & Chopper Derating',
    durationS: 20.0,
    defaultScr: 2.0,
    defaultXTrue: 0.65,
    recommendedBank: 'lean',
    recommendedAmbient: 45,
    description:
      'Lean 5.5 F bank at 45 °C ambient under repeated sags. Layer 5 tapers I_lim smoothly and issues SCADA derated notice — zero dip-count trip.',
  },
  {
    id: 'T4',
    shortLabel: 'T4 30° Jump',
    title: 'T4 — 30° Phase Jump (No RoCoF)',
    durationS: 2.0,
    defaultScr: 2.0,
    defaultXTrue: 0.65,
    description:
      'Abrupt 30° grid phase jump with constant 50 Hz frequency. Verifies SOGI + Kalman filter rejects false Layer 4 boost activation.',
  },
  {
    id: 'T9',
    shortLabel: 'T9 Combo',
    title: 'T9 — 50% Sag + 2.0 Hz/s Fall',
    durationS: 3.0,
    defaultScr: 1.5,
    defaultXTrue: 0.65,
    description:
      'Simultaneous 50% sag (200 ms) and -2.0 Hz/s fall. Holds boost during sag (Iq priority), waits 25 ms re-arm (>0.90 pu), then delivers ≥50 kW.',
  },
  {
    id: 'T10',
    shortLabel: 'T10 Unbal',
    title: 'T10 — Unbalanced Fault (NPC Midpoint)',
    durationS: 3.0,
    defaultScr: 2.0,
    defaultXTrue: 0.65,
    description:
      'Sustained 1-phase/2-phase fault at SCR 2.0. Negative-sequence K2 = 2.0 pu/pu active; all phase currents ≤1.20 pu and |V_C1 − V_C2| ≤ ±37.5 V.',
  },
];

export function getScenarioSpec(id: ScenarioId): ScenarioSpec {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}
