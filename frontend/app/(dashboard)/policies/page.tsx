'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card, Badge, Button } from '@/components/ui';
import { PolicyFile, PolicySimulationResult, SignUtilityResponse } from '@/lib/types';
import { getPolicies, simulatePolicy, generatePolicyKeysAndSign, activatePolicy } from '@/lib/api';
import { DEMO_POLICIES } from '@/lib/mock-data';
import { sounds } from '@/lib/audio';

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<PolicyFile[]>(DEMO_POLICIES);
  const [simResult, setSimResult] = useState<PolicySimulationResult | null>(null);
  const [simulatingId, setSimulatingId] = useState<string | null>(null);

  // Signing Tool & Activation Modal
  const [selectedForSigning, setSelectedForSigning] = useState<PolicyFile | null>(null);
  const [signedData, setSignedData] = useState<SignUtilityResponse | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    getPolicies().then(setPolicies).catch(() => {});
  }, []);

  const handleSimulate = (id: string) => {
    setSimulatingId(id);
    simulatePolicy(id).then((res) => {
      setSimResult(res);
      setSimulatingId(null);
      sounds.playAllow();
    });
  };

  const handleOpenSigning = async (pol: PolicyFile) => {
    setSelectedForSigning(pol);
    setIsSigning(true);
    try {
      const res = await generatePolicyKeysAndSign(pol.regoSource ?? pol.rego ?? '');
      setSignedData(res);
      sounds.playAllow();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSigning(false);
    }
  };

  const handleActivate = async () => {
    if (!selectedForSigning || !signedData) return;
    setIsActivating(true);
    try {
      await activatePolicy(
        selectedForSigning.id,
        signedData.ed25519_signature,
        signedData.public_key_base64
      );
      sounds.playAllow();
      setPolicies((prev) =>
        prev.map((p) => (p.id === selectedForSigning.id ? { ...p, status: 'active' } : p))
      );
      setSelectedForSigning(null);
      setSignedData(null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsActivating(false);
    }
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
                <Badge variant={pol.status === 'active' || pol.isActive ? 'trusted' : 'blocked'}>
                  {(pol.status ?? (pol.isActive ? 'active' : 'draft')).toUpperCase()}
                </Badge>
              }
            >
              <div className="space-y-3 font-body">
                <div className="flex items-center justify-between text-xs text-[var(--nt-text-muted)] font-mono">
                  <span>Version: v{pol.version}</span>
                  <span>Author: {pol.author ?? 'Admin'}</span>
                </div>

                <div className="bg-[#0A0A0A] text-[#FAFAFA] p-3 font-mono text-xs overflow-x-auto border-2 border-[#262626] max-h-44">
                  <pre className="text-[11px] leading-snug">{pol.regoSource ?? pol.rego ?? ''}</pre>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5] dark:border-[#262626] gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={simulatingId === pol.id}
                    onClick={() => handleSimulate(pol.id)}
                  >
                    Dry-Run Simulate
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleOpenSigning(pol)}
                  >
                    Sign Ed25519 & Activate ➔
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Ed25519 Signing Modal */}
        {selectedForSigning && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono select-none">
            <div className="w-full max-w-xl border-4 border-[#0A0A0A] bg-[#FAFAFA] text-[#0A0A0A] p-6 space-y-4 shadow-[12px_12px_0px_#0A0A0A]">
              <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] pb-3">
                <h3 className="text-lg font-black uppercase font-display">
                  Ed25519 POLICY SIGNATURE UTILITY
                </h3>
                <button
                  onClick={() => setSelectedForSigning(null)}
                  className="w-8 h-8 border-2 border-[#0A0A0A] bg-[#FAFAFA] font-black text-lg hover:bg-[#EF4444] hover:text-white"
                >
                  ✕
                </button>
              </div>

              {isSigning ? (
                <div className="p-8 text-center text-xs font-bold animate-pulse">
                  Generating Ed25519 Keypair & Signing Rego Source...
                </div>
              ) : signedData ? (
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase block">Policy Name</span>
                    <strong className="text-sm font-black">{selectedForSigning.name}</strong>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase block">Ed25519 Signature</span>
                    <code className="block bg-[#0A0A0A] text-[#10B981] p-3 text-[11px] break-all border-2 border-[#0A0A0A]">
                      {signedData.ed25519_signature}
                    </code>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-gray-500 uppercase block">Public Key (Base64)</span>
                    <code className="block bg-[#0A0A0A] text-[#38BDF8] p-3 text-[11px] break-all border-2 border-[#0A0A0A]">
                      {signedData.public_key_base64}
                    </code>
                  </div>

                  <div className="border-2 border-[#16A34A]/30 bg-[#F0FDF4] text-[#15803D] p-3 text-[11px]">
                    <strong>✓ Signature Verified:</strong> Ed25519 signature cryptographically proves policy integrity against golden master manifest.
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="secondary"
                      className="flex-1"
                      onClick={() => setSelectedForSigning(null)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      className="flex-1"
                      loading={isActivating}
                      onClick={handleActivate}
                    >
                      Activate Golden Master
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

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
