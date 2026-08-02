'use client';

import { useEffect, useRef, useState } from 'react';
import { DecisionEvent } from '@/lib/types';
import { Badge } from '@/components/ui';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { useDashboardControl } from '@/components/layout/DashboardShell';
import { translateToCiso } from '@/lib/ciso';
import { sounds } from '@/lib/audio';

interface DecisionFeedProps {
  decisions: DecisionEvent[];
  maxItems?: number;
  onDecisionSelect?: (d: DecisionEvent) => void;
}

const BORDER_COLOR: Record<string, string> = {
  ALLOW:   'border-l-[#16A34A]',
  FLAGGED: 'border-l-[#CA8A04]',
  BLOCK:   'border-l-[#EF4444]',
};

export function DecisionFeed({ decisions, maxItems = 80, onDecisionSelect }: DecisionFeedProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'ALLOW' | 'FLAGGED' | 'BLOCK'>('ALL');
  const { cisoMode, setSelectedIncidentForReplay } = useDashboardControl();
  const prevCountRef = useRef(decisions.length);

  // Play audio chime when new decisions arrive
  useEffect(() => {
    if (decisions.length > prevCountRef.current) {
      const latest = decisions[0];
      if (latest) {
        if (latest.verdict === 'BLOCK') sounds.playBlock();
        else if (latest.verdict === 'ALLOW') sounds.playAllow();
      }
    }
    prevCountRef.current = decisions.length;
  }, [decisions]);

  // Auto-scroll to bottom when new decisions arrive (unless paused)
  useEffect(() => {
    if (paused) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [decisions, paused]);

  const filtered = decisions
    .slice(0, maxItems)
    .filter(d => filter === 'ALL' || d.verdict === filter);

  return (
    <div className="flex flex-col rounded-none border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#0A0A0A] dark:border-[#262626] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider font-display text-[var(--nt-text)]">
            Decision Feed
          </span>
          <span className="flex items-center gap-1 text-[10px] font-mono text-[#16A34A] font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-live-blink" />
            LIVE
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {(['ALL', 'ALLOW', 'FLAGGED', 'BLOCK'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'text-[10px] font-extrabold px-2 py-0.5 uppercase tracking-wider font-body border border-[#0A0A0A] dark:border-[#262626] transition-colors',
                filter === f
                  ? f === 'ALLOW' ? 'bg-[#16A34A] text-white border-[#16A34A]'
                    : f === 'FLAGGED' ? 'bg-[#CA8A04] text-white border-[#CA8A04]'
                    : f === 'BLOCK' ? 'bg-[#EF4444] text-white border-[#EF4444]'
                    : 'bg-[#0A0A0A] text-white'
                  : 'bg-[var(--nt-bg)] text-[var(--nt-text-muted)] hover:text-[var(--nt-text)]',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Pause banner */}
      {paused && (
        <div className="bg-[#FEFCE8] text-[#CA8A04] border-b-2 border-[#0A0A0A] px-4 py-1 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
          <span>⏸ Feed paused for inspection</span>
          <button onClick={() => setPaused(false)} className="underline">Resume Stream</button>
        </div>
      )}

      {/* Feed list */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto divide-y divide-[#E5E5E5] dark:divide-[#262626]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-xs font-mono text-[var(--nt-text-muted)]">No decisions logged</div>
        ) : (
          filtered.map((d, index) => {
            const ciso = translateToCiso(d.reason, d.sourceService, d.targetService);
            return (
              <div
                key={`${d.id}-${index}`}
                onClick={() => {
                  onDecisionSelect?.(d);
                  setSelectedIncidentForReplay(d.id);
                }}
                className={clsx(
                  'flex items-start gap-3 px-4 py-3 border-l-4 cursor-pointer hover:bg-[var(--nt-bg)] transition-colors',
                  BORDER_COLOR[d.verdict] ?? 'border-l-gray-500',
                )}
              >
                <Badge variant={d.verdict} className="shrink-0 mt-0.5">{d.verdict}</Badge>

                <div className="flex-1 min-w-0 font-body">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-extrabold text-[var(--nt-text)] truncate">
                      {d.sourceService} <span className="text-[#EF4444]">➔</span> {d.targetService}
                    </span>
                  </div>

                  {cisoMode ? (
                    <div className="mt-1 bg-[#FEF2F2] dark:bg-red-950/40 border border-[#EF4444]/40 p-2 text-[11px]">
                      <p className="font-extrabold text-[#EF4444] uppercase tracking-wider">{ciso.headline}</p>
                      <p className="text-gray-700 dark:text-gray-300 mt-0.5 leading-snug">{ciso.impact}</p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-[var(--nt-text-muted)] truncate font-mono">{d.reason}</p>
                  )}
                </div>

                <div className="text-right shrink-0 font-mono">
                  <p className={clsx(
                    'text-xs font-black',
                    d.latencyMs <= 15 ? 'text-[#16A34A]' : d.latencyMs <= 25 ? 'text-[#CA8A04]' : 'text-[#EF4444]',
                  )}>
                    {d.latencyMs.toFixed(1)}ms
                  </p>
                  <p className="text-[9px] text-[var(--nt-text-muted)] mt-0.5">
                    {format(new Date(d.timestamp), 'HH:mm:ss')}
                  </p>
                  {d.cacheHit && <span className="text-[9px] font-bold text-blue-500 uppercase">hit</span>}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
