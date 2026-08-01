'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card, Badge, Button } from '@/components/ui';
import { PolicyFile, PolicySimulationResult } from '@/lib/types';
import { getPolicies, simulatePolicy } from '@/lib/api';
import { DEMO_POLICIES } from '@/lib/mock-data';

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<PolicyFile[]>(DEMO_POLICIES);
  const [simResult, setSimResult] = useState<PolicySimulationResult | null>(null);
  const [simulatingId, setSimulatingId] = useState<string | null>(null);

  useEffect(() => {
    getPolicies().then(setPolicies).catch(() => {});
  }, []);

  const handleSimulate = (id: string) => {
    setSimulatingId(id);
    simulatePolicy(id).then((res) => {
      setSimResult(res);
      setSimulatingId(null);
    });
  };

  return (
    <DashboardShell title="Policy Engine & OPA Authoring">
      <div className="space-y-6">
        {/* Intro */}
        <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-6">
          <h2 className="text-xl font-extrabold uppercase font-display text-[var(--nt-text)]">
            Contextual Policy Engine (OPA / Rego + Ed25519)
          </h2>
          <p className="text-xs text-[var(--nt-text-muted)] font-body mt-1 max-w-3xl leading-relaxed">
            Every policy is cryptographically signed with Ed25519 keypairs before cluster activation.
            Evaluates time-of-day, geo-origin, payload shape, and graph reachability per request with Human-Readable reasons.
          </p>
        </div>

        {/* Policies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {policies.map((pol) => (
            <Card
              key={pol.id}
              title={pol.name}
              action={
                <Badge variant={pol.signatureStatus}>
                  {pol.signatureStatus.toUpperCase()}
                </Badge>
              }
            >
              <div className="space-y-3 font-body">
                <div className="flex items-center justify-between text-xs text-[var(--nt-text-muted)] font-mono">
                  <span>Version: {pol.version}</span>
                  <span>Signed: {pol.signedBy ?? 'Unsigned'}</span>
                </div>

                <div className="bg-[#0A0A0A] text-[#FAFAFA] p-3 font-mono text-xs overflow-x-auto border-2 border-[#262626] max-h-44">
                  <pre className="text-[11px] leading-snug">{pol.rego}</pre>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5] dark:border-[#262626]">
                  <span className="text-xs font-extrabold uppercase text-[var(--nt-text)]">
                    Status: {pol.isActive ? 'Active Golden Master' : 'Draft / Inactive'}
                  </span>
                  <Button
                    size="sm"
                    variant="primary"
                    loading={simulatingId === pol.id}
                    onClick={() => handleSimulate(pol.id)}
                  >
                    Dry-Run Simulate ➔
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Simulation Output Card */}
        {simResult && (
          <div className="border-4 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-6 space-y-4 font-body">
            <h3 className="text-lg font-extrabold uppercase font-display text-[var(--nt-text)]">
              Dry-Run Policy Simulation Results: {simResult.policyId}
            </h3>

            <div className="grid grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <span className="text-[var(--nt-text-muted)] block text-[10px]">EVALUATED REQUESTS</span>
                <strong className="text-base font-bold">{simResult.requestsEvaluated.toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-[var(--nt-text-muted)] block text-[10px]">ALLOWS</span>
                <strong className="text-base font-bold text-[#16A34A]">{simResult.allows.toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-[var(--nt-text-muted)] block text-[10px]">BLOCKS</span>
                <strong className="text-base font-bold text-[#EF4444]">{simResult.blocks.toLocaleString()}</strong>
              </div>
              <div>
                <span className="text-[var(--nt-text-muted)] block text-[10px]">EST. FALSE POSITIVES</span>
                <strong className="text-base font-bold text-[#CA8A04]">{(simResult.falsePositiveEstimate * 100).toFixed(1)}%</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
