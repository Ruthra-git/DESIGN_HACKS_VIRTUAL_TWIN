import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PART_CATALOG } from './sim/constants';
import { getScenarioSpec } from './sim/scenarios';
import {
  createInitialTwinState,
  stepTwin,
  type InternalMemory,
} from './sim/engine';
import type {
  BackdropMode,
  CameraPreset,
  CutawayState,
  HardwareConfig,
  PartId,
  ScenarioId,
  TwinState,
} from './types/twin';
import { TwinViewport } from './three/TwinViewport';
import { TopBar } from './components/TopBar';
import { LeftInspector } from './components/LeftInspector';
import { RightTelemetry } from './components/RightTelemetry';
import { BottomDock } from './components/BottomDock';

const DEFAULT_CONFIG: HardwareConfig = {
  powerStage: 'igbt',
  bankConfig: 'full',
  esrState: 'bol',
  inertiaMode: 'fixed',
  vRefStandby: 680,
  ambientC: 35,
  fanDegraded: false,
  useFixedXEst: false,
  scr: 2.0,
};

export function App() {
  const [config, setConfig] = useState<HardwareConfig>(DEFAULT_CONFIG);
  const [cutaway, setCutaway] = useState<CutawayState>({
    enclosure: true, // Start open so all realistic hardware assemblies are immediately inspectable
    pcmCavity: false,
    npcCover: false,
    transformer: false,
  });
  const [explode, setExplode] = useState(0);
  const [backdrop, setBackdrop] = useState<BackdropMode>('studio');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [cameraPresetSeq, setCameraPresetSeq] = useState(0);
  const [selectedPart, setSelectedPart] = useState<PartId | null>(null);
  const [hoveredPart, setHoveredPart] = useState<PartId | null>(null);

  const [running, setRunning] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [bottomOpen, setBottomOpen] = useState(true);

  const initRef = useRef<{ state: TwinState; mem: InternalMemory } | null>(null);
  if (!initRef.current) {
    initRef.current = createInitialTwinState('NOMINAL', DEFAULT_CONFIG);
  }
  const twinRef = useRef<TwinState>(initRef.current.state);
  const memRef = useRef<InternalMemory>(initRef.current.mem);
  const configRef = useRef<HardwareConfig>(config);
  configRef.current = config;

  const [uiState, setUiState] = useState<TwinState>(initRef.current.state);

  const startScenario = useCallback(
    (scenarioId: ScenarioId, overrideCfg?: Partial<HardwareConfig>) => {
      const spec = getScenarioSpec(scenarioId);
      const nextCfg: HardwareConfig = {
        ...configRef.current,
        scr: spec.defaultScr,
        ...(spec.recommendedBank ? { bankConfig: spec.recommendedBank } : {}),
        ...(spec.recommendedAmbient ? { ambientC: spec.recommendedAmbient } : {}),
        ...(spec.recommendedUseFixedX !== undefined
          ? { useFixedXEst: spec.recommendedUseFixedX }
          : { useFixedXEst: false }),
        ...(overrideCfg ?? {}),
      };
      setConfig(nextCfg);
      configRef.current = nextCfg;
      const fresh = createInitialTwinState(scenarioId, nextCfg);
      twinRef.current = fresh.state;
      memRef.current = fresh.mem;
      setUiState(fresh.state);
      setRunning(true);
    },
    []
  );

  const handleConfigChange = useCallback((patch: Partial<HardwareConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      configRef.current = next;
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    startScenario(twinRef.current.scenario, configRef.current);
  }, [startScenario]);

  const handleCameraPreset = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    setCameraPresetSeq((s) => s + 1);
  }, []);

  // Real-time physics & 5-layer control simulation stepper
  useEffect(() => {
    if (!running) return;
    let lastUiPush = performance.now();
    const timer = window.setInterval(() => {
      const subSteps = 3;
      const dtTotal = 0.025 * simSpeed;
      const dtSub = dtTotal / subSteps;
      let cur = twinRef.current;
      for (let i = 0; i < subSteps; i++) {
        cur = stepTwin(cur, memRef.current, configRef.current, dtSub);
      }
      twinRef.current = cur;
      const now = performance.now();
      if (now - lastUiPush >= 75) {
        lastUiPush = now;
        setUiState(cur);
      }
    }, 25);
    return () => window.clearInterval(timer);
  }, [running, simSpeed]);

  const shellClass = [
    'app-shell',
    !leftOpen ? 'left-collapsed' : '',
    !rightOpen ? 'right-collapsed' : '',
    !bottomOpen ? 'bottom-collapsed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const hoveredMeta = hoveredPart ? PART_CATALOG[hoveredPart] : null;

  return (
    <div className={shellClass}>
      <TopBar
        config={config}
        scenario={uiState.scenario}
        running={running}
        simSpeed={simSpeed}
        backdrop={backdrop}
        committed={uiState.committed}
        hardTrip={uiState.hardTrip}
        leftOpen={leftOpen}
        rightOpen={rightOpen}
        bottomOpen={bottomOpen}
        onToggleRun={() => setRunning((r) => !r)}
        onReset={handleReset}
        onSpeedChange={setSimSpeed}
        onToggleBackdrop={() => setBackdrop((b) => (b === 'studio' ? 'slate' : 'studio'))}
        onToggleLeft={() => setLeftOpen((v) => !v)}
        onToggleRight={() => setRightOpen((v) => !v)}
        onToggleBottom={() => setBottomOpen((v) => !v)}
      />

      <LeftInspector
        config={config}
        cutaway={cutaway}
        explode={explode}
        selectedPart={selectedPart}
        onConfigChange={handleConfigChange}
        onCutawayChange={(p) => setCutaway((c) => ({ ...c, ...p }))}
        onExplodeChange={setExplode}
        onCameraPreset={handleCameraPreset}
        onSelectPart={setSelectedPart}
      />

      <main className="viewport-area">
        <TwinViewport
          twinRef={twinRef}
          config={config}
          cutaway={cutaway}
          explode={explode}
          backdrop={backdrop}
          cameraPreset={cameraPreset}
          cameraPresetSeq={cameraPresetSeq}
          selectedPart={selectedPart}
          onSelectPart={setSelectedPart}
          onHoverPart={setHoveredPart}
        />

        {/* Minimal CAD-style corner chips (zero sci-fi HUD overlays) */}
        <div className="viewport-overlay-tl">
          <div className="viewport-chip mono">
            <span className={`dot ${uiState.hardTrip ? 'fault' : uiState.faultActive ? 'warn' : 'ok'}`} />
            {uiState.scenario} · t={uiState.time.toFixed(2)}s · Vdc {uiState.vDc.toFixed(0)} V
          </div>
          {hoveredMeta && (
            <div className="viewport-chip">
              <strong style={{ fontWeight: 600 }}>{hoveredMeta.name}</strong>
              <span style={{ color: 'var(--text-muted)' }}>· {hoveredMeta.spec}</span>
            </div>
          )}
        </div>

        <div className="viewport-overlay-tr">
          {uiState.chopperActive && (
            <div className="viewport-chip mono" style={{ borderColor: '#BF5C50', color: '#F0C4BE' }}>
              CHOPPER ACTIVE · 1.9 Ω ({uiState.chopperEnergyMj.toFixed(2)} MJ)
            </div>
          )}
          {uiState.probeActive && (
            <div className="viewport-chip mono" style={{ borderColor: '#648EA3', color: '#B4D3E3' }}>
              ±0.5° X_est PROBE · {uiState.xEstPu.toFixed(2)} pu
            </div>
          )}
        </div>

        <div className="viewport-overlay-bl">
          <div className="viewport-chip" style={{ fontSize: 10, color: 'var(--text-secondary)' }}>
            Drag: Orbit · Right-drag: Pan · Scroll: Zoom · Click part: Inspect
          </div>
        </div>
      </main>

      <RightTelemetry state={uiState} />

      <BottomDock
        state={uiState}
        open={bottomOpen}
        onToggleOpen={() => setBottomOpen((v) => !v)}
        onSelectScenario={(id) => startScenario(id)}
      />
    </div>
  );
}

export default App;
