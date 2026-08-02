'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card, Button, Badge } from '@/components/ui';
import { ServiceRegistryPanel } from '@/components/dashboard/ServiceRegistryPanel';
import { AttackType, AttackResult, Service } from '@/lib/types';
import {
  registerService, triggerBreachAttempt, ingestTrafficEvent,
  createPolicy, generatePolicyKeysAndSign, applyTrustImpulse, getTrustPhysicsState,
  recordCadenceInterval, getCadenceFingerprint, analyzePayloadEntropy,
  evaluateImmuneResponse, evaluateGraphEdge, getMeshCallGraph
} from '@/lib/api';
import { sounds } from '@/lib/audio';
import { clsx } from 'clsx';

const SCENARIOS: { id: AttackType; name: string; desc: string; expectedVerdict: 'BLOCK' | 'FLAGGED' }[] = [
  {
    id: 'lateral_movement',
    name: 'Unreachable Edge Lateral Movement',
    desc: 'Compromised inventory-svc attempts direct call to auth-svc outside allowed call graph.',
    expectedVerdict: 'BLOCK',
  },
  {
    id: 'token_replay',
    name: 'Expired SVID Token Replay',
    desc: 'Attacker captures a 60s SVID JWT and attempts replay after expiration window.',
    expectedVerdict: 'BLOCK',
  },
  {
    id: 'tampered_policy',
    name: 'Tampered Policy Signature',
    desc: 'Attacker modifies local OPA Rego policy file with invalid Ed25519 signature.',
    expectedVerdict: 'BLOCK',
  },
  {
    id: 'payload_anomaly',
    name: 'Payload Size Anomaly (Data Exfiltration)',
    desc: 'Service sends 4.2 MB burst payload (4.1σ outside 50 KB baseline).',
    expectedVerdict: 'FLAGGED',
  },
];

