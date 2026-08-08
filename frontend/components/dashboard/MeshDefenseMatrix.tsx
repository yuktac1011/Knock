'use client';

import { useState } from 'react';
import { Card, Button, Badge } from '@/components/ui';
import { quarantineService, releaseService } from '@/lib/api';
import { sounds } from '@/lib/audio';

interface ServiceItem {
  id: string;
  name: string;
  trustScore: number; // 0..1
  trustState: 'trusted' | 'flagged' | 'quarantined';
  role: string;
}

const INITIAL_SERVICES: ServiceItem[] = [
  { id: 'auth-svc', name: 'auth-svc', trustScore: 0.95, trustState: 'trusted', role: 'Authentication & Token Gateway' },
  { id: 'inventory-svc', name: 'inventory-svc', trustScore: 0.65, trustState: 'flagged', role: 'Inventory Database Connector' },
  { id: 'payment-svc', name: 'payment-svc', trustScore: 0.88, trustState: 'trusted', role: 'Stripe Payment Processor' },
  { id: 'order-svc', name: 'order-svc', trustScore: 0.92, trustState: 'trusted', role: 'Order Fulfillment Engine' },
  { id: 'billing-service', name: 'billing-service', trustScore: 0.22, trustState: 'quarantined', role: 'Legacy Invoicing Service' },
];

interface MeshDefenseMatrixProps {
  onServiceStateChange?: (serviceId: string, state: 'quarantined' | 'trusted') => void;
}

export function MeshDefenseMatrix({ onServiceStateChange }: MeshDefenseMatrixProps) {
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleToggleQuarantine = async (svc: ServiceItem) => {
    setLoadingId(svc.id);
    const isCurrentlyQuarantined = svc.trustState === 'quarantined';

    try {
      if (isCurrentlyQuarantined) {
        sounds.playAllow();
        await releaseService(svc.id).catch(() => {});
        setServices((prev) =>
          prev.map((s) => (s.id === svc.id ? { ...s, trustState: 'trusted', trustScore: 0.95 } : s))
        );
        onServiceStateChange?.(svc.id, 'trusted');
      } else {
        sounds.playBlock();
        await quarantineService(svc.id).catch(() => {});
        setServices((prev) =>
          prev.map((s) => (s.id === svc.id ? { ...s, trustState: 'quarantined', trustScore: 0.0 } : s))
        );
        onServiceStateChange?.(svc.id, 'quarantined');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <Card
      title="🛡️ Real-Time Mesh Defense & Quarantine Matrix"
      subtitle="Live workload identity attestation & continuous trust control matrix."
    >
      <div className="space-y-4 font-body">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="live">LIVE MATRIX</Badge>
            <span className="text-xs font-mono text-[var(--nt-text-muted)]">5 Workload Identities Monitored</span>
          </div>
          <span className="text-[10px] font-mono text-[var(--nt-text-muted)] font-bold">CLICK ACTION TO ISOLATE</span>
        </div>

        <div className="space-y-3">
          {services.map((svc) => {
            const isQuarantined = svc.trustState === 'quarantined';
            const scorePct = Math.round(svc.trustScore * 100);

            return (
              <div
                key={svc.id}
                className="p-3 border-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] flex items-center justify-between gap-4 flex-wrap sm:flex-nowrap"
              >
                <div className="space-y-1 min-w-[180px]">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm font-mono text-[var(--nt-text)]">{svc.name}</span>
                    <Badge variant={svc.trustState}>{svc.trustState.toUpperCase()}</Badge>
                  </div>
                  <p className="text-[11px] text-[var(--nt-text-muted)]">{svc.role}</p>
                </div>

                {/* Trust Score Progress Bar */}
                <div className="flex-1 min-w-[140px] space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[var(--nt-text-muted)]">TRUST SCORE</span>
                    <span className={`font-bold ${isQuarantined ? 'text-[#EF4444]' : 'text-[#16A34A]'}`}>
                      {scorePct}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#E5E5E5] dark:bg-[#262626] overflow-hidden border border-[#0A0A0A]">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isQuarantined ? 'bg-[#EF4444]' : scorePct < 70 ? 'bg-[#CA8A04]' : 'bg-[#16A34A]'
                      }`}
                      style={{ width: `${scorePct}%` }}
                    />
                  </div>
                </div>

                {/* Direct Action Button */}
                <div>
                  <Button
                    size="sm"
                    variant={isQuarantined ? 'landing-primary' : 'danger'}
                    loading={loadingId === svc.id}
                    onClick={() => handleToggleQuarantine(svc)}
                    className="text-[10px] whitespace-nowrap"
                  >
                    {isQuarantined ? '🟢 RESTORE IDENTITY' : '⚡ QUARANTINE'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
