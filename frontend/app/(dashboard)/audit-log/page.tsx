'use client';

import { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Badge, Button } from '@/components/ui';
import { getAuditLog, exportAsCSV, exportAsJSON } from '@/lib/api';
import { generateAuditLog } from '@/lib/mock-data';
import type { AuditLogEntry } from '@/lib/types';
import { format } from 'date-fns';

const EVENT_COLORS: Record<AuditLogEntry['eventType'], string> = {
  ISSUANCE:       'text-emerald-400 bg-emerald-900/30 border-emerald-800/40',
  ROTATION:       'text-blue-400 bg-blue-900/30 border-blue-800/40',
  REVOCATION:     'text-amber-400 bg-amber-900/30 border-amber-800/40',
  BREACH_ATTEMPT: 'text-red-400 bg-red-900/30 border-red-800/40',
  QUARANTINE:     'text-purple-400 bg-purple-900/30 border-purple-800/40',
};

export default function AuditLogPage() {
  const [entries,  setEntries]  = useState<AuditLogEntry[]>([]);
  const [filter,   setFilter]   = useState<AuditLogEntry['eventType'] | 'ALL'>('ALL');
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    getAuditLog(200)
      .catch(() => generateAuditLog(100))
      .then(data => { setEntries(data); setLoading(false); });
  }, []);

  const filtered = entries.filter(e => filter === 'ALL' || e.eventType === filter);

  return (
    <DashboardShell title="Audit Log">
      <div className="space-y-5">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1.5 flex-wrap">
            {(['ALL', 'ISSUANCE', 'ROTATION', 'REVOCATION', 'BREACH_ATTEMPT', 'QUARANTINE'] as const).map(t => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold border transition-colors ${
                  filter === t
                    ? 'bg-[#C41E3A] text-white border-[#C41E3A]'
                    : 'bg-[#1A1D27] text-gray-400 border-[#2D3148] hover:text-gray-200'
                }`}
              >{t.replace('_', ' ')}</button>
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => exportAsCSV(filtered as unknown as Record<string, unknown>[], 'nulltrust-audit-log')}>
              Export CSV
            </Button>
            <Button variant="ghost" size="sm" onClick={() => exportAsJSON(filtered, 'nulltrust-audit-log')}>
              Export JSON
            </Button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-5 gap-3">
          {(['ISSUANCE', 'ROTATION', 'REVOCATION', 'BREACH_ATTEMPT', 'QUARANTINE'] as const).map(t => (
            <div key={t} className={`rounded-xl border p-3 text-center ${EVENT_COLORS[t]}`}>
              <p className="text-xl font-black">{entries.filter(e => e.eventType === t).length}</p>
              <p className="text-[9px] font-semibold mt-0.5">{t.replace('_', ' ')}</p>
            </div>
          ))}
        </div>

        {/* Append-only notice */}
        <div className="rounded-xl bg-[#1A1D27] border border-[#2D3148] px-4 py-3 flex items-center gap-3">
          <svg className="w-4 h-4 text-gray-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <span className="text-xs text-gray-400">
            Append-only log with hash-chain verification. Each entry includes the hash of the previous entry,
            making retroactive tampering detectable.
          </span>
        </div>

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-16">
            <span className="w-8 h-8 rounded-full border-2 border-[#2D3148] border-t-[#C41E3A] animate-spin" />
          </div>
        ) : (
          <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] overflow-hidden">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-[#1A1D27] border-b border-[#2D3148]">
                  <tr className="text-[10px] text-gray-500 uppercase tracking-wider">
                    <th className="px-4 py-3 text-left">Timestamp</th>
                    <th className="px-4 py-3 text-left">Event</th>
                    <th className="px-4 py-3 text-left">Service</th>
                    <th className="px-4 py-3 text-left">Action</th>
                    <th className="px-4 py-3 text-center">Outcome</th>
                    <th className="px-4 py-3 text-left">Chain Hash</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252836]">
                  {filtered.map(entry => (
                    <tr key={entry.id} className="hover:bg-[#252836] transition-colors">
                      <td className="px-4 py-2.5 text-gray-500 font-mono whitespace-nowrap">
                        {format(new Date(entry.timestamp), 'MMM dd HH:mm:ss')}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${EVENT_COLORS[entry.eventType]}`}>
                          {entry.eventType}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-gray-300">{entry.serviceName ?? <span className="text-red-400">UNREGISTERED</span>}</td>
                      <td className="px-4 py-2.5 text-gray-500 max-w-[220px] truncate">{entry.action}</td>
                      <td className="px-4 py-2.5 text-center">
                        <Badge variant={entry.outcome === 'SUCCESS' ? 'trusted' : 'blocked'}>
                          {entry.outcome}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-gray-600 font-mono">{entry.chainHash}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
