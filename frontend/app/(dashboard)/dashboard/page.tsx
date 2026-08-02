'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { MetricCard, Card } from '@/components/ui';
import { TrafficGraph } from '@/components/dashboard/TrafficGraph';
import { DecisionFeed } from '@/components/dashboard/DecisionFeed';
import { TrustScorePanel } from '@/components/dashboard/TrustScorePanel';
import {
  Service, TrafficGraphData, DecisionEvent, Incident, MeshHealthMetrics,
} from '@/lib/types';
import {
  getServices, getTrafficGraph, getIncidents, getMeshHealth,
} from '@/lib/api';
import {
  generateDecisions, generateGraphData, DEMO_SERVICES, generateMeshHealth,
} from '@/lib/mock-data';
import { useWebSocket } from '@/lib/ws';

export default function DashboardOverviewPage() {
  const [services, setServices] = useState<Service[]>(DEMO_SERVICES);
  const [graphData, setGraphData] = useState<TrafficGraphData>({ nodes: [], links: [] });
  const [decisions, setDecisions] = useState<DecisionEvent[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [health, setHealth] = useState<MeshHealthMetrics>({
    totalServices: 0,
    trustedCount: 0,
    flaggedCount: 0,
    blockedCount: 0,
    quarantinedCount: 0,
    detectionRate: 0,
    totalDecisions: 0,
    totalBlocks: 0,
    falsePositiveRate: 0,
    overallHealth: 'green'
  });
  const [selectedIncidentForReplay, setSelectedIncidentForReplay] = useState<Incident | null>(null);

  const { subscribe } = useWebSocket();

  // Initial fetch
  useEffect(() => {
    // Populate mock data on client mount to prevent hydration mismatch
    setGraphData(generateGraphData());
    setDecisions(generateDecisions(40));
    setHealth(generateMeshHealth());

    getServices().then(setServices).catch(() => {});
    getTrafficGraph().then(setGraphData).catch(() => {});
    getIncidents().then(setIncidents).catch(() => {});
  }, []);

  // WebSocket live updates
  useEffect(() => {
    return subscribe((event) => {
      if (event.type === 'DECISION') {
        const dec = event.payload as DecisionEvent;
        setDecisions((prev) => [dec, ...prev].slice(0, 100));
      } else if (event.type === 'GRAPH_UPDATE') {
        setGraphData(event.payload as TrafficGraphData);
      } else if (event.type === 'TRUST_SCORE_UPDATE') {
        const { serviceId, score, state } = event.payload as {
          serviceId: string; score: number; state: Service['trustState'];
        };
        setServices((prev) =>
          prev.map((s) => (s.id === serviceId ? { ...s, trustScore: score, trustState: state } : s))
        );
      } else if (event.type === 'INCIDENT') {
        const inc = event.payload as Incident;
        setIncidents((prev) => [inc, ...prev]);
        // Trigger cinematic replay on new incident
        if (inc.verdict === 'BLOCK') {
          setSelectedIncidentForReplay(inc);
        }
      }
    });
  }, [subscribe]);

  return (
    <DashboardShell title="Overview">
      <div className="space-y-6">
        {/* Top Metric Cards Bar (VoiceBox Magazine Style) */}
        <div className="grid grid-[#0A0A0A] grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Total Decisions"
            value={health.totalDecisions.toLocaleString()}
            trend="up"
            trendLabel="+1,240 past 1h"
            status="good"
          />
          <MetricCard
            label="P95 Latency"
            value="4.2"
            unit="ms"
            trend="down"
            trendLabel="≤15ms target met"
            status="good"
          />
          <MetricCard
            label="Lateral Movement Detection"
            value={`${(health.detectionRate * 100).toFixed(0)}%`}
            trend="up"
            trendLabel=">90% threshold"
            status="good"
          />
          <MetricCard
            label="Blocked Intrusions"
            value={health.totalBlocks}
            trend="neutral"
            trendLabel={`${health.quarantinedCount} quarantined`}
            status={health.totalBlocks > 0 ? 'warn' : 'good'}
          />
        </div>

        {/* Main Grid: Graph + EKG Heartbeats + Live Decision Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 cols): Traffic Graph + EKG Trust Scores */}
          <div className="lg:col-span-8 space-y-6">
            {/* Live Traffic Mesh Graph with Replay & Time Travel */}
            <TrafficGraph
              data={graphData}
              replayIncident={selectedIncidentForReplay}
            />

            {/* EKG Heartbeat Trust Score Panel */}
            <TrustScorePanel services={services} />
          </div>

          {/* Right Column (4 cols): Live Decision Feed */}
          <div className="lg:col-span-4 h-[680px]">
            <DecisionFeed
              decisions={decisions}
              onDecisionSelect={(d) => {
                const matchedIncident: Incident = {
                  id: d.id,
                  timestamp: d.timestamp,
                  sourceService: d.sourceService,
                  targetService: d.targetService,
                  verdict: d.verdict,
                  reason: d.reason,
                  severity: d.verdict === 'BLOCK' ? 'critical' : 'medium',
                  isGraphViolation: d.reason.toLowerCase().includes('graph') || d.reason.toLowerCase().includes('path'),
                  anomalyScore: d.anomalyScore,
                  trustScoreBefore: d.trustScore,
                  trustScoreAfter: Math.max(0, d.trustScore - 0.2),
                };
                setSelectedIncidentForReplay(matchedIncident);
              }}
            />
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
