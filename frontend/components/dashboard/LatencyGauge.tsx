'use client';

import { useEffect, useRef, useState } from 'react';
import { LatencyMetrics } from '@/lib/types';

interface LatencyGaugeProps {
  metrics: LatencyMetrics;
}

export function LatencyGauge({ metrics }: LatencyGaugeProps) {
  const historyRef = useRef<number[]>([]);
  const [sparkData, setSparkData] = useState<number[]>([]);

  useEffect(() => {
    historyRef.current = [...historyRef.current.slice(-59), metrics.p95Ms];
    setSparkData([...historyRef.current]);
  }, [metrics]);

  const MAX_MS = 30;
  const p95 = Math.min(metrics.p95Ms, MAX_MS);
  const ratio = p95 / MAX_MS;

  // Arc geometry
  const R = 70, CX = 90, CY = 90;
  const START_ANGLE = Math.PI * 0.75;
  const SWEEP = Math.PI * 1.5;
  const arcEnd = START_ANGLE + SWEEP * ratio;

  const polar = (angle: number, r: number) => ({
    x: CX + r * Math.cos(angle),
    y: CY + r * Math.sin(angle),
  });

  const describeArc = (from: number, to: number, r: number) => {
    const s = polar(from, r), e = polar(to, r);
    const large = (to - from) > Math.PI ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  };

  const statusColor = p95 <= 15 ? '#059669' : p95 <= 25 ? '#D97706' : '#C41E3A';
  const statusLabel  = p95 <= 15 ? 'GOOD'    : p95 <= 25 ? 'ELEVATED' : 'HIGH';

  // Sparkline
  const maxSpark = Math.max(...sparkData, MAX_MS);
  const sparkPath = sparkData.map((v, i) => {
    const x = (i / (sparkData.length - 1)) * 180;
    const y = 36 - (v / maxSpark) * 36;
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-300">Proxy Latency</span>
        <span
          className="text-[10px] font-bold px-2 py-0.5 rounded-full"
          style={{ color: statusColor, backgroundColor: statusColor + '22', border: `1px solid ${statusColor}44` }}
        >
          {statusLabel}
        </span>
      </div>

      {/* Gauge */}
      <div className="flex justify-center">
        <svg width="180" height="110" viewBox="0 0 180 110">
          {/* Background track */}
          <path d={describeArc(START_ANGLE, START_ANGLE + SWEEP, R)} fill="none" stroke="#2D3148" strokeWidth="12" strokeLinecap="round" />
          {/* Green zone (≤15ms) */}
          <path d={describeArc(START_ANGLE, START_ANGLE + SWEEP * (15 / MAX_MS), R)} fill="none" stroke="#059669" strokeWidth="12" strokeOpacity="0.25" strokeLinecap="round" />
          {/* Value arc */}
          <path d={describeArc(START_ANGLE, arcEnd, R)} fill="none" stroke={statusColor} strokeWidth="12" strokeLinecap="round" />
          {/* Value text */}
          <text x={CX} y={CY + 8} textAnchor="middle" fill="white" fontSize="22" fontWeight="800" fontFamily="Inter, sans-serif">
            {metrics.p95Ms.toFixed(1)}
          </text>
          <text x={CX} y={CY + 24} textAnchor="middle" fill="#9CA3AF" fontSize="10" fontFamily="Inter, sans-serif">ms P95</text>
          {/* Budget label */}
          <text x="22" y="105" fill="#6B7280" fontSize="9" fontFamily="Inter, sans-serif">0ms</text>
          <text x="135" y="105" fill="#6B7280" fontSize="9" fontFamily="Inter, sans-serif">{MAX_MS}ms</text>
          <text x={CX} y="108" textAnchor="middle" fill="#059669" fontSize="9" fontFamily="Inter, sans-serif">budget: 15ms</text>
        </svg>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { label: 'P50',   value: `${metrics.p50Ms.toFixed(1)}ms` },
          { label: 'P99',   value: `${metrics.p99Ms.toFixed(1)}ms` },
          { label: 'RPS',   value: metrics.rps },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-lg bg-[#252836] p-2">
            <p className="text-[10px] text-gray-500">{label}</p>
            <p className="text-sm font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Cache split */}
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-[#252836] p-2">
          <p className="text-[10px] text-gray-500">Cache Hit</p>
          <p className="text-xs font-bold text-emerald-400">{metrics.cacheHitMs.toFixed(1)}ms</p>
          <p className="text-[9px] text-gray-600">{(metrics.cacheHitRate * 100).toFixed(0)}% of requests</p>
        </div>
        <div className="rounded-lg bg-[#252836] p-2">
          <p className="text-[10px] text-gray-500">Cache Miss</p>
          <p className="text-xs font-bold text-amber-400">{metrics.cacheMissMs.toFixed(1)}ms</p>
          <p className="text-[9px] text-gray-600">{((1 - metrics.cacheHitRate) * 100).toFixed(0)}% of requests</p>
        </div>
      </div>

      {/* Sparkline */}
      {sparkData.length > 1 && (
        <div>
          <p className="text-[10px] text-gray-500 mb-1">P95 — last 60s</p>
          <svg viewBox="0 0 180 40" className="w-full" preserveAspectRatio="none">
            {/* Budget line */}
            <line x1="0" y1={36 - (15 / maxSpark) * 36} x2="180" y2={36 - (15 / maxSpark) * 36}
              stroke="#05966922" strokeWidth="1" strokeDasharray="3,2" />
            <path d={sparkPath} fill="none" stroke={statusColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
    </div>
  );
}
