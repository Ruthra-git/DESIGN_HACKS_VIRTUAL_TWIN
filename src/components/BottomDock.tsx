import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { SCENARIOS, getScenarioSpec } from '../sim/scenarios';
import type { ScenarioId, TwinState } from '../types/twin';
import { TimeSeriesChart } from './TimeSeriesChart';

interface BottomDockProps {
  state: TwinState;
  open: boolean;
  onToggleOpen: () => void;
  onSelectScenario: (id: ScenarioId) => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  state,
  open,
  onToggleOpen,
  onSelectScenario,
}) => {
  const spec = getScenarioSpec(state.scenario);
  const h = state.history;

  return (
    <section className="bottom-dock">
      <div className="scenario-header">
        <div className="scenario-pills">
          <span
            style={{
              fontSize: 9.5,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              marginRight: 4,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Tests T1–T13
          </span>
          {SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              className={`btn sm ${state.scenario === sc.id ? 'active' : ''}`}
              onClick={() => onSelectScenario(sc.id)}
              title={sc.description}
            >
              {sc.shortLabel}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span
            className="mono scenario-title-text"
            style={{ fontSize: 10, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}
          >
            {spec.title} · {Math.round(state.scenarioProgress * 100)}%
          </span>
          <button className="btn sm" onClick={onToggleOpen} title="Collapse/expand plots">
            {open ? <ChevronDown size={12} /> : <ChevronUp size={12} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="charts-grid">
          <TimeSeriesChart
            title="V_PCC"
            unit="(pu)"
            history={h}
            yMin={0.3}
            yMax={1.15}
            refLines={[
              { y: 0.88, color: 'rgba(196,150,69,0.5)' },
              { y: 0.5, color: 'rgba(191,92,80,0.45)' },
            ]}
            traces={[{ label: 'V', color: '#78B899', accessor: (s) => s.vPcc }]}
          />

          <TimeSeriesChart
            title="f / RoCoF"
            unit="(Hz | Hz/s)"
            history={h}
            yMin={-3.0}
            yMax={2.0}
            refLines={[
              { y: -1.5, color: 'rgba(196,150,69,0.55)' },
              { y: 0, color: 'rgba(117,139,128,0.4)' },
            ]}
            traces={[
              { label: 'Δf', color: '#7FA8BD', accessor: (s) => s.freq - 50 },
              { label: 'KF', color: '#D4A14E', accessor: (s) => s.rocof },
            ]}
          />

          <TimeSeriesChart
            title="P / Q"
            unit="(kW)"
            history={h}
            yMin={0}
            yMax={450}
            refLines={[{ y: 300, color: 'rgba(91,154,124,0.4)' }]}
            traces={[
              { label: 'P', color: '#78B899', accessor: (s) => s.pKw },
              {
                label: state.scenario === 'T13' ? 'Ref' : 'P65',
                color: '#C49645',
                dashed: true,
                accessor: (s) => s.pRefFixedKw,
              },
              { label: 'Q', color: '#7FA8BD', accessor: (s) => s.qKvar },
            ]}
          />

          <TimeSeriesChart
            title="I_abc rms"
            unit="(A)"
            history={h}
            yMin={0}
            yMax={950}
            refLines={[{ y: 834.7, color: 'rgba(191,92,80,0.65)' }]}
            traces={[
              { label: 'Ia', color: '#C77A62', accessor: (s) => s.ia },
              { label: 'Ib', color: '#8FB29F', accessor: (s) => s.ib },
              { label: 'Ic', color: '#89A4B3', accessor: (s) => s.ic },
            ]}
          />

          <TimeSeriesChart
            title="V_dc Link"
            unit="(V)"
            history={h}
            yMin={630}
            yMax={825}
            refLines={[
              { y: 790, color: 'rgba(196,150,69,0.55)' },
              { y: 800, color: 'rgba(191,92,80,0.65)' },
              { y: 650, color: 'rgba(117,139,128,0.45)' },
            ]}
            traces={[{ label: 'Vdc', color: '#C99A5B', accessor: (s) => s.vDc }]}
          />

          <TimeSeriesChart
            title="|V_C1−V_C2|"
            unit="(V)"
            history={h}
            yMin={-45}
            yMax={45}
            refLines={[
              { y: 37.5, color: 'rgba(191,92,80,0.6)' },
              { y: -37.5, color: 'rgba(191,92,80,0.6)' },
              { y: 0, color: 'rgba(117,139,128,0.35)' },
            ]}
            traces={[{ label: 'ΔV', color: '#89B0C4', accessor: (s) => s.vMidpoint }]}
          />

          <TimeSeriesChart
            title="T_j / T_PCM"
            unit="(°C)"
            history={h}
            yMin={25}
            yMax={135}
            refLines={[
              { y: 125, color: 'rgba(191,92,80,0.6)' },
              { y: 50.8, color: 'rgba(196,150,69,0.45)' },
            ]}
            traces={[
              { label: 'Tj', color: '#D47B6F', accessor: (s) => s.tJ },
              { label: 'PCM', color: '#7FA8BD', accessor: (s) => s.tPcm },
            ]}
          />

          <TimeSeriesChart
            title="T_chopper"
            unit="(°C)"
            history={h}
            yMin={25}
            yMax={255}
            refLines={[{ y: 240, color: 'rgba(191,92,80,0.6)' }]}
            traces={[
              { label: 'Tch', color: '#C98A5B', accessor: (s) => s.tChopper },
            ]}
          />
        </div>
      )}
    </section>
  );
};
