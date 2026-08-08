import { clsx } from 'clsx';
import { Incident } from '@/lib/types';
import { Badge } from './Badge';
import { format } from 'date-fns';

interface TimelineProps {
  incidents: Incident[];
  onIncidentClick?: (inc: Incident) => void;
  className?: string;
}

export function Timeline({ incidents, onIncidentClick, className }: TimelineProps) {
  return (
    <ol className={clsx('relative border-l-2 border-[#0A0A0A] dark:border-[#262626] space-y-5 pl-6', className)}>
      {incidents.map((inc) => (
        <li
          key={inc.id}
          className="relative cursor-pointer group"
          onClick={() => onIncidentClick?.(inc)}
        >
          {/* Timeline Node Dot */}
          <span className={clsx(
            'absolute -left-[31px] top-3.5 flex items-center justify-center w-3.5 h-3.5 rounded-full border border-[#0A0A0A]',
            inc.verdict === 'BLOCK'   ? 'bg-[#EF4444]' :
            inc.verdict === 'FLAGGED' ? 'bg-[#CA8A04]' : 'bg-[#16A34A]',
          )} />

          <div className="rounded-none border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-4 group-hover:border-[#EF4444] transition-colors">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={inc.verdict}>{inc.verdict}</Badge>
                <Badge variant={inc.severity}>{inc.severity.toUpperCase()}</Badge>
                {inc.isGraphViolation && (
                  <Badge variant="neutral">GRAPH VIOLATION</Badge>
                )}
                {inc.status === 'CONTAINED' && (
                  <Badge variant="quarantined">QUARANTINED</Badge>
                )}
                {inc.status === 'RESOLVED' && (
                  <Badge variant="trusted">DISMISSED</Badge>
                )}
              </div>
              <time className="text-xs text-[var(--nt-text-muted)] font-mono whitespace-nowrap">
                {format(new Date(inc.timestamp), 'HH:mm:ss')}
              </time>
            </div>

            <p className="text-sm font-extrabold text-[var(--nt-text)] font-body">
              {inc.sourceService} <span className="text-[#EF4444]">➔</span> {inc.targetService}
            </p>
            <p className="text-xs text-[var(--nt-text-muted)] mt-1 leading-relaxed font-body">{inc.reason}</p>

            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#E5E5E5] dark:border-[#262626] text-xs font-mono text-[var(--nt-text-muted)]">
              <div className="flex items-center gap-4">
                <span>Anomaly: <strong className="text-[var(--nt-text)] font-bold">{(inc.anomalyScore * 100).toFixed(0)}%</strong></span>
                <span>Trust: <strong className="text-[var(--nt-text)] font-bold">{(inc.trustScoreAfter * 100).toFixed(0)}%</strong></span>
              </div>
              <span className="text-[#EF4444] text-[10px] font-bold uppercase group-hover:underline">Replay Graph ➔</span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
