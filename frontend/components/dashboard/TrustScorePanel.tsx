'use client';

import { Service } from '@/lib/types';
import { clsx } from 'clsx';
import { useEffect, useRef, useState } from 'react';

interface TrustScorePanelProps {
  services: Service[];
  onServiceClick?: (service: Service) => void;
}

export function TrustScorePanel({ services, onServiceClick }: TrustScorePanelProps) {
  const [prevScores, setPrevScores] = useState<Record<string, number>>({});
  const [flashing, setFlashing] = useState<Set<string>>(new Set());

  useEffect(() => {
    const newFlashing = new Set<string>();
    services.forEach(s => {
      const prev = prevScores[s.id];
      if (prev !== undefined && s.trustScore < prev - 0.05) {
        newFlashing.add(s.id);
      }
    });
    if (newFlashing.size > 0) {
      setFlashing(newFlashing);
      const timer = setTimeout(() => setFlashing(new Set()), 1500);
      return () => clearTimeout(timer);
    }
    setPrevScores(Object.fromEntries(services.map(s => [s.id, s.trustScore])));
  }, [services]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-4">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-gray-300">Trust Scores</span>
        <span className="text-[10px] text-gray-500">Continuous decay model</span>
      </div>

      <div className="space-y-3">
        {services.map(svc => {
          const pct = Math.round(svc.trustScore * 100);
          const isFlashing = flashing.has(svc.id);
          const barColor =
            svc.trustScore >= 0.7 ? '#059669' :
            svc.trustScore >= 0.4 ? '#D97706' : '#C41E3A';

          return (
            <button
              key={svc.id}
              onClick={() => onServiceClick?.(svc)}
              className="w-full text-left group"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: barColor }}
                  />
                  <span className="text-xs text-gray-200 font-medium group-hover:text-white transition-colors">
                    {svc.name}
                  </span>
                  {svc.isQuarantined && (
                    <span className="text-[9px] text-purple-400 font-semibold bg-purple-900/40 px-1.5 py-0.5 rounded">QUARANTINED</span>
                  )}
                </div>
                <span className="text-xs font-bold tabular-nums" style={{ color: barColor }}>
                  {pct}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 rounded-full bg-[#252836] overflow-hidden">
                <div
                  className={clsx('h-full rounded-full transition-all duration-700', isFlashing && 'animate-pulse')}
                  style={{ width: `${pct}%`, backgroundColor: barColor }}
                />
              </div>

              {/* Sub-info */}
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[9px] text-gray-600">
                  Anomaly: <span className="text-gray-400">{(svc.anomalyScore * 100).toFixed(0)}%</span>
                </span>
                <span className="text-[9px] text-gray-600">
                  Blocked: <span className="text-gray-400">{svc.blockedCount.toLocaleString()}</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
