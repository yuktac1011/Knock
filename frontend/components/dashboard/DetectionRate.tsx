'use client';

import { MeshHealthMetrics } from '@/lib/types';

interface DetectionRateProps {
  health: MeshHealthMetrics;
}


export function DetectionRate({ health }: DetectionRateProps) {
  const detectionPct = (health.detectionRate * 100).toFixed(1);
  const fpPct        = (health.falsePositiveRate * 100).toFixed(1);

  return (
    <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-4 space-y-4">
      <span className="text-xs font-semibold text-gray-300">Detection Overview</span>

      {/* Detection rate ring */}
      <div className="flex items-center gap-5">
        <svg width="72" height="72" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r="28" fill="none" stroke="#252836" strokeWidth="8" />
          <circle cx="36" cy="36" r="28" fill="none" stroke="#059669" strokeWidth="8"
            strokeDasharray={`${2 * Math.PI * 28 * health.detectionRate} ${2 * Math.PI * 28 * (1 - health.detectionRate)}`}
            strokeDashoffset={2 * Math.PI * 28 * 0.25}
            strokeLinecap="round"
          />
          <text x="36" y="40" textAnchor="middle" fill="white" fontSize="13" fontWeight="800" fontFamily="Inter, sans-serif">
            {detectionPct}%
          </text>
        </svg>
        <div className="space-y-1">
          <p className="text-sm font-bold text-white">Detection Rate</p>
          <p className="text-xs text-gray-500">Target: &gt;90%</p>
          <p className={`text-xs font-semibold ${health.detectionRate >= 0.9 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {health.detectionRate >= 0.9 ? '✓ Meeting target' : '⚠ Below target'}
          </p>
        </div>
      </div>

      {/* Service breakdown */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: 'Trusted',   count: health.trustedCount,    color: '#059669' },
          { label: 'Flagged',   count: health.flaggedCount,    color: '#D97706' },
          { label: 'Blocked',   count: health.blockedCount,    color: '#C41E3A' },
          { label: 'Quar.',     count: health.quarantinedCount, color: '#7C3AED' },
        ].map(({ label, count, color }) => (
          <div key={label} className="flex items-center gap-2 rounded-lg bg-[#252836] px-3 py-2">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
            <span className="text-[10px] text-gray-400">{label}</span>
            <span className="ml-auto text-xs font-bold text-white">{count}</span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-[#252836] p-2">
          <p className="text-[10px] text-gray-500">Total Decisions</p>
          <p className="text-sm font-bold text-white">{health.totalDecisions.toLocaleString()}</p>
        </div>
        <div className="rounded-lg bg-[#252836] p-2">
          <p className="text-[10px] text-gray-500">False Positive</p>
         
          <p className={`text-sm font-bold ${parseFloat(fpPct) < 5 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {fpPct}%
          </p>
        </div>
      </div>
    </div>
  );
}
