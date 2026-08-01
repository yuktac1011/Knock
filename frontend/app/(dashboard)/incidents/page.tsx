'use client';

import { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Badge, Button } from '@/components/ui';
import { getIncidents, exportAsCSV, exportAsJSON } from '@/lib/api';
import { generateIncidents } from '@/lib/mock-data';
import type { Incident, Verdict, IncidentSeverity } from '@/lib/types';
import { useWebSocket } from '@/lib/ws';
import { IncidentReplayModal } from '@/components/dashboard/IncidentReplayModal';
import { format } from 'date-fns';

const SEVERITY_COLORS: Record<IncidentSeverity, string> = {
  low:      'text-gray-400',
  medium:   'text-blue-400',
  high:     'text-amber-400',
  critical: 'text-red-400',
};

export default function IncidentsPage() {
  const { subscribe } = useWebSocket();
  const [incidents, setIncidents]         = useState<Incident[]>([]);
  const [filterVerdict, setFilterVerdict] = useState<Verdict | 'ALL'>('ALL');
  const [search, setSearch]               = useState('');
  const [loading, setLoading]             = useState(true);
  const [expandedId, setExpandedId]       = useState<string | null>(null);
  const [replayIncident, setReplayIncident] = useState<Incident | null>(null);
  const [cisoMode, setCisoMode]           = useState(false);

  // Poll CISO mode from global data attribute
  useEffect(() => {
    const check = () => setCisoMode(document.documentElement.dataset.cisoMode === 'true');
    check();
    const id = setInterval(check, 500);
    return () => clearInterval(id);
  }, []);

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
    if (filterVerdict !== 'ALL' && inc.verdict !== filterVerdict) return false;
    if (search &&
        !inc.reason.toLowerCase().includes(search.toLowerCase()) &&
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

        {/* Incident list with expandable rows */}
        {loading ? (
          <div className="flex justify-center py-16">
            <span className="w-8 h-8 rounded-full border-2 border-[#2D3148] border-t-[#C41E3A] animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500">No incidents match your filters.</div>
        ) : (
          <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] overflow-hidden">
            {filtered.map(inc => {
              const isExpanded = expandedId === inc.id;
              return (
                <div key={inc.id} className="border-b border-[#252836] last:border-b-0">
                  {/* Main row */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : inc.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#252836] transition-colors text-left group"
                  >
                    {/* Severity dot */}
                    <span className={`w-2 h-2 rounded-full shrink-0 ${
                      inc.verdict === 'BLOCK'   ? 'bg-red-500' :
                      inc.verdict === 'FLAGGED' ? 'bg-amber-500' : 'bg-emerald-500'
                    }`} />

                    {/* Timestamp */}
                    <span className="text-[10px] text-gray-600 font-mono shrink-0 w-16">
                      {format(new Date(inc.timestamp), 'HH:mm:ss')}
                    </span>

                    {/* Source → Target */}
                    <span className="text-xs text-gray-200 font-medium shrink-0">
                      {inc.sourceService}
                      <span className="text-gray-600 mx-1">→</span>
                      {inc.targetService}
                    </span>

                    {/* Reason */}
                    <span className={`flex-1 text-[10px] truncate ${cisoMode ? 'text-amber-300' : 'text-gray-500'}`}>
                      {cisoMode && inc.cisoReason ? inc.cisoReason : inc.reason}
                    </span>

                    {/* Badges */}
                    <div className="flex items-center gap-2 shrink-0">
                      {inc.isGraphViolation && (
                        <span className="text-[9px] font-bold text-purple-400 bg-purple-900/30 px-1.5 py-0.5 rounded border border-purple-700/40">
                          GRAPH
                        </span>
                      )}
                      <Badge variant={inc.verdict}>{inc.verdict}</Badge>
                      <span className={`text-[10px] font-semibold ${SEVERITY_COLORS[inc.severity]}`}>
                        {inc.severity}
                      </span>
                      <svg
                        className={`w-3 h-3 text-gray-600 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                        fill="none" stroke="currentColor" viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </button>

                  {/* Expanded detail panel */}
                  {isExpanded && (
                    <div className="px-8 pb-4 pt-2 bg-[#0F1117]/60 border-t border-[#252836] animate-fade-in">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Plain-English explanation */}
                        <div className="rounded-lg border border-[#2D3148] p-3 bg-[#1A1D27]">
                          <p className="text-[10px] text-gray-500 mb-1 font-semibold uppercase tracking-wider">
                            {cisoMode ? 'Plain English' : 'Technical Reason'}
                          </p>
                          <p className="text-xs text-gray-300 leading-relaxed">
                            {cisoMode && inc.cisoReason ? inc.cisoReason : inc.reason}
                          </p>
                          {!cisoMode && inc.cisoReason && (
                            <p className="text-[10px] text-gray-600 mt-2 italic border-t border-[#252836] pt-2">
                              💡 Toggle <span className="text-amber-400">CISO Mode</span> for plain-English explanation
                            </p>
                          )}
                        </div>

                        {/* Trust score delta */}
                        <div className="rounded-lg border border-[#2D3148] p-3 bg-[#1A1D27]">
                          <p className="text-[10px] text-gray-500 mb-2 font-semibold uppercase tracking-wider">Trust Score Impact</p>
                          <div className="flex items-center gap-3">
                            <div className="text-center">
                              <p className="text-lg font-black text-emerald-400">{(inc.trustScoreBefore * 100).toFixed(0)}%</p>
                              <p className="text-[9px] text-gray-600">Before</p>
                            </div>
                            <div className="flex-1 flex items-center gap-1">
                              <div className="flex-1 h-0.5 bg-[#2D3148]" />
                              <span className="text-red-400 text-lg">↓</span>
                              <div className="flex-1 h-0.5 bg-[#2D3148]" />
                            </div>
                            <div className="text-center">
                              <p className="text-lg font-black text-red-400">{(inc.trustScoreAfter * 100).toFixed(0)}%</p>
                              <p className="text-[9px] text-gray-600">After</p>
                            </div>
                          </div>
                          <p className="text-[9px] text-red-400/70 mt-2 text-center">
                            −{((inc.trustScoreBefore - inc.trustScoreAfter) * 100).toFixed(0)} points of trust lost
                          </p>
                        </div>
                      </div>

                      {/* Replay button */}
                      <div className="mt-3 flex items-center gap-3">
                        <button
                          id={`replay-btn-${inc.id}`}
                          onClick={() => setReplayIncident(inc)}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C41E3A]/20 border border-[#C41E3A]/40 text-red-300 text-xs font-bold hover:bg-[#C41E3A]/30 transition-all duration-200 hover:shadow-[0_0_12px_rgba(196,30,58,0.3)]"
                        >
                          <span className="text-base">▶</span>
                          {cisoMode ? 'Watch the Attack' : 'Replay Attack Path'}
                        </button>
                        <span className="text-[10px] text-gray-600">
                          Animates the attack path through the mesh graph node-by-node
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cinematic Replay Modal */}
      <IncidentReplayModal
        incident={replayIncident}
        open={replayIncident !== null}
        onClose={() => setReplayIncident(null)}
        cisoMode={cisoMode}
      />
    </DashboardShell>
  );
}
