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
    <ol className={clsx('relative border-l border-gray-200 space-y-6 pl-6', className)}>
      {incidents.map((inc) => (
        <li key={inc.id} className="relative">
          {/* Dot */}
          <span className={clsx(
            'absolute -left-[25px] flex items-center justify-center w-4 h-4 rounded-full ring-4 ring-white',
            inc.verdict === 'BLOCK'   ? 'bg-[#C41E3A]' :
            inc.verdict === 'FLAGGED' ? 'bg-[#D97706]' : 'bg-[#059669]',
          )} />

          <div className="rounded-lg border border-gray-100 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={inc.verdict}>{inc.verdict}</Badge>
                <Badge variant={inc.severity}>{inc.severity.toUpperCase()}</Badge>
                {inc.isGraphViolation && (
                  <Badge variant="neutral">⚠ Graph Violation</Badge>
                )}
              </div>
              <time className="text-xs text-gray-400 whitespace-nowrap">
                {format(new Date(inc.timestamp), 'HH:mm:ss')}
              </time>
            </div>

            <p className="text-sm font-medium text-gray-800 mt-1">
              {inc.sourceService} → {inc.targetService}
            </p>
            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{inc.reason}</p>

            <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
              <span>Anomaly: <strong className="text-gray-700">{(inc.anomalyScore * 100).toFixed(0)}%</strong></span>
              <span>Trust: <strong className="text-gray-700">{(inc.trustScoreAfter * 100).toFixed(0)}%</strong></span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
