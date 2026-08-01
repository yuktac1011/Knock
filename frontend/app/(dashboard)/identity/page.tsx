'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card, Badge, Button } from '@/components/ui';
import { SvidClaimsModal } from '@/components/identity/SvidClaimsModal';
import { ServiceIdentity } from '@/lib/types';
import { getIdentities } from '@/lib/api';
import { generateIdentities } from '@/lib/mock-data';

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

        {/* Rich SVID Claims Modal */}
        {selectedIdent && (
          <SvidClaimsModal
            serviceName={selectedIdent.serviceName}
            spiffeId={selectedIdent.spiffeId}
            trustScore={82}
            isOpen={!!selectedIdent}
            onClose={() => setSelectedIdent(null)}
          />
        )}
      </div>
    </DashboardShell>
  );
}
