'use client';

import { useEffect, useState, useCallback } from 'react';
import type { Metadata } from 'next';

import { DashboardShell }         from '@/components/layout/DashboardShell';
import { TrafficGraph }           from '@/components/dashboard/TrafficGraph';
import { LatencyGauge }          from '@/components/dashboard/LatencyGauge';
import { DecisionFeed }          from '@/components/dashboard/DecisionFeed';
import { TrustScorePanel }        from '@/components/dashboard/TrustScorePanel';
import { DetectionRate }          from '@/components/dashboard/DetectionRate';
import { IdentityInspectorModal } from '@/components/dashboard/IdentityInspectorModal';
import { MetricCard }             from '@/components/ui';

import { useWebSocket } from '@/lib/ws';
import {
  getTrafficGraph, getServices, getLatencyMetrics,
  getMeshHealth, getIncidents,
} from '@/lib/api';
import {
  generateGraphData, DEMO_SERVICES, generateLatencyMetrics, generateMeshHealth, generateIncidents,
} from '@/lib/mock-data';

import type {
  TrafficGraphData, Service, LatencyMetrics, MeshHealthMetrics,
  DecisionEvent, Incident, TrafficNode,
} from '@/lib/types';

export default function DashboardPage() {
  const { subscribe } = useWebSocket();

  const [graph,     setGraph]     = useState<TrafficGraphData>(generateGraphData());
  const [services,  setServices]  = useState<Service[]>(DEMO_SERVICES);
  const [latency,   setLatency]   = useState<LatencyMetrics>(generateLatencyMetrics());
  const [health,    setHealth]    = useState<MeshHealthMetrics>(generateMeshHealth());
  const [decisions, setDecisions] = useState<DecisionEvent[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>(generateIncidents(5));
  const [inspectedSvc, setInspectedSvc] = useState<Service | null>(null);

  // Load initial data
  useEffect(() => {
    Promise.all([
      getTrafficGraph().catch(() => generateGraphData()),
      getServices().catch(() => DEMO_SERVICES),
      getLatencyMetrics().catch(() => generateLatencyMetrics()),
      getMeshHealth().catch(() => generateMeshHealth()),
      getIncidents(5).catch(() => generateIncidents(5)),
    ]).then(([g, s, l, h, inc]) => {
      setGraph(g);
      setServices(s);
      setLatency(l);
      setHealth(h);
      setIncidents(inc);
    });
  }, []);

  // Subscribe to live WebSocket events
  useEffect(() => {
    return subscribe((event) => {
      switch (event.type) {
        case 'GRAPH_UPDATE':
          setGraph(event.payload);
          break;
        case 'DECISION':
          setDecisions(prev => [event.payload, ...prev].slice(0, 200));
          break;
        case 'INCIDENT':
          setIncidents(prev => [event.payload, ...prev].slice(0, 50));
          break;
        case 'TRUST_SCORE_UPDATE':
          setServices(prev => prev.map(s =>
            s.id === event.payload.serviceId
              ? { ...s, trustScore: event.payload.score, trustState: event.payload.state }
              : s
          ));
          break;
        case 'METRICS':
          setLatency(event.payload);
          break;
      }
    });
  }, [subscribe]);

  const handleNodeClick = useCallback((node: TrafficNode) => {
    const svc = services.find(s => s.id === node.id);
    if (svc) setInspectedSvc(svc);
  }, [services]);

  const blockedToday = services.reduce((sum, s) => sum + s.blockedCount, 0);

  return (
    <DashboardShell title="Overview">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="P95 Latency"
          value={latency.p95Ms.toFixed(1)}
          unit="ms"
          status={latency.p95Ms <= 15 ? 'good' : latency.p95Ms <= 25 ? 'warn' : 'bad'}
          trend="neutral"
          trendLabel="budget: ≤15ms"
        />
        <MetricCard
          label="Detection Rate"
          value={`${(health.detectionRate * 100).toFixed(1)}%`}
          status={health.detectionRate >= 0.9 ? 'good' : 'warn'}
          trend="up"
          trendLabel=">90% target"
        />
        <MetricCard
          label="Active Services"
          value={health.totalServices}
          status="good"
          trendLabel={`${health.trustedCount} trusted, ${health.flaggedCount} flagged`}
        />
        <MetricCard
          label="Blocked Today"
          value={blockedToday.toLocaleString()}
          status={blockedToday > 500 ? 'bad' : blockedToday > 100 ? 'warn' : 'good'}
          trend={blockedToday > 100 ? 'up' : 'down'}
          trendLabel="total block decisions"
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        {/* Traffic graph — takes 2 columns */}
        <div className="xl:col-span-2">
          <TrafficGraph
            data={graph}
            onNodeClick={handleNodeClick}
            className="h-[400px]"
          />
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          <LatencyGauge metrics={latency} />
          <DetectionRate health={health} />
        </div>
      </div>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Decision feed — 2 cols */}
        <div className="xl:col-span-2 h-[340px]">
          <DecisionFeed decisions={decisions} />
        </div>

        {/* Trust scores */}
        <TrustScorePanel
          services={services}
          onServiceClick={setInspectedSvc}
        />
      </div>

      {/* Recent incidents */}
      <div className="mt-6">
        <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-gray-300">Recent Incidents</h2>
            <a href="/dashboard/incidents" className="text-xs text-[#C41E3A] hover:underline">View all →</a>
          </div>
          <div className="space-y-2">
            {incidents.slice(0, 5).map(inc => (
              <div key={inc.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#252836] hover:bg-[#2D3148] transition-colors">
                <span className={`w-2 h-2 rounded-full shrink-0 ${
                  inc.verdict === 'BLOCK'   ? 'bg-red-500' :
                  inc.verdict === 'FLAGGED' ? 'bg-amber-500' : 'bg-emerald-500'
                }`} />
                <span className="text-xs text-gray-300 flex-1 truncate">
                  {inc.sourceService} → {inc.targetService}
                </span>
                <span className="text-[10px] text-gray-500 shrink-0 truncate max-w-[200px]">{inc.reason}</span>
                <span className={`text-[10px] font-semibold shrink-0 ${
                  inc.verdict === 'BLOCK'   ? 'text-red-400' :
                  inc.verdict === 'FLAGGED' ? 'text-amber-400' : 'text-emerald-400'
                }`}>{inc.verdict}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Identity inspector modal */}
      <IdentityInspectorModal
        service={inspectedSvc}
        open={inspectedSvc !== null}
        onClose={() => setInspectedSvc(null)}
      />
    </DashboardShell>
  );
}
