'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card, Badge, Button } from '@/components/ui';
import { ServiceIdentity } from '@/lib/types';
import { getIdentities } from '@/lib/api';
import { generateIdentities } from '@/lib/mock-data';
import { format } from 'date-fns';

export default function IdentityPage() {
  const [identities, setIdentities] = useState<ServiceIdentity[]>(generateIdentities());
  const [selectedIdent, setSelectedIdent] = useState<ServiceIdentity | null>(null);

  useEffect(() => {
    getIdentities().then(setIdentities).catch(() => {});
  }, []);

  return (
    <DashboardShell title="Identity & Cryptographic Registry">
      <div className="space-y-6">
        {/* Intro Card */}
        <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-6">
          <h2 className="text-xl font-extrabold uppercase font-display text-[var(--nt-text)]">
            Short-Lived Cryptographic Identity Registry (SPIFFE / mTLS)
          </h2>
          <p className="text-xs text-[var(--nt-text-muted)] font-body mt-1 max-w-3xl leading-relaxed">
            De-privileged public key registry. Services generate local keypairs on startup — private keys never touch the network.
            Short-lived SVID tokens (60s TTL) with intent-bound claims are dynamically re-authenticated per request.
          </p>
        </div>

        {/* Identities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {identities.map((ident) => (
            <Card
              key={ident.id}
              title={ident.serviceName}
              action={
                <Badge variant={ident.isRevoked ? 'blocked' : 'trusted'}>
                  {ident.isRevoked ? 'REVOKED' : 'ACTIVE'}
                </Badge>
              }
            >
              <div className="space-y-3 font-body text-xs">
                <div>
                  <span className="text-[10px] font-mono text-[var(--nt-text-muted)] uppercase block">SPIFFE ID</span>
                  <span className="font-mono text-[var(--nt-text)] font-bold text-[11px] truncate block">{ident.spiffeId}</span>
                </div>

                <div className="bg-[var(--nt-bg)] p-2.5 border border-[#0A0A0A] dark:border-[#262626]">
                  <span className="text-[10px] font-mono text-[var(--nt-text-muted)] uppercase block mb-1">Public Key Hash (Ed25519)</span>
                  <code className="text-[11px] font-mono text-[#EF4444] break-all">{ident.publicKeyHash}</code>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-2 border-t border-[#E5E5E5] dark:border-[#262626]">
                  <div>
                    <span className="text-[var(--nt-text-muted)] block text-[9px]">ROTATIONS</span>
                    <strong className="font-bold">{ident.rotationCount}</strong>
                  </div>
                  <div>
                    <span className="text-[var(--nt-text-muted)] block text-[9px]">EXPIRES IN</span>
                    <strong className="font-bold text-[#16A34A]">48s</strong>
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full mt-2"
                  onClick={() => setSelectedIdent(ident)}
                >
                  Inspect SVID Claims ➔
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Selected Identity Modal */}
        {selectedIdent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg border-4 border-[#0A0A0A] bg-[var(--nt-surface)] p-6 space-y-4 font-body">
              <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] pb-3">
                <h3 className="text-lg font-extrabold uppercase font-display text-[var(--nt-text)]">
                  SVID Token Claims: {selectedIdent.serviceName}
                </h3>
                <button
                  onClick={() => setSelectedIdent(null)}
                  className="text-lg font-black text-[#EF4444] hover:text-black"
                >
                  ✕
                </button>
              </div>

              <div className="bg-[#0A0A0A] text-[#FAFAFA] p-4 font-mono text-xs space-y-2 border-2 border-[#262626]">
                <p><span className="text-[#EF4444]">sub:</span> {selectedIdent.currentToken?.sub ?? 'spiffe://nulltrust/ns/default/sa/' + selectedIdent.serviceName}</p>
                <p><span className="text-[#EF4444]">purpose:</span> {selectedIdent.currentToken?.purpose ?? 'authenticate'}</p>
                <p><span className="text-[#EF4444]">valid_time_window:</span> {selectedIdent.currentToken?.valid_time_window ?? '2026-08-01T10:00:00Z/2026-08-01T10:01:00Z'}</p>
                <p><span className="text-[#EF4444]">origin_service:</span> {selectedIdent.currentToken?.origin_service ?? selectedIdent.serviceName}</p>
                <p><span className="text-[#EF4444]">jti:</span> {selectedIdent.currentToken?.jti ?? '9a8f4c12'}</p>
                <p><span className="text-[#EF4444]">key_id:</span> {selectedIdent.currentToken?.key_id ?? 'ed25519:pubkey-' + selectedIdent.serviceId}</p>
              </div>

              <Button variant="primary" className="w-full" onClick={() => setSelectedIdent(null)}>
                Close Inspector
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
