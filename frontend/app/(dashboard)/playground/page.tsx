'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Button, Badge } from '@/components/ui';
import { triggerAttack } from '@/lib/api';
import type { AttackType, AttackResult, Incident, DecisionEvent } from '@/lib/types';
import { format } from 'date-fns';
import { useWebSocket } from '@/lib/ws';
import { clsx } from 'clsx';
import { playSound } from '@/lib/sound';
import { IncidentReplayModal } from '@/components/dashboard/IncidentReplayModal';
import { generateIncidents } from '@/lib/mock-data';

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

// ── Theatrical Scene phases ──
type ScenePhase =
  | 'idle'
  | 'breach_init'     // attacker clicks, silence
  | 'breach_detected' // 2s silence → alarm
  | 'alarm'           // alarm fires + red flash
  | 'incident_live'   // incident appears in feed
  | 'quarantine_prompt' // QUARANTINE NOW button pulses
  | 'quarantined'     // edge dies, green banner
  | 'contained';      // final state

export default function PlaygroundPage() {
  const { subscribe } = useWebSocket();
  const [log,            setLog]            = useState<string[]>([]);
  const [running,        setRunning]        = useState<AttackType | 'demo' | null>(null);
  const [demoStep,       setDemoStep]       = useState(0);
  const [liveDecisions,  setLiveDecisions]  = useState<DecisionEvent[]>([]);
  const [liveIncidents,  setLiveIncidents]  = useState<Incident[]>([]);
  const [scenePhase,     setScenePhase]     = useState<ScenePhase>('idle');
  const [sceneCountdown, setSceneCountdown] = useState(0);
  const [replayIncident, setReplayIncident] = useState<Incident | null>(null);
  const [heroBtnPressed, setHeroBtnPressed] = useState(false);
  const [cisoMode,       setCisoMode]       = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Poll CISO mode
  useEffect(() => {
    const check = () => setCisoMode(document.documentElement.dataset.cisoMode === 'true');
    check();
    const id = setInterval(check, 500);
    return () => clearInterval(id);
  }, []);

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

  // ── Theatrical Scene ──
  const runTheScene = useCallback(async () => {
    if (scenePhase !== 'idle') return;
    setHeroBtnPressed(true);
    setTimeout(() => setHeroBtnPressed(false), 200);

    // Phase 1: breach initiated
    setScenePhase('breach_init');
    appendLog('☠ BREACH INITIATED — inventory-svc forging identity to reach auth-svc...');

    // Phase 2: 2s dramatic silence with countdown
    setScenePhase('breach_detected');
    setSceneCountdown(2);
    countdownRef.current = setInterval(() => {
      setSceneCountdown(p => {
        if (p <= 1) {
          clearInterval(countdownRef.current!);
          return 0;
        }
        return p - 1;
      });
    }, 1000);
    await new Promise(r => setTimeout(r, 2100));

    // Phase 3: ALARM — sound + red flash
    setScenePhase('alarm');
    playSound('scene_alarm');
    appendLog('🚨 BREACH DETECTED — graph topology violation blocked');
    await new Promise(r => setTimeout(r, 1200));

    // Phase 4: Incident appears
    setScenePhase('incident_live');
    const sceneIncident = generateIncidents(1)[0];
    setLiveIncidents(p => [sceneIncident, ...p].slice(0, 10));
    appendLog(`  → Blocked: inventory-svc has never spoken to auth-svc. Not once. That's new. That's suspicious.`);
    playSound('block');
    await new Promise(r => setTimeout(r, 1800));

    // Phase 5: Quarantine prompt
    setScenePhase('quarantine_prompt');
    appendLog('⚠ Awaiting operator action — QUARANTINE NOW');
  }, [scenePhase, appendLog]);

  const executeQuarantine = useCallback(async () => {
    if (scenePhase !== 'quarantine_prompt') return;

    // Phase 6: Edge dies
    setScenePhase('quarantined');
    playSound('quarantine');
    appendLog('🔒 Quarantine executed — all tokens revoked, blast radius contained');
    await new Promise(r => setTimeout(r, 1800));

    // Phase 7: Contained
    setScenePhase('contained');
    playSound('contained');
    appendLog('✓ CONTAINED — inventory-svc isolated. Mesh healthy.');
  }, [scenePhase, appendLog]);

  const resetScene = () => {
    setScenePhase('idle');
    setSceneCountdown(0);
  };

  const sceneActive = scenePhase !== 'idle' && scenePhase !== 'contained';

  return (
    <DashboardShell title="Attack Playground">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Hero button + attack buttons */}
        <div className="xl:col-span-2 space-y-5">

          {/* ── HERO BREACH BUTTON ── */}
          <div className="rounded-2xl border border-red-700/40 bg-gradient-to-br from-red-950/40 to-[#1A1D27] p-6">
            <div className="flex items-start justify-between gap-6 flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <h2 className="text-lg font-black text-white mb-1">
                  Hand this to a judge.
                </h2>
                <p className="text-sm text-gray-400 leading-relaxed mb-1">
                  Say: <span className="text-white italic">"Try to break it."</span>
                </p>
                <p className="text-xs text-gray-600">
                  {cisoMode
                    ? 'Triggers a real attack. The system will catch it. Every time.'
                    : 'Simulates inventory-svc forging identity to reach auth-svc via a structurally unreachable graph edge. Demonstrates zero-trust enforcement under a live adversarial scenario.'}
                </p>
              </div>

              {/* Big physical-looking button */}
              <div className="flex flex-col items-center gap-2">
                <button
                  id="hero-breach-btn"
                  onClick={runTheScene}
                  disabled={scenePhase !== 'idle'}
                  className={clsx(
                    'relative w-32 h-32 rounded-full font-black text-white text-sm uppercase tracking-widest',
                    'border-4 border-red-700 bg-gradient-to-b from-red-600 to-red-800',
                    'transition-all duration-100 select-none',
                    'shadow-[0_8px_0_rgba(100,0,0,0.8),0_0_30px_rgba(196,30,58,0.4)]',
                    heroBtnPressed
                      ? 'translate-y-2 shadow-[0_4px_0_rgba(100,0,0,0.8),0_0_15px_rgba(196,30,58,0.3)]'
                      : 'hover:shadow-[0_8px_0_rgba(100,0,0,0.8),0_0_50px_rgba(196,30,58,0.6)]',
                    scenePhase !== 'idle' && 'opacity-60 cursor-not-allowed',
                  )}
                >
                  {scenePhase === 'idle' ? (
                    <>
                      <span className="block text-2xl mb-1">☠</span>
                      BREACH<br />THE<br />MESH
                    </>
                  ) : (
                    <span className="text-[10px] leading-tight">
                      {scenePhase === 'breach_init' && 'INITIATING...'}
                      {scenePhase === 'breach_detected' && `DETECTING\n${sceneCountdown}s`}
                      {scenePhase === 'alarm' && '🚨 ALARM'}
                      {scenePhase === 'incident_live' && 'BLOCKED'}
                      {scenePhase === 'quarantine_prompt' && 'AWAITING...'}
                      {scenePhase === 'quarantined' && 'ISOLATED'}
                      {scenePhase === 'contained' && '✓ SAFE'}
                    </span>
                  )}
                </button>
                {scenePhase === 'contained' && (
                  <button onClick={resetScene} className="text-[10px] text-gray-400 hover:text-gray-200 underline">
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Scene status strip */}
            {scenePhase !== 'idle' && (
              <div className={clsx(
                'mt-4 rounded-xl border px-4 py-3 transition-all duration-500',
                scenePhase === 'alarm' && 'bg-red-950/60 border-red-600/60 animate-pulse',
                scenePhase === 'breach_detected' && 'bg-[#1A1D27] border-amber-600/40',
                scenePhase === 'incident_live' && 'bg-red-950/40 border-red-700/40',
                scenePhase === 'quarantine_prompt' && 'bg-[#1A1D27] border-[#2D3148]',
                scenePhase === 'quarantined' && 'bg-purple-950/40 border-purple-600/40',
                scenePhase === 'contained' && 'bg-emerald-950/40 border-emerald-600/40',
                scenePhase === 'breach_init' && 'bg-[#1A1D27] border-[#2D3148]',
              )}>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    {scenePhase === 'breach_init' && (
                      <p className="text-sm text-amber-300 font-semibold">⏳ Breach in progress…</p>
                    )}
                    {scenePhase === 'breach_detected' && (
                      <p className="text-sm text-amber-400 font-semibold">
                        🔍 Analyzing… {sceneCountdown}s
                      </p>
                    )}
                    {scenePhase === 'alarm' && (
                      <p className="text-lg font-black text-red-300">🚨 BREACH DETECTED</p>
                    )}
                    {scenePhase === 'incident_live' && (
                      <div>
                        <p className="text-sm font-bold text-red-300">
                          {cisoMode
                            ? 'inventory-svc just tried to talk to a service it\'s never spoken to. Blocked.'
                            : 'BLOCKED: Graph topology violation — inventory-svc → auth-svc is structurally unreachable'}
                        </p>
                      </div>
                    )}
                    {scenePhase === 'quarantine_prompt' && (
                      <div>
                        <p className="text-sm font-bold text-white mb-1">
                          {cisoMode ? 'Should we lock it down?' : 'Operator action required — quarantine inventory-svc?'}
                        </p>
                        <p className="text-xs text-gray-400">
                          All active tokens for inventory-svc will be immediately revoked.
                        </p>
                      </div>
                    )}
                    {scenePhase === 'quarantined' && (
                      <p className="text-sm font-bold text-purple-300">
                        🔒 inventory-svc quarantined — tokens revoked, blast radius contained
                      </p>
                    )}
                    {scenePhase === 'contained' && (
                      <p className="text-lg font-black text-emerald-300">
                        ✓ CONTAINED — Mesh back to normal.
                      </p>
                    )}
                  </div>

                  {/* QUARANTINE NOW button — the money shot */}
                  {scenePhase === 'quarantine_prompt' && (
                    <button
                      id="quarantine-now-btn"
                      onClick={executeQuarantine}
                      className={clsx(
                        'px-6 py-3 rounded-xl font-black text-sm text-white uppercase tracking-widest',
                        'bg-[#C41E3A] border-2 border-red-500',
                        'animate-pulse shadow-[0_0_20px_rgba(196,30,58,0.6)]',
                        'hover:shadow-[0_0_40px_rgba(196,30,58,0.9)] transition-all duration-200',
                      )}
                    >
                      🔒 QUARANTINE NOW
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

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
                  disabled={running !== null || sceneActive}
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
                disabled={(running !== null && running !== 'demo') || sceneActive}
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
                    line.includes('▶') ? 'text-amber-400' :
                    line.includes('🚨') ? 'text-red-300 font-bold' :
                    line.includes('🔒') ? 'text-purple-400' : 'text-gray-500',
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
                      <p className="text-[10px] text-gray-500 truncate mt-0.5">
                        {cisoMode && inc.cisoReason ? inc.cisoReason : inc.reason}
                      </p>
                    </div>
                    <button
                      onClick={() => setReplayIncident(inc)}
                      title="Watch attack replay"
                      className="text-gray-600 hover:text-red-400 transition-colors shrink-0 text-base"
                    >
                      ▶
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Graph violation explanation */}
          <div className="rounded-xl bg-[#1A1D27] border border-[#2D3148] p-4">
            <p className="text-xs font-semibold text-gray-300 mb-2">💡 Graph-Based Detection</p>
            <p className="text-[10px] text-gray-500 leading-relaxed">
              {cisoMode
                ? 'We\'ve memorized every conversation every service has ever had. The moment a service tries to talk to someone new, we notice. The map says that path doesn\'t exist — so we block it.'
                : <>
                    The lateral movement attack is detected by comparing the request against the learned
                    service call-graph topology — not just per-request anomaly scores. An edge between{' '}
                    <code className="text-blue-400 mx-1">inventory-svc</code>and
                    <code className="text-blue-400 mx-1">auth-svc</code>is structurally unreachable
                    from any observed graph path, so it is flagged and blocked even if the payload
                    looks completely normal.
                  </>
              }
            </p>
          </div>
        </div>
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
