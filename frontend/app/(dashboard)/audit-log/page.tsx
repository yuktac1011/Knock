'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card, Badge, Button } from '@/components/ui';
import { AuditLogEntry } from '@/lib/types';
import { getAuditLog } from '@/lib/api';
import { generateAuditLog } from '@/lib/mock-data';
import { format } from 'date-fns';
import { useWebSocket } from '@/lib/ws';

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [filter, setFilter] = useState<string>('ALL');

  const { subscribe } = useWebSocket();

  useEffect(() => {
    setLogs(generateAuditLog(25));
    getAuditLog().then(setLogs).catch(() => {});
  }, []);

  useEffect(() => {
    return subscribe((event) => {
      if (event.type === 'AUDIT_EVENT') {
        const entry = event.payload as AuditLogEntry;
        setLogs((prev) => [entry, ...prev]);
      }
    });
  }, [subscribe]);

  const filteredLogs = logs.filter(
    (l) => filter === 'ALL' || l.eventType === filter
  );

  return (
    <DashboardShell title="Immutable Security Audit Log">
      <div className="space-y-6">
        {/* Intro */}
        <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold uppercase font-display text-[var(--nt-text)]">
                Forensic Audit Trail & Key Lifecycles
              </h2>
              <p className="text-xs text-[var(--nt-text-muted)] font-body mt-1 max-w-3xl leading-relaxed">
                Cryptographically verifiable event history recording SVID issuance, key rotations, revoking quarantined services, and breach attempts.
              </p>
            </div>
            <Button size="sm" variant="secondary">
              Export Audit Trail JSON
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-3 overflow-x-auto font-body">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--nt-text-muted)] mr-2 shrink-0">
            Event Filter:
          </span>
          {['ALL', 'ISSUANCE', 'ROTATION', 'REVOCATION', 'BREACH_ATTEMPT', 'QUARANTINE'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs font-bold px-3 py-1 uppercase tracking-wider border-2 border-[#0A0A0A] transition-colors shrink-0 ${
                filter === f
                  ? 'bg-[#0A0A0A] text-[#FAFAFA]'
                  : 'bg-[var(--nt-bg)] text-[var(--nt-text-muted)] hover:text-[var(--nt-text)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Audit Log Table (VoiceBox Sharp Magazine Table) */}
        <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] overflow-hidden font-body">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] text-[11px] font-extrabold uppercase tracking-wider text-[var(--nt-text-muted)]">
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Event Type</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">SPIFFE ID</th>
                <th className="px-4 py-3">Action Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262626] text-xs">
              {filteredLogs.map((l) => (
                <tr key={l.id} className="hover:bg-[var(--nt-bg)] transition-colors">
                  <td className="px-4 py-3 font-mono text-[var(--nt-text-muted)] whitespace-nowrap">
                    {format(new Date(l.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={l.eventType === 'BREACH_ATTEMPT' ? 'blocked' : l.eventType === 'QUARANTINE' ? 'quarantined' : 'trusted'}>
                      {l.eventType}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-bold text-[var(--nt-text)]">
                    {l.serviceName}
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--nt-text-muted)] text-[11px]">
                    {l.spiffeId}
                  </td>
                  <td className="px-4 py-3 font-body text-[var(--nt-text)]">
                    {l.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
