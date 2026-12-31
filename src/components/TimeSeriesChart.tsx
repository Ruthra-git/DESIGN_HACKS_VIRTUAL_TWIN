import React, { useEffect, useRef } from 'react';
import type { TelemetrySample } from '../types/twin';

export interface ChartTrace {
  label: string;
  color: string;
  dashed?: boolean;
  accessor: (s: TelemetrySample) => number;
}

interface TimeSeriesChartProps {
  title: string;
  unit: string;
  history: TelemetrySample[];
  yMin: number;
  yMax: number;
  traces: ChartTrace[];
  refLines?: { y: number; color: string; label?: string }[];
}

export const TimeSeriesChart: React.FC<TimeSeriesChartProps> = ({
  title,
  unit,
  history,
  yMin,
  yMax,
  traces,
  refLines,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const w = wrap.clientWidth;
    const h = wrap.clientHeight;
    if (w < 10 || h < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const padL = 34;
    const padR = 5;
    const padT = 4;
    const padB = 4;
    const pw = Math.max(10, w - padL - padR);
    const ph = Math.max(10, h - padT - padB);

    const mapY = (v: number) => {
      const clamped = Math.max(yMin, Math.min(yMax, v));
      return padT + ph - ((clamped - yMin) / Math.max(1e-6, yMax - yMin)) * ph;
    };

    // Subtle hairline grid
    ctx.strokeStyle = 'rgba(46, 71, 60, 0.55)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#758B80';
    ctx.font = '9px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const ticks = [yMin, (yMin + yMax) * 0.5, yMax];
    ticks.forEach((tv) => {
      const py = Math.round(mapY(tv)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(padL, py);
      ctx.lineTo(w - padR, py);
      ctx.stroke();
      const fmt = Math.abs(yMax - yMin) <= 10 ? tv.toFixed(1) : Math.round(tv).toString();
      ctx.fillText(fmt, padL - 4, py);
    });

    // Reference limit lines
    if (refLines) {
      refLines.forEach((rl) => {
        const py = Math.round(mapY(rl.y)) + 0.5;
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = rl.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, py);
        ctx.lineTo(w - padR, py);
        ctx.stroke();
        ctx.restore();
      });
    }

    if (history.length < 2) return;

    const t0 = history[0].t;
    const t1 = history[history.length - 1].t;
    const tSpan = Math.max(0.5, t1 - t0);

    traces.forEach((tr) => {
      ctx.save();
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = tr.dashed ? 1.15 : 1.5;
      if (tr.dashed) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i < history.length; i++) {
        const s = history[i];
        const px = padL + ((s.t - t0) / tSpan) * pw;
        const py = mapY(tr.accessor(s));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    });
  }, [history, yMin, yMax, traces, refLines]);

  const latest = history[history.length - 1];

  return (
    <div className="chart-card">
      <div className="chart-head">
        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
          {title} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{unit}</span>
        </span>
        <div className="chart-legend">
          {traces.map((tr) => (
            <span key={tr.label} className="legend-item" style={{ color: tr.color }}>
              <span className="legend-swatch" style={{ background: tr.color }} />
              {tr.label}
              {latest && (
                <span style={{ color: 'var(--text-secondary)' }}>
                  {Math.abs(yMax - yMin) <= 10
                    ? tr.accessor(latest).toFixed(2)
                    : Math.round(tr.accessor(latest))}
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
      <div ref={wrapRef} style={{ flex: 1, minHeight: 0, width: '100%', position: 'relative' }}>
        <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
      </div>
    </div>
  );
};
