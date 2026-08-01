'use client';

import { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Badge, Button, CodeBlock } from '@/components/ui';
import { getPolicies, simulatePolicy } from '@/lib/api';
import { DEMO_POLICIES } from '@/lib/mock-data';
import type { PolicyFile, PolicySimulationResult } from '@/lib/types';

export default function PoliciesPage() {
  const [policies,   setPolicies]   = useState<PolicyFile[]>([]);
  const [selected,   setSelected]   = useState<PolicyFile | null>(null);
  const [simResult,  setSimResult]  = useState<PolicySimulationResult | null>(null);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    getPolicies().catch(() => DEMO_POLICIES).then(data => {
      setPolicies(data);
      setSelected(data[0] ?? null);
    });
  }, []);

  const handleSimulate = async () => {
    if (!selected) return;
    setSimulating(true);
    setSimResult(null);
    const result = await simulatePolicy(selected.id).catch(() => null);
    setSimResult(result);
    setSimulating(false);
  };

  const SIG_BADGE: Record<string, React.ReactNode> = {
    valid:    <Badge variant="valid">✓ Valid Ed25519</Badge>,
    unsigned: <Badge variant="unsigned">⚪ Unsigned</Badge>,
    tampered: <Badge variant="tampered">✗ Tampered</Badge>,
    expired:  <Badge variant="expired">⚠ Expired</Badge>,
  };

  return (
    <DashboardShell title="Policy Authoring">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Policy list */}
        <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#2D3148]">
            <h2 className="text-xs font-semibold text-gray-300">Policies</h2>
          </div>
          <ul className="divide-y divide-[#252836]">
            {policies.map(p => (
              <li key={p.id}>
                <button
                  onClick={() => { setSelected(p); setSimResult(null); }}
                  className={`w-full text-left px-4 py-3 hover:bg-[#252836] transition-colors ${
                    selected?.id === p.id ? 'bg-[#252836] border-l-2 border-l-[#C41E3A]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-gray-200">{p.name}</span>
                    {SIG_BADGE[p.signatureStatus]}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-500">v{p.version}</span>
                    <span className={`text-[10px] font-semibold ${p.isActive ? 'text-emerald-400' : 'text-gray-600'}`}>
                      {p.isActive ? '● Active' : '○ Inactive'}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Policy editor + details */}
        <div className="lg:col-span-2 space-y-5">
          {selected ? (
            <>
              {/* Header */}
              <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-gray-100">{selected.name}</h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Version {selected.version} · Signed by: {selected.signedBy ?? 'N/A'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {SIG_BADGE[selected.signatureStatus]}
                    {selected.isActive
                      ? <Badge variant="trusted" pulse>Active</Badge>
                      : <Badge variant="neutral">Inactive</Badge>
                    }
                  </div>
                </div>

                {/* Signature explanation */}
                {selected.signatureStatus === 'unsigned' && (
                  <div className="rounded-lg bg-amber-900/30 border border-amber-700/40 p-3 text-xs text-amber-300 mb-4">
                    ⚠ This policy is not signed. It cannot be activated until an app-owner signs it with their Ed25519 private key.
                    Signing authority is independent of infrastructure/deploy access.
                  </div>
                )}
                {selected.signatureStatus === 'tampered' && (
                  <div className="rounded-lg bg-red-900/30 border border-red-700/40 p-3 text-xs text-red-300 mb-4">
                    ✗ This policy has been tampered with — the Ed25519 signature does not match the current content.
                    It has been automatically disabled.
                  </div>
                )}

                {/* Rego editor */}
                <CodeBlock code={selected.rego} language="rego" />
              </div>

              {/* Simulation */}
              <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-xs font-semibold text-gray-200">Policy Simulation (Dry-Run)</h3>
                    <p className="text-[10px] text-gray-500 mt-0.5">Evaluate this policy against historical traffic without enforcing it</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    loading={simulating}
                    onClick={handleSimulate}
                    disabled={selected.signatureStatus === 'tampered'}
                  >
                    ▶ Run Simulation
                  </Button>
                </div>

                {simResult && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="grid grid-cols-3 gap-3 text-center">
                      {[
                        { label: 'Requests',  value: simResult.requestsEvaluated.toLocaleString(), color: 'text-gray-200' },
                        { label: 'Allows',    value: simResult.allows.toLocaleString(),  color: 'text-emerald-400' },
                        { label: 'Blocks',    value: simResult.blocks.toLocaleString(),  color: 'text-red-400' },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="rounded-lg bg-[#252836] p-3">
                          <p className={`text-lg font-black ${color}`}>{value}</p>
                          <p className="text-[10px] text-gray-500">{label}</p>
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-300 mb-2">Sample Blocks</p>
                      <div className="space-y-1.5">
                        {simResult.sampleBlocks.map((b, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs bg-red-950/30 border border-red-800/30 rounded-lg px-3 py-2">
                            <span className="text-red-400 font-medium">{b.source} → {b.target}</span>
                            <span className="text-red-300/70 flex-1 truncate">— {b.reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-amber-400">
                      ⚠ Estimated false positive rate: {(simResult.falsePositiveEstimate * 100).toFixed(1)}%
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-600">Select a policy to view</div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
