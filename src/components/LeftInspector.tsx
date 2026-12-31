import React from 'react';
import { Eye, Layers, SlidersHorizontal, Box } from 'lucide-react';
import { PART_CATALOG } from '../sim/constants';
import type {
  CameraPreset,
  CutawayState,
  HardwareConfig,
  PartId,
} from '../types/twin';

interface LeftInspectorProps {
  config: HardwareConfig;
  cutaway: CutawayState;
  explode: number;
  selectedPart: PartId | null;
  onConfigChange: (patch: Partial<HardwareConfig>) => void;
  onCutawayChange: (patch: Partial<CutawayState>) => void;
  onExplodeChange: (val: number) => void;
  onCameraPreset: (preset: CameraPreset) => void;
  onSelectPart: (part: PartId | null) => void;
}

const ToggleRow: React.FC<{
  label: string;
  sub?: string;
  checked: boolean;
  onChange: () => void;
}> = ({ label, sub, checked, onChange }) => (
  <div className="toggle-row">
    <div style={{ minWidth: 0 }}>
      <div className="toggle-label">{label}</div>
      {sub && <div className="toggle-sub">{sub}</div>}
    </div>
    <button
      type="button"
      className={`switch ${checked ? 'on' : ''}`}
      onClick={onChange}
      aria-pressed={checked}
    />
  </div>
);

