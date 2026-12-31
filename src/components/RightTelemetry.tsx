import React from 'react';
import { Activity, ShieldCheck, Thermometer, Gauge } from 'lucide-react';
import { getScenarioSpec } from '../sim/scenarios';
import type { TwinState } from '../types/twin';

interface RightTelemetryProps {
  state: TwinState;
}

export const RightTelemetry: React.FC<RightTelemetryProps> = ({ state }) => {
  const spec = getScenarioSpec(state.scenario);
  const eRoomMax = state.capacitanceF * 0.5 * (790 ** 2 - 650 ** 2) / 1000;
  const eRoomPct = Math.max(0, Math.min(100, (state.eRoomKj / Math.max(1, eRoomMax)) * 100));
  const tjPct = Math.max(0, Math.min(100, (state.tJ / 125) * 100));
  const tchPct = Math.max(0, Math.min(100, (state.tChopper / 240) * 100));
  const midAbs = Math.abs(state.vMidpointDiff);

  return (
    <aside className="right-panel">
      {/* Layer 5 Commit Rule */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <ShieldCheck size={12} /> Layer 5 Commit Rule
          </span>
          <span className={`badge ${state.hardTrip ? 'fault' : state.committed ? 'ok' : 'warn'}`}>
            {state.hardTrip ? 'TRIP' : state.committed ? 'COMMIT ≥50 kW' : 'SCADA DERATE'}
          </span>
        </div>

        <div className="kv-grid" style={{ marginBottom: 6 }}>
          <div className="kv-cell">
            <span className="kv-label">ΔP* Commit</span>
            <span className={`kv-value ${state.committed ? 'ok' : 'warn'}`}>
              {state.dPStarPu.toFixed(3)} pu
            </span>
          </div>
          <div className="kv-cell">
            <span className="kv-label">I_lim Cap</span>
            <span className="kv-value">{state.iLimPu.toFixed(2)} pu</span>
          </div>
          <div className="kv-cell">
            <span className="kv-label">E_room (&lt;790 V)</span>
            <span className="kv-value">{state.eRoomKj.toFixed(0)} kJ</span>
          </div>
          <div className="kv-cell">
            <span className="kv-label">E_use (&gt;650 V)</span>
            <span className="kv-value info">{state.eUseKj.toFixed(0)} kJ</span>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-secondary)', marginBottom: 3 }}>
          <span>n_dip Budget (min Tj / Tch / E)</span>
          <span className="mono" style={{ fontWeight: 600 }}>
            {state.nDip} <span style={{ color: 'var(--text-muted)' }}>({state.nDipTj}/{state.nDipTch}/{state.nDipEnergy})</span>
          </span>
        </div>
        <div className="meter-track" style={{ marginBottom: 6 }}>
          <div
            className="meter-fill"
            style={{
              width: `${eRoomPct}%`,
              backgroundColor: state.curtailmentActive ? '#BF5C50' : '#5B9A7C',
            }}
          />
        </div>

        {!state.committed && (
          <div
            style={{
              fontSize: 10,
              color: '#E5C17A',
              background: 'var(--accent-amber-bg)',
              border: '1px solid var(--accent-amber)',
              borderRadius: 3,
              padding: '4px 6px',
            }}
          >
            SCADA Notice: {state.derateReason || 'Headroom below 0.11 pu'} — delivering available support without dip-count trip.
          </div>
        )}
        {state.hardTrip && (
          <div
            style={{
              fontSize: 10,
              color: '#F0C4BE',
              background: 'var(--accent-fault-bg)',
              border: '1px solid var(--accent-fault)',
              borderRadius: 3,
              padding: '4px 6px',
              marginTop: 4,
            }}
          >
            HARD LIMIT TRIP: {state.hardTripReason}
          </div>
        )}
      </div>

      {/* Live Electrical & Layer 4 Readouts */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Gauge size={12} /> Grid & Layer 4 Telemetry
          </span>
          <span className={`badge ${state.probeActive ? 'info' : 'mono'}`}>
            {state.probeActive ? '±0.5° PROBE' : state.boostArmState}
          </span>
        </div>

        <div className="kv-grid">
          <div className="kv-cell">
            <span className="kv-label">V_PCC / f_grid</span>
            <span className={`kv-value ${state.vPccPu < 0.88 ? 'warn' : ''}`}>
              {state.vPccPu.toFixed(2)} pu · {state.freqHz.toFixed(2)}
            </span>
          </div>
          <div className="kv-cell">
            <span className="kv-label">KF RoCoF (10 kHz)</span>
            <span className={`kv-value ${Math.abs(state.rocofKf) > 1.5 ? 'warn' : ''}`}>
              {state.rocofKf >= 0 ? '+' : ''}
              {state.rocofKf.toFixed(2)} Hz/s
            </span>
          </div>
          <div className="kv-cell">
            <span className="kv-label">X_est / X_true</span>
            <span className={`kv-value ${Math.abs(state.xEstPu - state.xTruePu) / state.xTruePu > 0.15 ? 'warn' : 'ok'}`}>
              {state.xEstPu.toFixed(2)} / {state.xTruePu.toFixed(2)}
            </span>
          </div>
          <div className="kv-cell">
            <span className="kv-label">Δθ Step / H_act</span>
            <span className="kv-value info">
              {state.deltaAngleDeg.toFixed(2)}° · {state.hActive.toFixed(2)} s
            </span>
          </div>
          <div className="kv-cell">
            <span className="kv-label">DC Bus / ESR</span>
            <span className={`kv-value ${state.chopperActive ? 'fault' : state.curtailmentActive ? 'warn' : ''}`}>
              {state.vDc.toFixed(0)} V · {state.esrMohm} mΩ
            </span>
          </div>
          <div className="kv-cell">
            <span className="kv-label">|V_C1 − V_C2|</span>
            <span className={`kv-value ${midAbs > 37.5 ? 'fault' : midAbs > 25 ? 'warn' : 'ok'}`}>
              {state.vMidpointDiff >= 0 ? '+' : ''}
              {state.vMidpointDiff.toFixed(1)} V
            </span>
          </div>
        </div>
      </div>

      {/* Thermal & RT50 PCM Buffer */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Thermometer size={12} /> Thermal & RT50 PCM
          </span>
          <span className={`badge ${state.chopperActive ? 'fault' : state.pcmMeltFrac > 0.05 ? 'warn' : ''}`}>
            {state.chopperActive ? 'CHOPPER ON' : state.pcmMeltFrac > 0.05 ? `PCM ${(state.pcmMeltFrac * 100).toFixed(0)}%` : 'COOLING'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 2 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Junction T_j (max 125 °C)</span>
              <span className="mono">{state.tJ.toFixed(1)} °C</span>
            </div>
            <div className="meter-track">
              <div
                className="meter-fill"
                style={{ width: `${tjPct}%`, backgroundColor: state.tJ > 110 ? '#BF5C50' : '#5B9A7C' }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 2 }}>
              <span style={{ color: 'var(--text-secondary)' }}>RT50 PCM Cavity (50.8 °C plateau)</span>
              <span className="mono">
                {state.tPcm.toFixed(1)} °C · {(state.pcmMeltFrac * 100).toFixed(0)}% melt
              </span>
            </div>
            <div className="meter-track">
              <div
                className="meter-fill"
                style={{
                  width: `${Math.max(4, state.pcmMeltFrac * 100)}%`,
                  backgroundColor: state.pcmMeltFrac > 0.01 ? '#C49645' : '#648EA3',
                }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 2 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Chopper 1.9 Ω (max 240 °C)</span>
              <span className="mono">
                {state.tChopper.toFixed(1)} °C · {state.chopperEnergyMj.toFixed(2)} MJ
              </span>
            </div>
            <div className="meter-track">
              <div
                className="meter-fill"
                style={{ width: `${tchPct}%`, backgroundColor: state.tChopper > 180 ? '#BF5C50' : '#B87B50' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 5-Layer Hierarchy Status */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Activity size={12} /> 5-Layer Control Stack
          </span>
          <span className="mono" style={{ fontSize: 9.5, color: 'var(--text-muted)' }}>
            5 ms WD {state.watchdogOk ? 'OK' : 'TRIP'}
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {state.layers.map((l) => (
            <div key={l.id} className="layer-row">
              <span className="layer-id">{l.id}</span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 500, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {l.name}
                </div>
                <div style={{ fontSize: 9.5, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} className="mono">
                  {l.detail}
                </div>
              </div>
              <span className={`dot ${l.state}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Verification Checks for Current Scenario */}
      <div className="card">
        <div className="card-title">
          <span>{spec.shortLabel} Pass Criteria</span>
          <span className="mono" style={{ color: 'var(--text-muted)' }}>
            t = {state.time.toFixed(2)} s
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {state.checks.map((c) => (
            <div
              key={c.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
                padding: '4px 6px',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-hairline)',
                borderRadius: 3,
                fontSize: 10,
              }}
            >
              <div>
                <div style={{ color: 'var(--text-primary)' }}>{c.label}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 9.2 }} className="mono">
                  {c.target}
                </div>
              </div>
              <span
                className={`badge mono ${
                  c.status === 'pass'
                    ? 'ok'
                    : c.status === 'warn'
                    ? 'warn'
                    : c.status === 'fail'
                    ? 'fault'
                    : ''
                }`}
              >
                {c.actual}
              </span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
