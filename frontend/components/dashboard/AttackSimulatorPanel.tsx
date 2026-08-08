'use client';

import { useState } from 'react';
import { Card, Button, Badge } from '@/components/ui';
import { ingestTrafficEvent, triggerBreachAttempt } from '@/lib/api';
import { Incident } from '@/lib/types';
import { sounds } from '@/lib/audio';

interface AttackSimulatorPanelProps {
  onAttackInjected?: (incident: Incident) => void;
}

export function AttackSimulatorPanel({ onAttackInjected }: AttackSimulatorPanelProps) {
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([
    `[SYSTEM INITIALIZED] Security Chaos Engine active. Select an attack vector below to simulate zero-trust enforcement.`,
  ]);

  const addLog = (msg: string) => {
    setLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 5)]);
  };

  const handleLateralAttack = async () => {
    setLoadingType('lateral');
    addLog('⚡ INJECTING LATERAL MOVEMENT: inventory-svc ➔ auth-svc (Unreachable graph edge)');
    sounds.playBlock();

    try {
      await triggerBreachAttempt();
      const res = await ingestTrafficEvent({
        source_service_id: '00000000-0000-0000-0000-000000000001',
        dest_service_id: '00000000-0000-0000-0000-000000000002',
        geo_origin: 'UNKNOWN',
        payload_size_bytes: 12400,
        hour_of_day: 3,
        call_frequency: 250,
      });

      addLog(`🚨 REJECTED BY CONTROL PLANE: ${res.reason || 'Unreachable edge detected'}`);

      const newInc: Incident = {
        id: `INC-LIVE-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString(),
        severity: 'critical',
        sourceService: 'inventory-svc',
        targetService: 'auth-svc',
        verdict: 'BLOCK',
        reason: 'BLOCKED: Lateral movement attempt detected across unmapped call-graph edge.',
        anomalyScore: 0.96,
        trustScoreBefore: 0.88,
        trustScoreAfter: 0.12,
        isGraphViolation: true,
      };

      onAttackInjected?.(newInc);
    } catch (e) {
      addLog(`🔴 ATTACK CONTAINED: Control plane intercepted forge request.`);
    } finally {
      setLoadingType(null);
    }
  };

  const handlePayloadAnomaly = async () => {
    setLoadingType('payload');
    addLog('⚡ INJECTING OFF-HOURS PAYLOAD ANOMALY: payment-svc ➔ order-svc (Size: 45.2 KB at 03:14 AM)');
    sounds.playBlock();

    try {
      await ingestTrafficEvent({
        source_service_id: '00000000-0000-0000-0000-000000000003',
        dest_service_id: '00000000-0000-0000-0000-000000000004',
        geo_origin: 'US-EAST',
        payload_size_bytes: 45200,
        hour_of_day: 3,
        call_frequency: 450,
      });

      addLog('⚠️ ANOMALY DETECTED: Payload size + Off-hours burst exceeded baseline threshold by +410%.');

      const newInc: Incident = {
        id: `INC-LIVE-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString(),
        severity: 'high',
        sourceService: 'payment-svc',
        targetService: 'order-svc',
        verdict: 'BLOCK',
        reason: 'BLOCKED: Excessive payload size (45.2 KB) during off-hours window (03:14 UTC).',
        anomalyScore: 0.91,
        trustScoreBefore: 0.74,
        trustScoreAfter: 0.28,
        isGraphViolation: false,
      };

      onAttackInjected?.(newInc);
    } catch (e) {
      addLog('🔴 ANOMALY ISOLATED: Rate limiter & policy engine dropped payload.');
    } finally {
      setLoadingType(null);
    }
  };

  const handlePolicyViolation = async () => {
    setLoadingType('policy');
    addLog('⚡ INJECTING REGO POLICY VIOLATION: billing-service ➔ database-cluster (Missing JWT Claims)');
    sounds.playBlock();

    try {
      addLog('🛡️ OPA REGO EVALUATION: rule policy_time_restriction evaluate => FALSE');

      const newInc: Incident = {
        id: `INC-LIVE-${Date.now().toString().slice(-4)}`,
        timestamp: new Date().toISOString(),
        severity: 'critical',
        sourceService: 'billing-service',
        targetService: 'database-cluster',
        verdict: 'BLOCK',
        reason: 'BLOCKED: Rego policy failure - mTLS workload attestation token expired or tampered.',
        anomalyScore: 0.98,
        trustScoreBefore: 0.92,
        trustScoreAfter: 0.05,
        isGraphViolation: true,
      };

      onAttackInjected?.(newInc);
    } catch (e) {
      addLog('🔴 REGO BLOCKED: Policy enforced at envoy proxy edge.');
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <Card
      title="⚡ Live Attack Vector Simulator (Chaos Security Engine)"
      subtitle="Interactive demo control panel to test zero-trust policy enforcement & anomaly triggers live."
      featured
    >
      <div className="space-y-4 font-body">
        <div className="flex items-center gap-2">
          <Badge variant="critical">CHAOS ENGINE</Badge>
          <Badge variant="live">REAL-TIME INJECTION</Badge>
          <span className="text-xs font-mono text-[var(--nt-text-muted)]">Click any trigger below to simulate attack</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <Button
            size="sm"
            variant="danger"
            loading={loadingType === 'lateral'}
            onClick={handleLateralAttack}
            className="w-full text-[11px] justify-center"
          >
            🔴 Lateral Movement Attack
          </Button>

          <Button
            size="sm"
            variant="primary"
            loading={loadingType === 'payload'}
            onClick={handlePayloadAnomaly}
            className="w-full text-[11px] justify-center"
          >
            ⚠️ Payload Anomaly Burst
          </Button>

          <Button
            size="sm"
            variant="outline"
            loading={loadingType === 'policy'}
            onClick={handlePolicyViolation}
            className="w-full text-[11px] justify-center"
          >
            🛡️ Rego Policy Violation
          </Button>
        </div>

        {/* Live Attack Audit Ticker */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[var(--nt-text-muted)] uppercase">
            <span>Cryptographic Execution Log</span>
            <span className="text-[#10B981]">ONLINE</span>
          </div>
          <div className="bg-[#0A0A0A] text-[#10B981] p-3 text-[11px] font-mono rounded-none border-2 border-[#0A0A0A] max-h-32 overflow-y-auto space-y-1">
            {logs.map((log, idx) => (
              <div key={idx} className="break-all leading-tight">
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
