'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Timeline, Card, Badge, Button } from '@/components/ui';
import { TrafficGraph } from '@/components/dashboard/TrafficGraph';
import { IncidentReplayModal, IncidentReplayItem } from '@/components/dashboard/IncidentReplayModal';
import { Incident, TrafficGraphData } from '@/lib/types';
import { getIncidents, getTrafficGraph } from '@/lib/api';
import { generateIncidents, generateGraphData } from '@/lib/mock-data';
import { useWebSocket } from '@/lib/ws';

export default function IncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>(generateIncidents(15));
  const [graphData, setGraphData] = useState<TrafficGraphData>(generateGraphData());
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [replayModalIncident, setReplayModalIncident] = useState<IncidentReplayItem | null>(null);

  const { subscribe } = useWebSocket();

  useEffect(() => {
    getIncidents().then(setIncidents).catch(() => {});
    getTrafficGraph().then(setGraphData).catch(() => {});
  }, []);

  useEffect(() => {
    return subscribe((event) => {
      if (event.type === 'INCIDENT') {
        const inc = event.payload as Incident;
        setIncidents((prev) => [inc, ...prev]);
      }
    });
  }, [subscribe]);

  const activeIncident = selectedIncident ?? incidents[0];

  const handleLaunchFullReplay = (inc: Incident) => {
    const incEvent: IncidentReplayItem = {
      id: inc.id,
      timestamp: inc.timestamp,
      attackType: inc.isGraphViolation ? 'Unreachable Edge Lateral Movement' : 'Policy Violation',
      sourceService: inc.sourceService,
      targetService: inc.targetService,
      affectedNodes: [inc.sourceService, 'payment-service', inc.targetService],
      trustScoreDrop: inc.trustScoreBefore - inc.trustScoreAfter,
      actionTaken: inc.verdict === 'BLOCK' ? 'CONTAINED & QUARANTINED' : 'FLAGGED FOR INSPECTION',
      reason: inc.reason,
    };
    setReplayModalIncident(incEvent);
  };

  return (
    <DashboardShell title="Incidents & Attack Replay">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Cinematic Attack Path Visualizer */}
        <div className="lg:col-span-7 space-y-6">
          <TrafficGraph
            data={graphData}
            replayIncident={activeIncident}
          />

          {activeIncident && (
            <Card
              title={`Incident Replay: ${activeIncident.id}`}
              featured={activeIncident.verdict === 'BLOCK'}
              action={
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleLaunchFullReplay(activeIncident)}
                >
                  🎬 FULL-SCREEN REPLAY ➔
                </Button>
              }
            >
              <div className="space-y-3 font-body">
                <div className="flex items-center gap-2">
                  <Badge variant={activeIncident.verdict}>{activeIncident.verdict}</Badge>
                  <Badge variant={activeIncident.severity}>{activeIncident.severity.toUpperCase()}</Badge>
                  {activeIncident.isGraphViolation && (
                    <Badge variant="neutral">LATERAL MOVEMENT</Badge>
                  )}
                </div>

                <p className="text-base font-extrabold text-[var(--nt-text)]">
                  {activeIncident.sourceService} <span className="text-[#EF4444]">➔</span> {activeIncident.targetService}
                </p>

                <div className="bg-[var(--nt-bg)] p-3 border-2 border-[#0A0A0A] dark:border-[#262626]">
                  <p className="text-xs font-mono text-[var(--nt-text-muted)]">{activeIncident.reason}</p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs font-mono pt-2 border-t border-[#E5E5E5] dark:border-[#262626]">
                  <div>
                    <span className="text-[var(--nt-text-muted)] block text-[10px]">ANOMALY SCORE</span>
                    <strong className="text-sm font-bold">{(activeIncident.anomalyScore * 100).toFixed(0)}%</strong>
                  </div>
                  <div>
                    <span className="text-[var(--nt-text-muted)] block text-[10px]">PREV TRUST</span>
                    <strong className="text-sm font-bold">{(activeIncident.trustScoreBefore * 100).toFixed(0)}%</strong>
                  </div>
                  <div>
                    <span className="text-[var(--nt-text-muted)] block text-[10px]">POST TRUST</span>
                    <strong className="text-sm font-bold text-[#EF4444]">{(activeIncident.trustScoreAfter * 100).toFixed(0)}%</strong>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right Column (5 cols): Incident Timeline Feed */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider font-display text-[var(--nt-text)]">
              Real-Time Incident Stream
            </h2>
            <span className="text-[10px] font-mono text-[#EF4444] font-bold">
              CLICK ENTRY TO REPLAY
            </span>
          </div>

          <Timeline
            incidents={incidents}
            onIncidentClick={(inc) => {
              setSelectedIncident(inc);
              handleLaunchFullReplay(inc);
            }}
          />
        </div>
      </div>

      {/* Full Screen Cinematic Incident Replay Modal */}
      {replayModalIncident && (
        <IncidentReplayModal
          incident={replayModalIncident}
          isOpen={!!replayModalIncident}
          onClose={() => setReplayModalIncident(null)}
        />
      )}
    </DashboardShell>
  );
}
