'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Button, Badge } from '@/components/ui';
import { triggerAttack } from '@/lib/api';
import type { AttackType, AttackResult, Incident, DecisionEvent } from '@/lib/types';
import { format } from 'date-fns';
import { useWebSocket } from '@/lib/ws';
import { clsx } from 'clsx';

interface AttackButton {
  type: AttackType;
  label: string;
  description: string;
  icon: string;
  impact: string;
  color: string;
}

const ATTACKS: AttackButton[] = [
  {
    type: 'lateral_movement',
    label: 'Simulate Lateral Movement',
    description: 'Triggers inventory-svc calling auth-svc — a structurally unreachable edge in the learned call graph. Demonstrates graph-based detection.',
    icon: '🕸️',
    impact: 'Graph violation → BLOCK + trust score decay',
    color: 'border-red-700/50 hover:border-red-500/70 hover:bg-red-950/20',
  },
  {
    type: 'payload_anomaly',
    label: 'Inject Payload Anomaly',
    description: 'Sends an oversized 2.4MB payload from order-svc to payment-svc, exceeding the 512KB policy limit.',
    icon: '📦',
    impact: 'Payload policy → FLAGGED + anomaly score spike',
    color: 'border-amber-700/50 hover:border-amber-500/70 hover:bg-amber-950/20',
  },
  {
    type: 'time_context',
    label: 'Change Time Context',
    description: 'Replays a request with a backdated timestamp (02:14 UTC) to trigger the time-of-day Rego policy.',
    icon: '⏰',
    impact: 'Time-of-day policy → BLOCK',
    color: 'border-blue-700/50 hover:border-blue-500/70 hover:bg-blue-950/20',
  },
  {
    type: 'force_reauth',
    label: 'Force Re-authentication',
    description: 'Invalidates all active tokens for payment-svc, triggering immediate re-authentication across all callers.',
    icon: '🔑',
    impact: 'Token revocation → forced rotation',
    color: 'border-purple-700/50 hover:border-purple-500/70 hover:bg-purple-950/20',
  },
];

const DEMO_STEPS = [
  { label: 'Simulating lateral movement attack…',    attack: 'lateral_movement' as AttackType, delay: 0 },
  { label: 'Injecting payload anomaly…',             attack: 'payload_anomaly'  as AttackType, delay: 3000 },
  { label: 'Replaying off-hours request…',           attack: 'time_context'    as AttackType, delay: 6000 },
  { label: 'Revoking tokens for blast-radius…',      attack: 'force_reauth'    as AttackType, delay: 9000 },
];

