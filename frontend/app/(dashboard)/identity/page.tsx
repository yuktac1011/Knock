'use client';

import { useEffect, useState } from 'react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Badge } from '@/components/ui';
import { IdentityInspectorModal } from '@/components/dashboard/IdentityInspectorModal';
import { getIdentities, getAuditLog } from '@/lib/api';
import { generateIdentities, generateAuditLog } from '@/lib/mock-data';
import type { ServiceIdentity, AuditLogEntry, Service } from '@/lib/types';
import { format, formatDistanceToNow } from 'date-fns';
import { DEMO_SERVICES } from '@/lib/mock-data';

export default function IdentityPage() {
  const [identities, setIdentities] = useState<ServiceIdentity[]>([]);
  const [auditLog,   setAuditLog]   = useState<AuditLogEntry[]>([]);
  const [inspectedSvc, setInspectedSvc] = useState<Service | null>(null);

  useEffect(() => {
    getIdentities().catch(() => generateIdentities()).then(setIdentities);
    getAuditLog(30).catch(() => generateAuditLog(30)).then(setAuditLog);
  }, []);

  const handleRowClick = (identity: ServiceIdentity) => {
    const svc = DEMO_SERVICES.find(s => s.id === identity.serviceId);
    if (svc) setInspectedSvc(svc);
  };

  const EVENT_COLORS: Record<AuditLogEntry['eventType'], string> = {
    ISSUANCE:       'text-emerald-400',
    ROTATION:       'text-blue-400',
    REVOCATION:     'text-amber-400',
    BREACH_ATTEMPT: 'text-red-400',
    QUARANTINE:     'text-purple-400',
  };

  return (
    <DashboardShell title="Identity & Token Inspector">
      <div className="space-y-8">
        {/* Active Identities table */}
        <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2D3148] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-200">Active Service Identities</h2>
            <span className="text-xs text-gray-500">{identities.length} services registered</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#252836] text-[10px] text-gray-500 uppercase tracking-wider">
                  <th className="px-5 py-3 text-left">Service</th>
                  <th className="px-5 py-3 text-left">SPIFFE ID</th>
                  <th className="px-5 py-3 text-center">Trust</th>
                  <th className="px-5 py-3 text-center">Token Expires</th>
                  <th className="px-5 py-3 text-center">Rotations</th>
                  <th className="px-5 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252836]">
                {identities.map(ident => {
                  const expiry   = new Date(ident.expiresAt);
                  const isExpired = expiry < new Date();
                  const svc = DEMO_SERVICES.find(s => s.id === ident.serviceId);
                  return (
                    <tr
                      key={ident.id}
                      className="hover:bg-[#252836] cursor-pointer transition-colors"
                      onClick={() => handleRowClick(ident)}
                    >
                      <td className="px-5 py-3 text-gray-200 font-medium">{ident.serviceName}</td>
                      <td className="px-5 py-3 text-gray-500 font-mono text-[10px] truncate max-w-[220px]">
                        {ident.spiffeId}
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className={`text-xs font-bold ${
                          (svc?.trustScore ?? 0) >= 0.7 ? 'text-emerald-400' :
                          (svc?.trustScore ?? 0) >= 0.4 ? 'text-amber-400' : 'text-red-400'
                        }`}>
                          {((svc?.trustScore ?? 0) * 100).toFixed(0)}%
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className={`text-xs ${isExpired ? 'text-red-400' : 'text-gray-400'}`}>
                          {isExpired ? '⚠ Expired' : formatDistanceToNow(expiry, { addSuffix: true })}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center text-gray-400 text-xs">{ident.rotationCount}</td>
                      <td className="px-5 py-3 text-center">
                        <Badge variant={ident.isRevoked ? 'blocked' : 'trusted'}>
                          {ident.isRevoked ? 'Revoked' : 'Active'}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* De-privileged model explanation */}
        <div className="rounded-xl bg-blue-950/40 border border-blue-800/40 p-5 text-sm text-blue-300">
          <p className="font-semibold text-blue-200 mb-1">De-Privileged Issuance Model</p>
          <p className="text-xs leading-relaxed">
            Each service generates its own keypair locally at startup. The Identity Registry stores <strong>only the public key hash</strong>
            — never the private key. Even if the registry is compromised, an attacker cannot forge valid identities for any service.
            This is inspired by the Mazu Key Curator model (EuroSec 2025).
          </p>
        </div>

        {/* Audit Log */}
        <div className="rounded-xl border border-[#2D3148] bg-[#1A1D27] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#2D3148] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-200">Identity Audit Log</h2>
            <span className="text-[10px] text-gray-500 font-mono">Append-only · publicly auditable</span>
          </div>
          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-[#1A1D27]">
                <tr className="border-b border-[#252836] text-[10px] text-gray-500 uppercase tracking-wider">
                  <th className="px-4 py-2 text-left">Time</th>
                  <th className="px-4 py-2 text-left">Event</th>
                  <th className="px-4 py-2 text-left">Service</th>
                  <th className="px-4 py-2 text-left">Action</th>
                  <th className="px-4 py-2 text-center">Outcome</th>
                  <th className="px-4 py-2 text-left">Chain Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252836]">
                {auditLog.map(entry => (
                  <tr key={entry.id} className="hover:bg-[#252836] transition-colors">
                    <td className="px-4 py-2 text-gray-500 font-mono">
                      {format(new Date(entry.timestamp), 'HH:mm:ss')}
                    </td>
                    <td className={`px-4 py-2 font-semibold ${EVENT_COLORS[entry.eventType]}`}>
                      {entry.eventType}
                    </td>
                    <td className="px-4 py-2 text-gray-300">{entry.serviceName ?? '—'}</td>
                    <td className="px-4 py-2 text-gray-500 max-w-[200px] truncate">{entry.action}</td>
                    <td className="px-4 py-2 text-center">
                      <Badge variant={entry.outcome === 'SUCCESS' ? 'trusted' : 'blocked'}>
                        {entry.outcome}
                      </Badge>
                    </td>
                    <td className="px-4 py-2 text-gray-600 font-mono">{entry.chainHash.slice(0, 12)}…</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <IdentityInspectorModal
        service={inspectedSvc}
        open={inspectedSvc !== null}
        onClose={() => setInspectedSvc(null)}
      />
    </DashboardShell>
  );
}
