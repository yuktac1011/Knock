'use client';

import { useState, useEffect } from 'react';
import { Service, ServiceIdentity } from '@/lib/types';
import { getServices, registerService, quarantineService, releaseService } from '@/lib/api';
import { Button, Badge } from '@/components/ui';
import { sounds } from '@/lib/audio';
import { clsx } from 'clsx';

interface ServiceRegistryPanelProps {
  onServiceSelect?: (service: Service) => void;
  onServicesUpdated?: (services: Service[]) => void;
}

export function ServiceRegistryPanel({ onServiceSelect, onServicesUpdated }: ServiceRegistryPanelProps) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Modal Form State
  const [newSvcName, setNewSvcName] = useState('');
  const [newSvcNamespace, setNewSvcNamespace] = useState('production');
  const [newSvcCluster, setNewSvcCluster] = useState('us-east-1a');
  const [newSvcPubKey, setNewSvcPubKey] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registerStatusMsg, setRegisterStatusMsg] = useState<string | null>(null);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const data = await getServices();
      setServices(data);
      if (onServicesUpdated) onServicesUpdated(data);
    } catch (e) {
      console.error('Failed to fetch services:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSvcName.trim()) return;

    setIsSubmitting(true);
    setRegisterStatusMsg(null);
    try {
      const result = await registerService({
        name: newSvcName.trim().toLowerCase(),
        cluster: newSvcCluster,
        namespace: newSvcNamespace,
        public_key: newSvcPubKey.trim() || undefined,
      });

      sounds.playAllow();
      setRegisterStatusMsg(`✓ Service '${result.serviceName || newSvcName}' registered successfully!`);
      setNewSvcName('');
      setNewSvcPubKey('');
      await fetchServices();
      setTimeout(() => setIsModalOpen(false), 800);
    } catch (err) {
      setRegisterStatusMsg(`Error: ${String(err)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleQuarantine = async (svc: Service) => {
    setActionLoadingId(svc.id);
    try {
      if (svc.isQuarantined) {
        await releaseService(svc.id);
        sounds.playAllow();
      } else {
        await quarantineService(svc.id);
        sounds.playQuarantine();
      }
      await fetchServices();
    } catch (err) {
      console.error('Quarantine toggle error:', err);
    } finally {
      setActionLoadingId(null);
    }
  };

  const generateRandomKeyPair = () => {
    const randomHex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setNewSvcPubKey(`ed25519:${randomHex}`);
  };

  return (
    <div className="border-4 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)] p-6 space-y-6 font-mono">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-[#0A0A0A] dark:border-[#262626] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] animate-live-blink" />
            <h2 className="text-lg font-black uppercase font-display text-[var(--nt-text)]">
              Dynamic Service Registry & Management
            </h2>
          </div>
          <p className="text-xs text-[var(--nt-text-muted)] font-body uppercase tracking-wider mt-0.5">
            Registered Microservice Identities &amp; SPIFFE SVID Claims ({services.length} Active Services)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm" variant="secondary" onClick={fetchServices} loading={loading}>
            ↻ Refresh Registry
          </Button>
          <Button size="sm" variant="primary" onClick={() => setIsModalOpen(true)}>
            + Register New Service
          </Button>
        </div>
      </div>

      {/* Services Table */}
      <div className="overflow-x-auto border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0A0A0A] text-[#FAFAFA] uppercase text-[10px] tracking-widest font-mono">
            <tr>
              <th className="p-3">Microservice</th>
              <th className="p-3">SPIFFE SVID ID</th>
              <th className="p-3">Cluster / NS</th>
              <th className="p-3">Trust Score</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5] dark:divide-[#262626]">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500 font-mono">
                  Loading service registry from live backend...
                </td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-500 font-mono">
                  No services registered. Click "+ Register New Service" to create one.
                </td>
              </tr>
            ) : (
              services.map((svc) => (
                <tr
                  key={svc.id}
                  className="hover:bg-[var(--nt-surface)] transition-colors cursor-pointer"
                  onClick={() => onServiceSelect?.(svc)}
                >
                  <td className="p-3 font-bold font-body text-[var(--nt-text)]">
                    <span className="block text-sm">{svc.name}</span>
                    <span className="text-[10px] font-mono text-gray-400">ID: {svc.id.slice(0, 18)}...</span>
                  </td>
                  <td className="p-3 font-mono text-[11px] text-[#3B82F6] truncate max-w-[220px]">
                    spiffe://nulltrust/ns/{svc.namespace ?? 'production'}/sa/{svc.name}
                  </td>
                  <td className="p-3 font-mono text-gray-400">
                    {svc.cluster ?? 'us-east-1a'} / {svc.namespace ?? 'production'}
                  </td>
                  <td className="p-3 font-mono font-black">
                    <span
                      className={clsx(
                        svc.trustScore >= 0.8
                          ? 'text-[#16A34A]'
                          : svc.trustScore >= 0.4
                          ? 'text-[#CA8A04]'
                          : 'text-[#EF4444]'
                      )}
                    >
                      {(svc.trustScore * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td className="p-3">
                    <Badge variant={svc.isQuarantined ? 'quarantined' : 'trusted'}>
                      {svc.isQuarantined ? 'QUARANTINED' : 'ACTIVE'}
                    </Badge>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <Button
                      size="sm"
                      variant={svc.isQuarantined ? 'secondary' : 'danger'}
                      loading={actionLoadingId === svc.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleQuarantine(svc);
                      }}
                    >
                      {svc.isQuarantined ? 'Release' : 'Quarantine'}
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Registration Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono select-none">
          <div className="w-full max-w-lg border-4 border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] p-6 shadow-[12px_12px_0px_#EF4444] space-y-5">
            <div className="flex items-center justify-between border-b-2 border-[#262626] pb-3">
              <div>
                <span className="text-xs text-[#EF4444] font-bold uppercase tracking-widest block">
                  SPIFFE IDENTITY REGISTRATION
                </span>
                <h3 className="text-xl font-black uppercase text-[#FAFAFA] font-display">
                  Register Microservice Identity
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 border-2 border-[#FAFAFA] bg-[#0A0A0A] font-black text-lg hover:bg-[#EF4444] hover:border-[#EF4444] transition-colors flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                  Microservice Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. shipping-service, analytics-svc"
                  value={newSvcName}
                  onChange={(e) => setNewSvcName(e.target.value)}
                  className="w-full bg-[#141414] border-2 border-[#262626] p-2.5 text-xs text-[#FAFAFA] focus:border-[#EF4444] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                    Namespace
                  </label>
                  <input
                    type="text"
                    value={newSvcNamespace}
                    onChange={(e) => setNewSvcNamespace(e.target.value)}
                    className="w-full bg-[#141414] border-2 border-[#262626] p-2 text-xs text-[#FAFAFA]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-300 uppercase mb-1">
                    Cluster
                  </label>
                  <input
                    type="text"
                    value={newSvcCluster}
                    onChange={(e) => setNewSvcCluster(e.target.value)}
                    className="w-full bg-[#141414] border-2 border-[#262626] p-2 text-xs text-[#FAFAFA]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-300 uppercase">
                    Ed25519 Public Key (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomKeyPair}
                    className="text-[10px] text-[#3B82F6] font-bold uppercase hover:underline"
                  >
                    ⚡ Auto-Generate Keypair
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="ed25519:8f94c12a73b190e4f5a6..."
                  value={newSvcPubKey}
                  onChange={(e) => setNewSvcPubKey(e.target.value)}
                  className="w-full bg-[#141414] border-2 border-[#262626] p-2.5 text-xs text-[#FAFAFA] font-mono"
                />
              </div>

              {registerStatusMsg && (
                <div
                  className={clsx(
                    'p-3 border-2 text-xs font-bold uppercase font-mono',
                    registerStatusMsg.startsWith('✓')
                      ? 'border-[#16A34A] bg-[#16A34A]/10 text-[#16A34A]'
                      : 'border-[#EF4444] bg-[#EF4444]/10 text-[#EF4444]'
                  )}
                >
                  {registerStatusMsg}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t-2 border-[#262626]">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={isSubmitting}>
                  Register Identity ➔
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
