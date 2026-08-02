'use client';

import { Service } from '@/lib/types';
import { useEffect, useRef } from 'react';
import { clsx } from 'clsx';


interface TrustScorePanelProps {
  services: Service[];
  onServiceClick?: (service: Service) => void;
}

export function TrustScorePanel({ services, onServiceClick }: TrustScorePanelProps) {
  return (
    <div className="rounded-none border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-5">
      <div className="flex items-center justify-between mb-4 border-b-2 border-[#0A0A0A] dark:border-[#262626] pb-3">
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider font-display text-[var(--nt-text)]">
            Service Trust Heartbeats
          </h2>
          <p className="text-[10px] text-[var(--nt-text-muted)] font-body uppercase tracking-wider">
            Continuous EKG Waveform Model
          </p>
        </div>
        <span className="text-[10px] font-mono text-[#EF4444] font-bold uppercase border border-[#EF4444] px-1.5 py-0.5">
          Live EKG
        </span>
      </div>

      <div className="space-y-4">
        {services.map(svc => {
          const score = svc.trustScore;
          const scorePct = (score * 100).toFixed(0);
          const colorClass =
            score >= 0.8 ? 'text-[#16A34A]' :
            score >= 0.4 ? 'text-[#CA8A04]' : 'text-[#EF4444]';

          return (
            <div
              key={svc.id}
              className="p-3 bg-[var(--nt-bg)] border-2 border-[#0A0A0A] dark:border-[#262626] cursor-pointer hover:border-[#EF4444] transition-colors"
              onClick={() => onServiceClick?.(svc)}
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider font-body text-[var(--nt-text)]">
                    {svc.name}
                  </span>
                  {svc.isQuarantined && (
                    <span className="text-[9px] font-extrabold text-[#FAFAFA] bg-[#EF4444] px-1 py-0.2 uppercase">
                      Quarantined
                    </span>
                  )}
                </div>
                <span className={clsx('text-xs font-mono font-black', colorClass)}>
                  {scorePct}%
                </span>
              </div>

              {/* Canvas EKG Heartbeat Waveform */}
              <EkgWaveform trustScore={score} isQuarantined={svc.isQuarantined} />

              <div className="flex items-center justify-between mt-1.5 text-[9px] font-mono text-[var(--nt-text-muted)]">
                <span>Anomaly: {(svc.anomalyScore * 100).toFixed(0)}%</span>
                <span>Blocked: {svc.blockedCount}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EkgWaveform({ trustScore, isQuarantined }: { trustScore: number; isQuarantined?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let offset = 0;

    const strokeColor =
      isQuarantined || trustScore < 0.3 ? '#EF4444' :
      trustScore < 0.7 ? '#CA8A04' : '#16A34A';

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const mid = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Grid background line
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(w, mid);
      ctx.strokeStyle = '#33333333';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw EKG waveform path
      ctx.beginPath();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;

      for (let x = 0; x < w; x++) {
        const pos = (x + offset) % 120;
        let y = mid;

        if (trustScore < 0.3 || isQuarantined) {
          // Arrhythmia chaotic spikes
          if (pos > 30 && pos < 40) y = mid - 18;
          else if (pos >= 40 && pos < 50) y = mid + 16;
          else if (pos >= 50 && pos < 60) y = mid - 22;
          else if (pos >= 60 && pos < 70) y = mid + 8;
        } else if (trustScore < 0.7) {
          // Warning elevated heartbeat
          if (pos > 50 && pos < 55) y = mid - 5;
          else if (pos >= 55 && pos < 60) y = mid + 12;
          else if (pos >= 60 && pos < 65) y = mid - 14;
        } else {
          // Normal healthy EKG pulse
          if (pos > 55 && pos < 58) y = mid - 4;
          else if (pos >= 58 && pos < 62) y = mid + 12;
          else if (pos >= 62 && pos < 66) y = mid - 16;
          else if (pos >= 66 && pos < 70) y = mid + 4;
        }

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.stroke();

      offset += trustScore < 0.3 ? 3 : 1.5;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [trustScore, isQuarantined]);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={32}
      className="w-full h-8 bg-[#0A0A0A] border border-[#262626]"
    />
  );
}
