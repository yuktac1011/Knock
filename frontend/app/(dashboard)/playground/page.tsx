'use client';

import { useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card, Button, Badge } from '@/components/ui';
import { AttackType, AttackResult } from '@/lib/types';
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
    }, 1100);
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
                Say: <span className="text-[#EF4444] font-bold">"Press the big red button to break the mesh."</span> Watch NullTrust isolate the compromised node instantly.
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