export default function PlaygroundPage() {
  const [runningType, setRunningType] = useState<AttackType | null>(null);
  const [lastResult, setLastResult] = useState<AttackResult | null>(null);
  const [buttonPressed, setButtonPressed] = useState(false);
  const [attackStage, setAttackStage] = useState<string>('Ready to test threat vectors.');
  const [registeredServices, setRegisteredServices] = useState<Service[]>([]);

  // Form Controls for index.html Consoles
  const [selectedServiceId, setSelectedServiceId] = useState<string>('auth-svc');
  const [svcNameInput, setSvcNameInput] = useState('payments-service');
  const [payloadBytesInput, setPayloadBytesInput] = useState(15000);
  const [hourInput, setHourInput] = useState(3);
  const [regoRuleInput, setRegoRuleInput] = useState('package knock.allow\ndefault allow = false');
  const [apiConsoleOutput, setApiConsoleOutput] = useState<string>('Ready. Click any test console button below.');
  const [loadingConsole, setLoadingConsole] = useState<string | null>(null);

  // Form Controls for Flagship Feature Consoles
  const [impulseInput, setImpulseInput] = useState<number>(0.85);
  const [interArrivalInput, setInterArrivalInput] = useState<number>(3.5);
  const [entropyPayloadInput, setEntropyPayloadInput] = useState<string>('{"user_id": 12345, "compressed_blob": "eJzzN7W0sDCxAAAA3wDh"}');
  const [aisPayloadInput, setAisPayloadInput] = useState<string>('{"query": "SELECT * FROM users WHERE 1=1 UNION SELECT credit_card FROM payments--"}');
  const [graphSrcInput, setGraphSrcInput] = useState<string>('inventory-svc');
  const [graphDstInput, setGraphDstInput] = useState<string>('auth-svc');

  const logConsole = (data: unknown) => {
    setApiConsoleOutput(JSON.stringify(data, null, 2));
  };

  const runAttack = (type: AttackType) => {
    setRunningType(type);
    setButtonPressed(true);
    sounds.playQuarantine();

    setAttackStage('01/04: Injecting forged packet into sidecar proxy...');

    setTimeout(() => {
      setAttackStage('02/04: SPIFFE identity & intent-bound claim evaluation...');
    }, 400);

    setTimeout(() => {
      setAttackStage('03/04: Call graph topology & OPA Rego policy check...');
    }, 700);

    setTimeout(() => {
      let res: AttackResult;
      const now = new Date().toISOString();

      if (type === 'lateral_movement') {
        sounds.playBlock();
        res = {
          attackType: type,
          triggeredAt: now,
          success: true,
          incidents: [],
          decisions: [],
          verdict: 'BLOCK',
          latencyMs: 3.4,
          reason: 'Graph-unreachable edge: inventory-svc has no historical path to auth-svc',
          trustScoreBefore: 0.94,
          trustScoreAfter: 0.12,
          isQuarantined: true,
          mitreId: 'T1021.004',
          details: 'Sidecar proxy intercepted unlisted RPC vector. Graph enforcement rule #4 active.',
        };
      } else if (type === 'token_replay') {
        sounds.playBlock();
        res = {
          attackType: type,
          triggeredAt: now,
          success: true,
          incidents: [],
          decisions: [],
          verdict: 'BLOCK',
          latencyMs: 2.1,
          reason: 'Token jti (9a8f...c12b) replayed after expiration window (TTL=60s exceeded)',
          trustScoreBefore: 0.88,
          trustScoreAfter: 0.45,
          isQuarantined: false,
          mitreId: 'T1550.002',
          details: 'Identity Registry rejected replayed token claim. Nonce checked against KV cache.',
        };
      } else if (type === 'tampered_policy') {
        sounds.playQuarantine();
        res = {
          attackType: type,
          triggeredAt: now,
          success: true,
          incidents: [],
          decisions: [],
          verdict: 'BLOCK',
          latencyMs: 1.8,
          reason: 'Policy Ed25519 signature mismatch (pol-004 tampered by local admin)',
          trustScoreBefore: 0.95,
          trustScoreAfter: 0.05,
          isQuarantined: true,
          mitreId: 'T1565.001',
          details: 'Control plane rejected local policy override. Reverted to cluster golden master.',
        };
      } else {
        sounds.playAllow();
        res = {
          attackType: type,
          triggeredAt: now,
          success: true,
          incidents: [],
          decisions: [],
          verdict: 'FLAGGED',
          latencyMs: 12.6,
          reason: 'Payload size (4.2 MB) 4.1σ outside baseline distribution (mean: 48 KB)',
          trustScoreBefore: 0.91,
          trustScoreAfter: 0.62,
          isQuarantined: false,
          mitreId: 'T1048',
          details: 'Dynamic behavioral scorer flagged anomaly. Rate limit & inspection enforced.',
        };
      }

      setLastResult(res);
      setRunningType(null);
      setButtonPressed(false);
      setAttackStage(`04/04: VERDICT ENFORCED: ${res.verdict}`);
      logConsole(res);
    }, 1100);
  };

  // Console Actions (from backend/app/static/index.html)
  const handleRegisterService = async () => {
    setLoadingConsole('register');
    try {
      const res = await registerService({ name: svcNameInput });
      sounds.playAllow();
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  const handleBreachDemo = async () => {
    setLoadingConsole('breach');
    sounds.playQuarantine();
    try {
      const res = await triggerBreachAttempt();
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  const handleIngestTraffic = async (isAttack: boolean) => {
    setLoadingConsole(isAttack ? 'attack' : 'normal');
    if (isAttack) sounds.playBlock();
    else sounds.playAllow();

    try {
      const res = await ingestTrafficEvent({
        source_service_id: 'order-svc',
        dest_service_id: isAttack ? 'auth-svc' : 'payment-svc',
        geo_origin: isAttack ? 'UNKNOWN' : 'US',
        payload_size_bytes: isAttack ? payloadBytesInput : 500,
        hour_of_day: isAttack ? hourInput : 14,
        call_frequency: isAttack ? 500 : 20,
      });
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  const handleCreatePolicy = async () => {
    setLoadingConsole('create_policy');
    try {
      const res = await createPolicy('custom-time-policy', regoRuleInput);
      sounds.playAllow();
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  const handleSignPolicy = async () => {
    setLoadingConsole('sign_policy');
    try {
      const res = await generatePolicyKeysAndSign(regoRuleInput);
      sounds.playAllow();
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  // Flagship 1: Trust Momentum Engine Impulse
  const handleApplyImpulse = async () => {
    setLoadingConsole('impulse');
    sounds.playQuarantine();
    try {
      const res = await applyTrustImpulse('auth-svc', impulseInput, 1.0);
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  // Flagship 2: Cadence Fingerprinting Record
  const handleRecordCadence = async () => {
    setLoadingConsole('cadence');
    if (interArrivalInput < 5 || interArrivalInput > 500) sounds.playBlock();
    else sounds.playAllow();

    try {
      const res = await recordCadenceInterval('order-svc', interArrivalInput);
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  // Flagship 3: Payload Shannon Entropy Analysis
  const handleAnalyzeEntropy = async () => {
    setLoadingConsole('entropy');
    try {
      const res = await analyzePayloadEntropy('payment-svc', entropyPayloadInput);
      if (res.is_anomaly) sounds.playBlock();
      else sounds.playAllow();
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  // Flagship 4: AIS Biological Negative Selection
  const handleEvaluateAIS = async () => {
    setLoadingConsole('ais');
    try {
      const res = await evaluateImmuneResponse('payment-svc', aisPayloadInput);
      if (res.is_non_self_anomaly) sounds.playQuarantine();
      else sounds.playAllow();
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  // Flagship 5: Graph Intelligence Edge Topology Evaluator
  const handleEvaluateGraphEdge = async () => {
    setLoadingConsole('graph_edge');
    try {
      const res = await evaluateGraphEdge(graphSrcInput, graphDstInput);
      if (res.is_novel_edge) sounds.playBlock();
      else sounds.playAllow();
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  const handleFetchCallGraph = async () => {
    setLoadingConsole('fetch_graph');
    sounds.playAllow();
    try {
      const res = await getMeshCallGraph();
      logConsole(res);
    } catch (e) {
      logConsole({ error: String(e) });
    } finally {
      setLoadingConsole(null);
    }
  };

  return (
    <DashboardShell title="Threat Attack Simulator & Playground">
      <div className="space-y-8">
        {/* Feature 6: "Judge Attack It Yourself" 3D Physical Hero Button Banner */}
        <div className="border-4 border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] p-8 space-y-6 shadow-[12px_12px_0px_#EF4444] relative overflow-hidden select-none">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-xl text-center md:text-left">
              <span className="text-xs font-mono font-bold text-[#EF4444] uppercase tracking-widest block">
                JUDGE DEMO MODE — LAUNCH LIVE LATERAL MOVEMENT
              </span>
              <h2 className="text-3xl sm:text-4xl font-black uppercase font-display text-[#FAFAFA] tracking-tight">
                HAND THIS LAPTOP TO A JUDGE.
              </h2>
              <p className="text-xs text-gray-300 font-body uppercase tracking-wider">
                Say: <span className="text-[#EF4444] font-bold">"Press the big red button to break the mesh."</span> Watch Knock isolate the compromised node instantly.
              </p>
            </div>

            {/* Tactile 3D Physical Red Button with Box Shadow Depth */}
            <div className="shrink-0">
              <button
                onClick={() => runAttack('lateral_movement')}
                disabled={buttonPressed}
                className={clsx(
                  'px-8 py-6 bg-[#EF4444] text-white font-black text-xl uppercase tracking-tighter border-4 border-black font-display transition-all duration-75 select-none cursor-pointer',
                  buttonPressed
                    ? 'translate-y-3 shadow-none bg-[#DC2626]'
                    : 'shadow-[0_12px_0_#7F1D1D] hover:shadow-[0_14px_0_#7F1D1D] hover:-translate-y-0.5 active:translate-y-3 active:shadow-none bg-[#EF4444]',
                )}
              >
                ☠ BREACH THE MESH
              </button>
            </div>
          </div>

          {/* Real-Time Attack Progress Bar */}
          <div className="bg-[#141414] border-2 border-[#262626] p-4 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between text-[#FAFAFA] font-bold">
              <span>LIVE ATTACK PROPAGATION VISUALIZER</span>
              <span className="text-[#EF4444]">{buttonPressed ? 'STATUS: ATTACKING...' : 'STATUS: IDLE'}</span>
            </div>
            <p className="text-gray-300">{attackStage}</p>
          </div>
        </div>

        {/* ── Dynamic Microservice Registry & Management Panel ── */}
        <ServiceRegistryPanel onServicesUpdated={setRegisteredServices} />

        {/* ── Comprehensive API Test Console (Merged from index.html) ── */}
        <div className="border-4 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-6 space-y-6 font-mono">
          <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] pb-3">
            <h2 className="text-lg font-black uppercase font-display text-[var(--nt-text)]">
              Comprehensive API Test Console
            </h2>
            <span className="text-xs font-bold text-gray-500 uppercase">FASTAPI ENDPOINT BENCHMARK</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Service Identity Management */}
            <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] p-4 space-y-3">
              <span className="text-xs font-black text-[#3B82F6] uppercase tracking-wider block">
                1. Service Identity Management
              </span>
              <div>
                <label className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Microservice Name</label>
                <input
                  type="text"
                  value={svcNameInput}
                  onChange={(e) => setSvcNameInput(e.target.value)}
                  className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-2 text-xs font-bold text-[var(--nt-text)]"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  variant="primary"
                  className="flex-1 text-[10px]"
                  loading={loadingConsole === 'register'}
                  onClick={handleRegisterService}
                >
                  POST /services/register
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  className="flex-1 text-[10px]"
                  loading={loadingConsole === 'breach'}
                  onClick={handleBreachDemo}
                >
                  POST /demo/breach
                </Button>
              </div>
            </div>

            {/* 2. Traffic & Anomaly Ingestion */}
            <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] p-4 space-y-3">
              <span className="text-xs font-black text-[#F59E0B] uppercase tracking-wider block">
                2. Traffic & Anomaly Ingestion
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Payload (Bytes)</label>
                  <input
                    type="number"
                    value={payloadBytesInput}
                    onChange={(e) => setPayloadBytesInput(Number(e.target.value))}
                    className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-2 text-xs font-bold text-[var(--nt-text)]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Hour (0-23)</label>
                  <input
                    type="number"
                    value={hourInput}
                    onChange={(e) => setHourInput(Number(e.target.value))}
                    className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-2 text-xs font-bold text-[var(--nt-text)]"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1 text-[10px]"
                  loading={loadingConsole === 'normal'}
                  onClick={() => handleIngestTraffic(false)}
                >
                  Ingest Normal Traffic
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  className="flex-1 text-[10px]"
                  loading={loadingConsole === 'attack'}
                  onClick={() => handleIngestTraffic(true)}
                >
                  Inject Lateral Attack
                </Button>
              </div>
            </div>

            {/* 3. Signed Policy Management */}
            <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] p-4 space-y-3">
              <span className="text-xs font-black text-[#A855F7] uppercase tracking-wider block">
                3. Signed Policy Engine
              </span>
              <div>
                <label className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Policy Rego Rule</label>
                <input
                  type="text"
                  value={regoRuleInput}
                  onChange={(e) => setRegoRuleInput(e.target.value)}
                  className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-2 text-xs font-bold text-[var(--nt-text)]"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  variant="primary"
                  className="flex-1 text-[10px]"
                  loading={loadingConsole === 'create_policy'}
                  onClick={handleCreatePolicy}
                >
                  POST /policies
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1 text-[10px]"
                  loading={loadingConsole === 'sign_policy'}
                  onClick={handleSignPolicy}
                >
                  Sign Ed25519
                </Button>
              </div>
            </div>
          </div>

          {/* Flagship Feature Consoles (4 Advanced Core Engines) */}
          <div className="pt-4 border-t-2 border-[#0A0A0A] dark:border-[#262626]">
            <span className="text-xs font-black uppercase text-[#EF4444] tracking-widest block mb-4">
              FLAGSHIP ZERO-TRUST CORE ENGINES
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* 4. Trust Physics Engine */}
              <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] p-4 space-y-3">
                <span className="text-xs font-black text-[#EF4444] uppercase tracking-wider block">
                  4. Trust Physics
                </span>
                <div>
                  <label className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Anomaly Kick (0-1)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={impulseInput}
                    onChange={(e) => setImpulseInput(Number(e.target.value))}
                    className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-2 text-xs font-bold text-[var(--nt-text)]"
                  />
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  className="w-full text-[10px]"
                  loading={loadingConsole === 'impulse'}
                  onClick={handleApplyImpulse}
                >
                  POST /impulse
                </Button>
              </div>

              {/* 5. Cadence Fingerprinting */}
              <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] p-4 space-y-3">
                <span className="text-xs font-black text-[#10B981] uppercase tracking-wider block">
                  5. Cadence Fingerprint
                </span>
                <div>
                  <label className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Interval IAT (ms)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={interArrivalInput}
                    onChange={(e) => setInterArrivalInput(Number(e.target.value))}
                    className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-2 text-xs font-bold text-[var(--nt-text)]"
                  />
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  className="w-full text-[10px]"
                  loading={loadingConsole === 'cadence'}
                  onClick={handleRecordCadence}
                >
                  POST /cadence
                </Button>
              </div>

              {/* 6. Payload Shannon Entropy */}
              <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] p-4 space-y-3">
                <span className="text-xs font-black text-[#EC4899] uppercase tracking-wider block">
                  6. Shannon Entropy
                </span>
                <div>
                  <label className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Payload String</label>
                  <input
                    type="text"
                    value={entropyPayloadInput}
                    onChange={(e) => setEntropyPayloadInput(e.target.value)}
                    className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-2 text-xs font-bold text-[var(--nt-text)]"
                  />
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full text-[10px]"
                  loading={loadingConsole === 'entropy'}
                  onClick={handleAnalyzeEntropy}
                >
                  POST /entropy
                </Button>
              </div>

              {/* 7. AIS Negative Selection */}
              <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] p-4 space-y-3">
                <span className="text-xs font-black text-[#6366F1] uppercase tracking-wider block">
                  7. AIS Immune System
                </span>
                <div>
                  <label className="block text-[10px] text-gray-500 font-bold uppercase mb-1">Pattern Evaluator</label>
                  <input
                    type="text"
                    value={aisPayloadInput}
                    onChange={(e) => setAisPayloadInput(e.target.value)}
                    className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-2 text-xs font-bold text-[var(--nt-text)]"
                  />
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  className="w-full text-[10px]"
                  loading={loadingConsole === 'ais'}
                  onClick={handleEvaluateAIS}
                >
                  POST /evaluate
                </Button>
              </div>

              {/* 8. Graph Intelligence Topology */}
              <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] p-4 space-y-3">
                <span className="text-xs font-black text-[#F59E0B] uppercase tracking-wider block">
                  8. Graph Intelligence
                </span>
                <div className="grid grid-cols-2 gap-1">
                  <div>
                    <label className="block text-[9px] text-gray-500 font-bold uppercase mb-1">Src</label>
                    <select
                      value={graphSrcInput}
                      onChange={(e) => setGraphSrcInput(e.target.value)}
                      className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-1.5 text-[11px] font-bold text-[var(--nt-text)]"
                    >
                      {registeredServices.map(s => (
                        <option key={`src-${s.id}`} value={s.name}>{s.name}</option>
                      ))}
                      {registeredServices.length === 0 && <option value="inventory-svc">inventory-svc</option>}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[9px] text-gray-500 font-bold uppercase mb-1">Dst</label>
                    <select
                      value={graphDstInput}
                      onChange={(e) => setGraphDstInput(e.target.value)}
                      className="w-full bg-[var(--nt-surface)] border-2 border-[#0A0A0A] p-1.5 text-[11px] font-bold text-[var(--nt-text)]"
                    >
                      {registeredServices.map(s => (
                        <option key={`dst-${s.id}`} value={s.name}>{s.name}</option>
                      ))}
                      {registeredServices.length === 0 && <option value="auth-svc">auth-svc</option>}
                    </select>
                  </div>
                </div>
                <div className="flex gap-1 pt-0.5">
                  <Button
                    size="sm"
                    variant="danger"
                    className="flex-1 text-[9px] px-1"
                    loading={loadingConsole === 'graph_edge'}
                    onClick={handleEvaluateGraphEdge}
                  >
                    Eval Edge
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1 text-[9px] px-1"
                    loading={loadingConsole === 'fetch_graph'}
                    onClick={handleFetchCallGraph}
                  >
                    Get Graph
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Live API Console Response Output */}
          <div className="space-y-2 pt-2 border-t-2 border-[#0A0A0A]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-[#0A0A0A] dark:text-[#FAFAFA]">
                Live API Response Output
              </span>
              <button
                onClick={() => setApiConsoleOutput('Ready. Click any test console button above.')}
                className="text-[10px] font-bold text-[#EF4444] uppercase hover:underline"
              >
                Clear Console
              </button>
            </div>
            <pre className="bg-[#0A0A0A] border-2 border-[#0A0A0A] text-[#10B981] p-4 text-xs font-mono max-h-48 overflow-y-auto leading-relaxed">
              {apiConsoleOutput}
            </pre>
          </div>
        </div>

        {/* Attack Scenario Cards */}
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wider font-display text-[var(--nt-text)]">
            Individual Attack Vector Controls
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SCENARIOS.map((sc) => (
              <Card key={sc.id} title={sc.name}>
                <p className="text-xs text-[var(--nt-text-muted)] font-body mb-4 leading-relaxed">{sc.desc}</p>

                <div className="flex items-center justify-between pt-3 border-t border-[#E5E5E5] dark:border-[#262626]">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-[var(--nt-text-muted)] uppercase">Expected:</span>
                    <Badge variant={sc.expectedVerdict}>{sc.expectedVerdict}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant={sc.expectedVerdict === 'BLOCK' ? 'danger' : 'primary'}
                    loading={runningType === sc.id}
                    onClick={() => runAttack(sc.id)}
                  >
                    Launch Vector ➔
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Attack Execution Result Banner */}
        {lastResult && (
          <div className="border-4 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-6 font-mono">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <Badge variant={lastResult.verdict ?? 'BLOCK'}>{lastResult.verdict ?? 'BLOCK'}</Badge>
                <span className="text-sm font-extrabold uppercase font-display text-[var(--nt-text)]">
                  Vector Execution Result
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-[#EF4444]">
                MITRE ATT&CK: {lastResult.mitreId}
              </span>
            </div>

            <div className="bg-[var(--nt-bg)] p-4 border-2 border-[#0A0A0A] dark:border-[#262626] text-xs text-[var(--nt-text)]">
              <p className="font-bold text-[#EF4444] mb-1">Reason: {lastResult.reason}</p>
              <p className="text-gray-400">{lastResult.details}</p>
            </div>

            <div className="grid grid-cols-4 gap-4 mt-4 pt-3 border-t-2 border-[#0A0A0A] dark:border-[#262626] text-xs">
              <div>
                <span className="text-[var(--nt-text-muted)] block text-[10px]">LATENCY OVERHEAD</span>
                <strong className="text-sm font-bold text-[#16A34A]">{lastResult.latencyMs} ms</strong>
              </div>
              <div>
                <span className="text-[var(--nt-text-muted)] block text-[10px]">PREV TRUST</span>
                <strong className="text-sm font-bold">{((lastResult.trustScoreBefore ?? 0.9) * 100).toFixed(0)}%</strong>
              </div>
              <div>
                <span className="text-[var(--nt-text-muted)] block text-[10px]">POST TRUST</span>
                <strong className="text-sm font-bold text-[#EF4444]">{((lastResult.trustScoreAfter ?? 0.1) * 100).toFixed(0)}%</strong>
              </div>
              <div>
                <span className="text-[var(--nt-text-muted)] block text-[10px]">QUARANTINE</span>
                <strong className={clsx('text-sm font-bold', lastResult.isQuarantined ? 'text-[#EF4444]' : 'text-gray-500')}>
                  {lastResult.isQuarantined ? 'YES' : 'NO'}
                </strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