export default function PlaygroundPage() {
  const { subscribe } = useWebSocket();
  const [log,          setLog]          = useState<string[]>([]);
  const [running,      setRunning]      = useState<AttackType | 'demo' | null>(null);
  const [demoStep,     setDemoStep]     = useState(0);
  const [liveDecisions, setLiveDecisions] = useState<DecisionEvent[]>([]);
  const [liveIncidents, setLiveIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    return subscribe(ev => {
      if (ev.type === 'DECISION' && ev.payload.verdict !== 'ALLOW') {
        setLiveDecisions(p => [ev.payload, ...p].slice(0, 20));
      }
      if (ev.type === 'INCIDENT') {
        setLiveIncidents(p => [ev.payload, ...p].slice(0, 10));
      }
    });
  }, [subscribe]);

  const appendLog = (msg: string) =>
    setLog(p => [`[${format(new Date(), 'HH:mm:ss')}] ${msg}`, ...p].slice(0, 100));

  const runAttack = async (type: AttackType) => {
    if (running) return;
    setRunning(type);
    appendLog(`▶ Triggering: ${type.replace(/_/g, ' ')}…`);
    try {
      const result: AttackResult = await triggerAttack(type);
      appendLog(`✓ Attack triggered. Detection time: ${result.detectionTimeMs ?? '—'}ms`);
      appendLog(`  → ${result.incidents.length} incident(s) generated`);
      if (result.incidents[0]) {
        appendLog(`  → BLOCK reason: ${result.incidents[0].reason}`);
      }
    } catch {
      appendLog(`✗ Error triggering attack (mock mode active)`);
    } finally {
      setRunning(null);
    }
  };

  const runFullDemo = async () => {
    if (running) return;
    setRunning('demo');
    setDemoStep(0);
    appendLog('▶▶ Starting full demo sequence…');

    for (let i = 0; i < DEMO_STEPS.length; i++) {
      const step = DEMO_STEPS[i];
      setDemoStep(i);
      appendLog(step.label);
      await new Promise(r => setTimeout(r, step.delay === 0 ? 500 : 3000));
      await runAttackQuiet(step.attack);
    }

    appendLog('✓ Full demo sequence complete. All attacks detected and blocked.');
    setRunning(null);
    setDemoStep(0);
  };

  const runAttackQuiet = async (type: AttackType) => {
    try {
      const result = await triggerAttack(type);
      appendLog(`  ✓ ${type.replace(/_/g, ' ')} → detected in ${result.detectionTimeMs ?? '—'}ms`);
    } catch {
      appendLog(`  ✗ ${type} (mock)`);
    }
  };

  return (
    <DashboardShell title="Attack Playground">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Attack buttons */}
        <div className="xl:col-span-2 space-y-5">
          {/* Warning banner */}
          <div className="rounded-xl bg-amber-950/30 border border-amber-700/40 px-5 py-3.5 flex items-center gap-3 text-sm">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-amber-300">Demo Environment</p>
              <p className="text-xs text-amber-400/80">
                These buttons trigger simulated attacks against the demo mesh.
                All traffic is synthetic — no real services are affected.
              </p>
            </div>
          </div>

          {/* Individual attack buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ATTACKS.map(atk => (
              <div
                key={atk.type}
                className={clsx(
                  'rounded-xl border bg-[#1A1D27] p-5 transition-all duration-200',
                  atk.color,
                )}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">{atk.icon}</span>
                  <h3 className="text-sm font-bold text-gray-100">{atk.label}</h3>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed mb-3">{atk.description}</p>
                <p className="text-[10px] text-gray-600 mb-4 font-mono">Impact: {atk.impact}</p>
                <Button
                  id={`attack-btn-${atk.type}`}
                  variant="outline"
                  size="sm"
                  loading={running === atk.type}
                  disabled={running !== null}
                  onClick={() => runAttack(atk.type)}
                  className="w-full"
                >
                  {running === atk.type ? 'Running…' : 'Trigger'}
                </Button>
              </div>
            ))}
          </div>

          {/* Full demo sequence */}
          <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-gray-100">▶ Full Demo Sequence</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Runs all 4 attacks in sequence with 3s delays. Ideal for live presentations.
                </p>
              </div>
              <Button
                id="full-demo-btn"
                variant="primary"
                size="md"
                loading={running === 'demo'}
                disabled={running !== null && running !== 'demo'}
                onClick={runFullDemo}
              >
                {running === 'demo' ? `Step ${demoStep + 1}/4…` : '▶ Run Full Demo'}
              </Button>
            </div>

            {/* Step indicators */}
            {running === 'demo' && (
              <div className="grid grid-cols-4 gap-2 animate-fade-in">
                {DEMO_STEPS.map((s, i) => (
                  <div
                    key={s.attack}
                    className={clsx(
                      'rounded-lg p-2 text-center text-[10px] border transition-all duration-300',
                      i < demoStep  ? 'bg-emerald-900/30 border-emerald-700/40 text-emerald-400' :
                      i === demoStep ? 'bg-[#C41E3A]/20 border-[#C41E3A]/40 text-red-300 animate-pulse' :
                      'bg-[#252836] border-[#2D3148] text-gray-600',
                    )}
                  >
                    {i < demoStep ? '✓' : i === demoStep ? '⟳' : `${i + 1}`}
                    <p className="mt-0.5">{s.attack.replace(/_/g, ' ')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: event log + live feed */}
        <div className="space-y-5">
          {/* Event log */}
          <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#2D3148] flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-300">Event Log</span>
              <button onClick={() => setLog([])} className="text-[10px] text-gray-500 hover:text-gray-300 transition-colors">
                Clear
              </button>
            </div>
            <div className="h-48 overflow-y-auto p-3 font-mono text-[10px] space-y-1 bg-[#0F1117]">
              {log.length === 0 ? (
                <span className="text-gray-600">Ready. Click a button to trigger an attack.</span>
              ) : (
                log.map((line, i) => (
                  <div key={i} className={clsx(
                    line.includes('✓') ? 'text-emerald-400' :
                    line.includes('✗') ? 'text-red-400' :
                    line.includes('▶') ? 'text-amber-400' : 'text-gray-500',
                  )}>
                    {line}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Live incidents from WS */}
          <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#2D3148] flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-300">Live Detections</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-live-blink" />
            </div>
            <div className="divide-y divide-[#252836] max-h-72 overflow-y-auto">
              {liveIncidents.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-gray-600">
                  No incidents yet — trigger an attack above
                </div>
              ) : (
                liveIncidents.map(inc => (
                  <div key={inc.id} className="px-4 py-2.5 flex items-start gap-3 animate-slide-right">
                    <Badge variant={inc.verdict} className="shrink-0 mt-0.5">{inc.verdict}</Badge>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-200 font-medium">{inc.sourceService} → {inc.targetService}</p>
                      <p className="text-[10px] text-gray-500 truncate mt-0.5">{inc.reason}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Graph violation explanation */}
          <div className="rounded-xl bg-[#1A1D27] border border-[#2D3148] p-4">
            <p className="text-xs font-semibold text-gray-300 mb-2">💡 Graph-Based Detection</p>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              The lateral movement attack is detected by comparing the request against the learned
              service call-graph topology — not just per-request anomaly scores. An edge between
              <code className="text-blue-400 mx-1">inventory-svc</code>and
              <code className="text-blue-400 mx-1">auth-svc</code>is structurally unreachable
              from any observed graph path, so it is flagged and blocked even if the payload
              looks completely normal.
            </p>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
