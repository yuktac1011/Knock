'use client';

import { Service } from '@/lib/types';
import { useEffect, useRef, useState } from 'react';

interface TrustScorePanelProps {
  services: Service[];
  onServiceClick?: (service: Service) => void;
}

// ── ECG Waveform per service ──
function EcgWaveform({ score, state }: { score: number; state: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bufRef    = useRef<number[]>(Array(60).fill(score));
  const tickRef   = useRef(0);

  const color =
    score >= 0.7 ? '#059669' :
    score >= 0.4 ? '#D97706' : '#C41E3A';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = () => {
      tickRef.current++;
      const t = tickRef.current;

      // Generate next sample: ECG-like pulse
      let sample: number;
      if (state === 'quarantined') {
        // Flatline with occasional spike
        sample = score + (t % 40 === 0 ? 0.15 : 0) + (Math.random() * 0.01 - 0.005);
      } else if (state === 'blocked' || score < 0.3) {
        // Arrhythmic — wide erratic spikes
        const phase = t % 18;
        sample = score + (phase === 0 ? 0.22 : phase === 1 ? -0.18 : phase === 2 ? 0.12 : 0) + (Math.random() * 0.03);
      } else if (state === 'flagged' || score < 0.7) {
        // Irregular — occasional double beats
        const phase = t % 22;
        sample = score + (phase === 0 ? 0.18 : phase === 3 ? 0.10 : 0) + (Math.random() * 0.02 - 0.01);
      } else {
        // Calm regular heartbeat
        const phase = t % 30;
        sample = score + (phase === 0 ? 0.12 : phase === 1 ? -0.08 : phase === 2 ? 0.04 : 0) + (Math.random() * 0.01 - 0.005);
      }

      bufRef.current.push(Math.max(0.02, Math.min(0.98, sample)));
      bufRef.current.shift();

      // Draw
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Glow line
      ctx.shadowColor = color;
      ctx.shadowBlur  = state === 'quarantined' ? 0 : 6;
      ctx.beginPath();
      bufRef.current.forEach((v, i) => {
        const x = (i / (bufRef.current.length - 1)) * W;
        const y = H - v * H * 0.9 - H * 0.05;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color;
      ctx.lineWidth   = 1.5;
      ctx.stroke();
      ctx.shadowBlur  = 0;

      // Fill gradient under curve
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, color + '33');
      grad.addColorStop(1, color + '00');
      ctx.fillStyle = grad;
      ctx.lineTo(W, H); ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();
    };

    const id = setInterval(tick, 80); // ~12fps smooth update
    return () => clearInterval(id);
  }, [score, state, color]);

  return (
    <canvas
      ref={canvasRef}
      width={120}
      height={32}
      className="w-full h-8 rounded"
    />
  );
}

export function TrustScorePanel({ services, onServiceClick }: TrustScorePanelProps) {
  const [cisoMode, setCisoModeLocal] = useState(false);

  // Poll the global CISO mode data attribute set by DashboardShell
  useEffect(() => {
    const check = () => setCisoModeLocal(document.documentElement.dataset.cisoMode === 'true');
    check();
    const id = setInterval(check, 500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-4">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-semibold text-gray-300">Trust Heartbeats</span>
        <span className="text-[10px] text-gray-500">Continuous decay model</span>
      </div>

      <div className="space-y-4">
        {services.map(svc => {
          const pct = Math.round(svc.trustScore * 100);
          const barColor =
            svc.trustScore >= 0.7 ? '#059669' :
            svc.trustScore >= 0.4 ? '#D97706' : '#C41E3A';

          return (
            <button
              key={svc.id}
              onClick={() => onServiceClick?.(svc)}
              className="w-full text-left group"
            >
              {/* Name row */}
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

              {/* ECG Waveform */}
              <div className="bg-[#0F1117] rounded overflow-hidden">
                <EcgWaveform score={svc.trustScore} state={svc.trustState} />
              </div>

              {/* Sub-info */}
              <div className="flex items-center gap-3 mt-1">
                {cisoMode ? (
                  <span className="text-[9px] text-amber-400/80 italic truncate">
                    {svc.trustScore < 0.4
                      ? 'Critical — this service has lost our trust.'
                      : svc.trustScore < 0.7
                      ? 'Watching closely — anomalies detected.'
                      : 'Behaving normally. No concerns.'}
                  </span>
                ) : (
                  <>
                    <span className="text-[9px] text-gray-600">
                      Anomaly: <span className="text-gray-400">{(svc.anomalyScore * 100).toFixed(0)}%</span>
                    </span>
                    <span className="text-[9px] text-gray-600">
                      Blocked: <span className="text-gray-400">{svc.blockedCount.toLocaleString()}</span>
                    </span>
                  </>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
