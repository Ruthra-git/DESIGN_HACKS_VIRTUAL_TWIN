import React from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  PanelLeft,
  PanelRight,
  PanelBottom,
  Sun,
  Moon,
} from 'lucide-react';
import type { BackdropMode, HardwareConfig, ScenarioId } from '../types/twin';

interface TopBarProps {
  config: HardwareConfig;
  scenario: ScenarioId;
  running: boolean;
  simSpeed: number;
  backdrop: BackdropMode;
  committed: boolean;
  hardTrip: boolean;
  leftOpen: boolean;
  rightOpen: boolean;
  bottomOpen: boolean;
  onToggleRun: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onToggleBackdrop: () => void;
  onToggleLeft: () => void;
  onToggleRight: () => void;
  onToggleBottom: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  config,
  scenario,
  running,
  simSpeed,
  backdrop,
  committed,
  hardTrip,
  leftOpen,
  rightOpen,
  bottomOpen,
  onToggleRun,
  onReset,
  onSpeedChange,
  onToggleBackdrop,
  onToggleLeft,
  onToggleRight,
  onToggleBottom,
}) => {
  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <div
          style={{
            width: 8,
            height: 22,
            background: '#5B9A7C',
            borderRadius: 2,
            flexShrink: 0,
          }}
        />
        <div style={{ minWidth: 0, overflow: 'hidden' }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, letterSpacing: '0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            E-02 Hybrid Grid-Forming Support Unit
          </div>
          <div style={{ fontSize: 9.5, color: 'var(--text-muted)', letterSpacing: '0.03em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} className="mono">
            500 kVA · 415 V · 50 Hz · SCR {config.scr.toFixed(1)} · Zbase 344.45 mΩ · IP66 Skid
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span className="badge info mono">
          {config.powerStage === 'sic' ? '15 kHz SiC' : '10 kHz IGBT'}
        </span>
        <span className="badge mono">
          {config.bankConfig === 'lean' ? 'LEAN 5.5 F' : '5S1P 12.4 F'}
        </span>
        <span className={`badge mono ${config.esrState === 'eol' ? 'warn' : ''}`}>
          {config.esrState === 'eol' ? 'ESR 130 mΩ EOL' : 'ESR 65 mΩ BOL'}
        </span>
        <span className={`badge mono ${hardTrip ? 'fault' : committed ? 'ok' : 'warn'}`}>
          {hardTrip ? 'HARD TRIP' : committed ? 'L5 COMMITTED' : 'SCADA DERATED'}
        </span>
        <span className="badge mono">{scenario}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <button className="btn sm" onClick={onToggleRun} title="Play / Pause Simulation">
          {running ? <Pause size={12} /> : <Play size={12} />}
          {running ? 'Pause' : 'Run'}
        </button>
        <button className="btn sm" onClick={onReset} title="Reset Current Scenario">
          <RotateCcw size={12} />
          Reset
        </button>
        <button
          className="btn sm mono"
          onClick={() => onSpeedChange(simSpeed === 1 ? 0.25 : simSpeed === 0.25 ? 2 : 1)}
          title="Simulation time scale"
        >
          {simSpeed}×
        </button>
        <div style={{ width: 1, height: 18, background: 'var(--border-hairline)', margin: '0 2px' }} />
        <button
          className="btn sm"
          onClick={onToggleBackdrop}
          title="Toggle neutral studio backdrop"
        >
          {backdrop === 'studio' ? <Moon size={12} /> : <Sun size={12} />}
          {backdrop === 'studio' ? 'Slate' : 'Studio'}
        </button>
        <button className={`btn sm ${leftOpen ? 'active' : ''}`} onClick={onToggleLeft} title="Toggle Hardware Inspector">
          <PanelLeft size={12} />
        </button>
        <button className={`btn sm ${rightOpen ? 'active' : ''}`} onClick={onToggleRight} title="Toggle Control Telemetry">
          <PanelRight size={12} />
        </button>
        <button className={`btn sm ${bottomOpen ? 'active' : ''}`} onClick={onToggleBottom} title="Toggle Oscilloscope Dock">
          <PanelBottom size={12} />
        </button>
      </div>
    </header>
  );
};
