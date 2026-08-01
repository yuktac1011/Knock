import { clsx } from 'clsx';
import { Incident } from '@/lib/types';
import { Badge } from './Badge';
import { format } from 'date-fns';

interface TimelineProps {
  incidents: Incident[];
  className?: string;
}

export function Timeline({ incidents, className }: TimelineProps) {
  return (
    <ol className={clsx('relative border-l border-[#2D3148] space-y-5 pl-6', className)}>
      {incidents.map((inc) => (
        <li key={inc.id} className="relative">
          {/* Timeline Node Dot */}
          <span className={clsx(
            'absolute -left-[29px] top-3.5 flex items-center justify-center w-3.5 h-3.5 rounded-full ring-4 ring-[#0F1117]',
            inc.verdict === 'BLOCK'   ? 'bg-[#C41E3A]' :
            inc.verdict === 'FLAGGED' ? 'bg-[#D97706]' : 'bg-[#059669]',
          )} />

          <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-4 shadow-[var(--nt-shadow-sm)] hover:shadow-[var(--nt-shadow-md)] transition-all duration-200">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={inc.verdict}>{inc.verdict}</Badge>
                <Badge variant={inc.severity}>{inc.severity.toUpperCase()}</Badge>
                {inc.isGraphViolation && (
                  <Badge variant="neutral">GRAPH VIOLATION</Badge>
                )}
              </div>
              <time className="text-xs text-gray-500 font-mono whitespace-nowrap">
                {format(new Date(inc.timestamp), 'HH:mm:ss')}
              </time>
            </div>

            <p className="text-sm font-bold text-gray-100">
              {inc.sourceService} <span className="text-[#C41E3A]">→</span> {inc.targetService}
            </p>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">{inc.reason}</p>

            <div className="flex items-center gap-4 mt-3 pt-2.5 border-t border-[#252836] text-xs text-gray-500 font-mono">
              <span>Anomaly: <strong className="text-gray-300">{(inc.anomalyScore * 100).toFixed(0)}%</strong></span>
              <span>Trust level: <strong className="text-gray-300">{(inc.trustScoreAfter * 100).toFixed(0)}%</strong></span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
