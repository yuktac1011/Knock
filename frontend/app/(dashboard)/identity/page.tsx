'use client';

import { useState, useEffect } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card, Badge, Button } from '@/components/ui';
import { SvidClaimsModal } from '@/components/identity/SvidClaimsModal';
import { ServiceIdentity } from '@/lib/types';
import { getIdentities, registerService, quarantineService, releaseService } from '@/lib/api';
import { generateIdentities } from '@/lib/mock-data';
import { sounds } from '@/lib/audio';

export default function IdentityPage() {
  const [identities, setIdentities] = useState<ServiceIdentity[]>([]);
  const [selectedIdent, setSelectedIdent] = useState<ServiceIdentity | null>(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [newSvcName, setNewSvcName] = useState('');
  const [newNamespace, setNewNamespace] = useState('production');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setIdentities(generateIdentities());
    getIdentities().then(setIdentities).catch(() => {});
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSvcName.trim()) return;
    setIsSubmitting(true);

    try {
      const created = await registerService({
        name: newSvcName.trim(),
        namespace: newNamespace,
      });
      sounds.playAllow();
      setIdentities((prev) => [created, ...prev]);
      setNewSvcName('');
      setIsRegisterOpen(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleQuarantine = async (ident: ServiceIdentity) => {
    if (ident.isRevoked) {
      await releaseService(ident.serviceId);
      sounds.playAllow();
      setIdentities((prev) =>
        prev.map((i) => (i.id === ident.id ? { ...i, isRevoked: false } : i))
      );
    } else {
      await quarantineService(ident.serviceId);
      sounds.playBlock();
      setIdentities((prev) =>
        prev.map((i) => (i.id === ident.id ? { ...i, isRevoked: true } : i))
      );
    }
  };

  return (
    <DashboardShell title="Identity & Cryptographic Registry">
      <div className="space-y-6">
        {/* Header Action Bar */}
        <div className="border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold uppercase font-display text-[var(--nt-text)]">
              Short-Lived Cryptographic Identity Registry (SPIFFE / mTLS)
            </h2>
            <p className="text-xs text-[var(--nt-text-muted)] font-body mt-1 max-w-3xl leading-relaxed">
              De-privileged public key registry. Services generate local keypairs on startup — private keys never touch the network.
              Short-lived SVID tokens (60s TTL) with intent-bound claims are dynamically re-authenticated per request.
            </p>
          </div>
          <Button
            variant="primary"
            className="shrink-0"
            onClick={() => setIsRegisterOpen(true)}
          >
            + REGISTER MICROSERVICE
          </Button>
        </div>

        {/* Register Modal Form */}
        {isRegisterOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 font-mono">
            <div className="w-full max-w-md border-4 border-[#0A0A0A] bg-[var(--nt-surface)] p-6 space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] pb-3">
                <h3 className="text-lg font-black uppercase font-display text-[var(--nt-text)]">
                  REGISTER SERVICE IDENTITY
                </h3>
                <button
                  onClick={() => setIsRegisterOpen(false)}
                  className="text-lg font-black hover:text-[#EF4444]"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRegister} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                    Service Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. analytics-service"
                    value={newSvcName}
                    onChange={(e) => setNewSvcName(e.target.value)}
                    className="w-full border-2 border-[#0A0A0A] bg-[var(--nt-bg)] p-2.5 font-bold text-[var(--nt-text)]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                    Kubernetes Namespace
                  </label>
                  <input
                    type="text"
                    value={newNamespace}
                    onChange={(e) => setNewNamespace(e.target.value)}
                    className="w-full border-2 border-[#0A0A0A] bg-[var(--nt-bg)] p-2.5 font-bold text-[var(--nt-text)]"
                  />
                </div>

                <div className="border-2 border-[#3B82F6]/30 bg-[#EFF6FF] text-[#1E3A8A] p-3 text-[11px] font-body">
                  <strong>REQ-3.1.5 Public-Key-Only Storage:</strong> Private keys remain strictly on the host service. Only public key hash will be registered.
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setIsRegisterOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-1"
                    loading={isSubmitting}
                  >
                    Submit Registration
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Identities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {identities.map((ident) => (
            <Card
              key={ident.id}
              title={ident.serviceName}
              action={
                <Badge variant={ident.isRevoked ? 'blocked' : 'trusted'}>
                  {ident.isRevoked ? 'QUARANTINED' : 'ACTIVE'}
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

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setSelectedIdent(ident)}
                  >
                    Inspect Claims ➔
                  </Button>
                  <Button
                    size="sm"
                    variant={ident.isRevoked ? 'primary' : 'danger'}
                    className="shrink-0"
                    onClick={() => handleToggleQuarantine(ident)}
                  >
                    {ident.isRevoked ? 'Release' : 'Quarantine'}
                  </Button>
                </div>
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
            expiresAt={selectedIdent.expiresAt}
            onClose={() => setSelectedIdent(null)}
          />
        )}
      </div>
    </DashboardShell>
  );
}