export const LeftInspector: React.FC<LeftInspectorProps> = ({
  config,
  cutaway,
  explode,
  selectedPart,
  onConfigChange,
  onCutawayChange,
  onExplodeChange,
  onCameraPreset,
  onSelectPart,
}) => {
  const partMeta = selectedPart ? PART_CATALOG[selectedPart] : null;

  return (
    <aside className="left-panel">
      {/* 3D Assembly Controls */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Layers size={12} /> Assembly & Cutaway
          </span>
          <span className="mono" style={{ color: 'var(--text-primary)' }}>
            {Math.round(explode * 100)}%
          </span>
        </div>

        <div className="slider-wrap" style={{ marginBottom: 8 }}>
          <div className="slider-header">
            <span style={{ color: 'var(--text-secondary)' }}>Exploded View</span>
            <button
              className="btn sm"
              style={{ padding: '1px 5px', fontSize: 9.5 }}
              onClick={() => onExplodeChange(explode > 0.1 ? 0 : 0.72)}
            >
              {explode > 0.1 ? 'Collapse' : 'Explode'}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={explode}
            onChange={(e) => onExplodeChange(parseFloat(e.target.value))}
          />
        </div>

        <ToggleRow
          label="IP66 Enclosure Cutaway"
          sub="Swing open doors & lift hood"
          checked={cutaway.enclosure}
          onChange={() => onCutawayChange({ enclosure: !cutaway.enclosure })}
        />
        <ToggleRow
          label="RT50 PCM Cavity Section"
          sub="Reveal pin-fins & paraffin wax"
          checked={cutaway.pcmCavity}
          onChange={() => onCutawayChange({ pcmCavity: !cutaway.pcmCavity })}
        />
        <ToggleRow
          label="3L-NPC Shroud Off"
          sub="Expose IGBT/SiC gate drivers"
          checked={cutaway.npcCover}
          onChange={() => onCutawayChange({ npcCover: !cutaway.npcCover })}
        />
        <ToggleRow
          label="Dyn11 Transformer Open"
          sub="Reveal core & K≥4 windings"
          checked={cutaway.transformer}
          onChange={() => onCutawayChange({ transformer: !cutaway.transformer })}
        />

        <div className="divider" />
        <div className="card-title" style={{ marginBottom: 5 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Eye size={11} /> Inspection Views
          </span>
        </div>
        <div className="btn-group-3">
          {(
            [
              ['iso', 'ISO'],
              ['front', 'Front'],
              ['power', '3L-NPC'],
              ['bank', '5S1P'],
              ['thermal', 'PCM'],
              ['control', 'C2000'],
            ] as const
          ).map(([id, lbl]) => (
            <button key={id} className="btn sm" onClick={() => onCameraPreset(id)}>
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Hardware Architecture Toggles */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <SlidersHorizontal size={12} /> Hardware & Control Config
          </span>
        </div>

        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>
          Power Stage Topology (3L-NPC)
        </div>
        <div className="btn-group" style={{ marginBottom: 7 }}>
          <button
            className={`btn sm ${config.powerStage === 'igbt' ? 'active' : ''}`}
            onClick={() => onConfigChange({ powerStage: 'igbt' })}
          >
            10 kHz IGBT
          </button>
          <button
            className={`btn sm ${config.powerStage === 'sic' ? 'active' : ''}`}
            onClick={() => onConfigChange({ powerStage: 'sic' })}
          >
            15 kHz SiC
          </button>
        </div>

        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>
          Supercapacitor DC-Link (5S1P)
        </div>
        <div className="btn-group" style={{ marginBottom: 7 }}>
          <button
            className={`btn sm ${config.bankConfig === 'full' ? 'active' : ''}`}
            onClick={() => onConfigChange({ bankConfig: 'full' })}
          >
            12.4 F Full
          </button>
          <button
            className={`btn sm ${config.bankConfig === 'lean' ? 'warn-active' : ''}`}
            onClick={() => onConfigChange({ bankConfig: 'lean' })}
          >
            Lean 5.5 F
          </button>
        </div>

        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>
          Bank ESR Aging Limit
        </div>
        <div className="btn-group" style={{ marginBottom: 7 }}>
          <button
            className={`btn sm ${config.esrState === 'bol' ? 'active' : ''}`}
            onClick={() => onConfigChange({ esrState: 'bol' })}
          >
            65 mΩ BOL
          </button>
          <button
            className={`btn sm ${config.esrState === 'eol' ? 'warn-active' : ''}`}
            onClick={() => onConfigChange({ esrState: 'eol' })}
          >
            130 mΩ EOL
          </button>
        </div>

        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>
          Layer 3 Inertia Law
        </div>
        <div className="btn-group" style={{ marginBottom: 7 }}>
          <button
            className={`btn sm ${config.inertiaMode === 'fixed' ? 'active' : ''}`}
            onClick={() => onConfigChange({ inertiaMode: 'fixed' })}
          >
            Fixed H=1.5 s
          </button>
          <button
            className={`btn sm ${config.inertiaMode === 'adaptive' ? 'active' : ''}`}
            onClick={() => onConfigChange({ inertiaMode: 'adaptive' })}
          >
            Mode B Adapt.
          </button>
        </div>

        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 3 }}>
          Grid Strength (SCR) / Standby V_ref
        </div>
        <div className="btn-group-3" style={{ marginBottom: 6 }}>
          {([1.5, 2.0, 2.5] as const).map((s) => (
            <button
              key={s}
              className={`btn sm mono ${config.scr === s ? 'active' : ''}`}
              onClick={() => onConfigChange({ scr: s })}
            >
              SCR {s.toFixed(1)}
            </button>
          ))}
        </div>
        <div className="btn-group" style={{ marginBottom: 7 }}>
          <button
            className={`btn sm mono ${config.vRefStandby === 680 ? 'active' : ''}`}
            onClick={() => onConfigChange({ vRefStandby: 680 })}
          >
            680 V Calm
          </button>
          <button
            className={`btn sm mono ${config.vRefStandby === 720 ? 'active' : ''}`}
            onClick={() => onConfigChange({ vRefStandby: 720 })}
          >
            720 V Storm
          </button>
        </div>

        <div className="slider-wrap" style={{ marginBottom: 6 }}>
          <div className="slider-header">
            <span style={{ color: 'var(--text-secondary)' }}>Ambient Temperature</span>
            <span className="mono">{config.ambientC} °C</span>
          </div>
          <input
            type="range"
            min={25}
            max={48}
            step={1}
            value={config.ambientC}
            onChange={(e) => onConfigChange({ ambientC: parseInt(e.target.value, 10) })}
          />
        </div>

        <ToggleRow
          label="Degraded Fan (PCM Test)"
          sub="Holds 50.8 °C RT50 plateau"
          checked={config.fanDegraded}
          onChange={() => onConfigChange({ fanDegraded: !config.fanDegraded })}
        />
        <ToggleRow
          label="Fix X_est = 0.65 pu"
          sub="T13 comparison vs measured"
          checked={config.useFixedXEst}
          onChange={() => onConfigChange({ useFixedXEst: !config.useFixedXEst })}
        />
      </div>

      {/* Selected Component Spec Card */}
      <div className="card">
        <div className="card-title">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Box size={12} /> Component Inspector
          </span>
          {selectedPart && (
            <button
              className="btn sm"
              style={{ padding: '1px 5px', fontSize: 9.5 }}
              onClick={() => onSelectPart(null)}
            >
              Clear
            </button>
          )}
        </div>
        {partMeta ? (
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
              {partMeta.name}
            </div>
            <div style={{ fontSize: 10, color: 'var(--accent-nominal)', marginBottom: 5 }} className="mono">
              {partMeta.subsystem} · {partMeta.spec}
            </div>
            <p style={{ fontSize: 10.5, color: 'var(--text-secondary)', lineHeight: 1.42, marginBottom: 7 }}>
              {partMeta.detail}
            </p>
            <div className="kv-grid">
              {partMeta.metrics.map((m) => (
                <div key={m.label} className="kv-cell">
                  <span className="kv-label">{m.label}</span>
                  <span className="kv-value" style={{ fontSize: 11 }}>{m.value}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)', lineHeight: 1.4 }}>
            Click any 3D subsystem in the viewport (5S1P bank, 3L-NPC legs, laminated busbar, RT50 PCM cold plate, braking chopper, LCL/SPD, Dyn11 transformer, C2000 rack, or safety MCU) to inspect exact specs.
          </div>
        )}
      </div>
    </aside>
  );
};
