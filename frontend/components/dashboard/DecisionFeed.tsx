'use client';

import { useEffect, useRef, useState } from 'react';
import { DecisionEvent } from '@/lib/types';
import { Badge } from '@/components/ui';
import { format } from 'date-fns';
import { clsx } from 'clsx';
import { playSound } from '@/lib/sound';

interface DecisionFeedProps {
  decisions: DecisionEvent[];
  maxItems?: number;
}

const BORDER_COLOR: Record<string, string> = {
  ALLOW:   'border-l-emerald-500',
  FLAGGED: 'border-l-amber-500',
  BLOCK:   'border-l-red-500',
};

export function DecisionFeed({ decisions, maxItems = 80 }: DecisionFeedProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'ALLOW' | 'FLAGGED' | 'BLOCK'>('ALL');
  const [cisoMode, setCisoMode] = useState(false);
  const prevCountRef = useRef(decisions.length);

  // Auto-scroll to bottom when new decisions arrive (unless paused)
  useEffect(() => {
    if (paused) return;
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [decisions, paused]);

  // Play sound on new BLOCK or FLAG events
  useEffect(() => {
    if (decisions.length <= prevCountRef.current) {
      prevCountRef.current = decisions.length;
      return;
    }
    const newest = decisions[0];
    if (newest?.verdict === 'BLOCK') playSound('block');
    else if (newest?.verdict === 'FLAGGED') playSound('flag');
    prevCountRef.current = decisions.length;
  }, [decisions]);

  // Poll global CISO mode
  useEffect(() => {
    const check = () => setCisoMode(document.documentElement.dataset.cisoMode === 'true');
    check();
    const id = setInterval(check, 500);
    return () => clearInterval(id);
  }, []);

  const filtered = decisions
    .slice(0, maxItems)
    .filter(d => filter === 'ALL' || d.verdict === filter);

  return (
    <div className="flex flex-col rounded-xl border border-[#2D3148] bg-[#1A1D27] h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#2D3148] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-300">Decision Feed</span>
          <span className="flex items-center gap-1 text-[10px] text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-live-blink" />
            Live
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Filter buttons */}
          {(['ALL', 'ALLOW', 'FLAGGED', 'BLOCK'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'text-[10px] font-semibold px-2 py-0.5 rounded transition-colors',
                filter === f
                  ? f === 'ALLOW' ? 'bg-emerald-900/60 text-emerald-400'
                    : f === 'FLAGGED' ? 'bg-amber-900/60 text-amber-400'
                    : f === 'BLOCK' ? 'bg-red-900/60 text-red-400'
                    : 'bg-gray-700 text-gray-300'
                  : 'text-gray-500 hover:text-gray-300',
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Pause banner */}
      {paused && (
        <div className="bg-amber-900/30 border-b border-amber-700/50 px-4 py-1.5 flex items-center justify-between text-xs">
          <span className="text-amber-400">⏸ Feed paused — scrolling</span>
          <button onClick={() => setPaused(false)} className="text-amber-400 underline">Resume</button>
        </div>
      )}

      {/* Feed list */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-sm text-gray-600">No events yet…</div>
        ) : (
          filtered.map((d, index) => (
            <div
              key={`${d.id}-${index}`}
              className={clsx(
                'flex items-start gap-3 px-4 py-2.5 border-b border-[#252836] border-l-2 hover:bg-[#252836]/60 transition-colors',
                BORDER_COLOR[d.verdict] ?? 'border-l-gray-600',
              )}
            >
              {/* Verdict badge */}
              <Badge variant={d.verdict} className="shrink-0 mt-0.5">{d.verdict}</Badge>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs text-gray-200 font-medium truncate">
                    {d.sourceService} → {d.targetService}
                  </span>
                </div>
                <p className="text-[10px] truncate" style={{ color: cisoMode && d.cisoReason ? '#fcd34d' : '' }}>
                  {cisoMode && d.cisoReason ? d.cisoReason : d.reason}
                </p>
              </div>

              {/* Right meta */}
              <div className="text-right shrink-0">
                <p className={clsx(
                  'text-xs font-mono font-semibold',
                  d.latencyMs <= 15 ? 'text-emerald-400' : d.latencyMs <= 25 ? 'text-amber-400' : 'text-red-400',
                )}>
                  {d.latencyMs.toFixed(1)}ms
                </p>
                <p className="text-[9px] text-gray-600 mt-0.5">
                  {format(new Date(d.timestamp), 'HH:mm:ss')}
                </p>
                {d.cacheHit && <p className="text-[9px] text-blue-500">hit</p>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
