'use client';

import { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Timeline, Badge, Button } from '@/components/ui';
import { getIncidents, exportAsCSV, exportAsJSON } from '@/lib/api';
import { generateIncidents } from '@/lib/mock-data';
import type { Incident, Verdict, IncidentSeverity } from '@/lib/types';
import { useWebSocket } from '@/lib/ws';

export default function IncidentsPage() {
  const { subscribe } = useWebSocket();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [filterVerdict,   setFilterVerdict]   = useState<Verdict | 'ALL'>('ALL');
  const [filterSeverity,  setFilterSeverity]  = useState<IncidentSeverity | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getIncidents(100)
      .catch(() => generateIncidents(50))
      .then(data => { setIncidents(data); setLoading(false); });
  }, []);

  useEffect(() => {
    return subscribe(ev => {
      if (ev.type === 'INCIDENT') setIncidents(p => [ev.payload, ...p].slice(0, 200));
    });
  }, [subscribe]);

  const filtered = incidents.filter(inc => {
    if (filterVerdict  !== 'ALL' && inc.verdict   !== filterVerdict)  return false;
    if (filterSeverity !== 'ALL' && inc.severity  !== filterSeverity) return false;
    if (search && !inc.reason.toLowerCase().includes(search.toLowerCase()) &&
        !inc.sourceService.toLowerCase().includes(search.toLowerCase()) &&
        !inc.targetService.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <DashboardShell title="Incident Timeline">
      <div className="flex flex-col gap-6">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by service or reason…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#2D3148] bg-[#1A1D27] text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-[#C41E3A] transition-colors"
            />
          </div>

          {/* Verdict filter */}
          <div className="flex gap-1.5">
            {(['ALL', 'ALLOW', 'FLAGGED', 'BLOCK'] as const).map(v => (
              <button key={v} onClick={() => setFilterVerdict(v)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  filterVerdict === v
                    ? 'bg-[#C41E3A] text-white border-[#C41E3A]'
                    : 'bg-[#1A1D27] text-gray-400 border-[#2D3148] hover:text-gray-200'
                }`}
              >{v}</button>
            ))}
          </div>

          {/* Export buttons */}
          <Button variant="ghost" size="sm" onClick={() => exportAsCSV(filtered as unknown as Record<string, unknown>[], 'nulltrust-incidents')}>
            Export CSV
          </Button>
          <Button variant="ghost" size="sm" onClick={() => exportAsJSON(filtered, 'nulltrust-incidents')}>
            Export JSON
          </Button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Total',   count: incidents.length,                          color: 'text-gray-300' },
            { label: 'Blocked', count: incidents.filter(i => i.verdict === 'BLOCK').length,   color: 'text-red-400' },
            { label: 'Flagged', count: incidents.filter(i => i.verdict === 'FLAGGED').length, color: 'text-amber-400' },
            { label: 'Graph Violations', count: incidents.filter(i => i.isGraphViolation).length, color: 'text-purple-400' },
          ].map(({ label, count, color }) => (
            <div key={label} className="rounded-xl bg-[#1A1D27] border border-[#2D3148] p-4 text-center">
              <p className={`text-2xl font-black ${color}`}>{count}</p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Timeline */}
        {loading ? (
          <div className="flex justify-center py-16">
            <span className="w-8 h-8 rounded-full border-2 border-[#2D3148] border-t-[#C41E3A] animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No incidents match your filters.</div>
        ) : (
          <Timeline incidents={filtered} className="max-w-2xl" />
        )}
      </div>
    </DashboardShell>
  );
}
