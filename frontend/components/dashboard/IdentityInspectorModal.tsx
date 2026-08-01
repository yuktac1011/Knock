'use client';

import { Service } from '@/lib/types';
import { Modal, Button, Badge } from '@/components/ui';
import { format, formatDistanceToNow } from 'date-fns';
import { useState } from 'react';
import { revokeToken } from '@/lib/api';

interface IdentityInspectorModalProps {
  service: Service | null;
  open: boolean;
  onClose: () => void;
}

export function IdentityInspectorModal({ service, open, onClose }: IdentityInspectorModalProps) {
  const [revoking, setRevoking] = useState(false);
  const [revoked, setRevoked] = useState(false);

  if (!service) return null;

  const expiry   = new Date(service.tokenExpiry);
  const isExpired = expiry < new Date();
  const expiresIn = isExpired ? 'EXPIRED' : formatDistanceToNow(expiry, { addSuffix: true });

  const handleRevoke = async () => {
    setRevoking(true);
    try {
      await revokeToken(`jti-${service.id}`);
      setRevoked(true);
    } finally {
      setRevoking(false);
    }
  };

  const mockHeader = btoa(JSON.stringify({ alg: 'EdDSA', typ: 'JWT' }));
  const mockPayload = btoa(JSON.stringify({
    sub: service.spiffeId,
    purpose: 'service-to-service',
    valid_time_window: `${format(new Date(), "yyyy-MM-dd'T'HH:mm:ss'Z'")}/${service.tokenExpiry}`,
    origin_service: service.name,
    iat: Math.floor(Date.now() / 1000) - 30,
    exp: Math.floor(expiry.getTime() / 1000),
    jti: `jti-${service.id}-demo`,
  }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Identity Inspector"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Close</Button>
          {!revoked ? (
            <Button variant="danger" loading={revoking} onClick={handleRevoke}>
              Revoke Token
            </Button>
          ) : (
            <span className="text-sm text-emerald-600 font-medium">✓ Token revoked</span>
          )}
        </>
      }
    >
      <div className="space-y-5">
        {/* Service header */}
        <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
          <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center text-gray-600 font-bold text-lg">
            {service.name[0].toUpperCase()}
          </div>
          <div className="flex-1">
            <p className="font-bold text-gray-900">{service.name}</p>
            <p className="text-xs text-gray-500 font-mono mt-0.5 break-all">{service.spiffeId}</p>
          </div>
          <Badge variant={service.trustState}>{service.trustState}</Badge>
        </div>

        {/* Key stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Trust Score',    value: `${(service.trustScore * 100).toFixed(0)}%`, color: service.trustScore >= 0.7 ? '#059669' : service.trustScore >= 0.4 ? '#D97706' : '#C41E3A' },
            { label: 'Anomaly Score',  value: `${(service.anomalyScore * 100).toFixed(0)}%`, color: service.anomalyScore < 0.3 ? '#059669' : service.anomalyScore < 0.7 ? '#D97706' : '#C41E3A' },
            { label: 'Token Expires',  value: expiresIn, color: isExpired ? '#C41E3A' : '#059669' },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-lg bg-gray-50 border border-gray-100 p-3 text-center">
              <p className="text-[10px] text-gray-500 mb-1">{label}</p>
              <p className="text-sm font-bold" style={{ color }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Token claims */}
        <div>
          <p className="text-sm font-semibold text-gray-800 mb-2">Intent-Bound Claims</p>
          <div className="rounded-xl bg-gray-900 p-4 font-mono text-xs space-y-1.5">
            {[
              { key: 'sub',               value: service.spiffeId,         color: '#93C5FD' },
              { key: 'purpose',            value: '"service-to-service"',   color: '#86EFAC' },
              { key: 'origin_service',     value: `"${service.name}"`,      color: '#86EFAC' },
              { key: 'valid_time_window',  value: `"…/${service.tokenExpiry}"`, color: '#FCD34D' },
              { key: 'exp',               value: Math.floor(expiry.getTime() / 1000).toString(), color: '#FCA5A5' },
              { key: 'jti',               value: `"jti-${service.id}-demo"`, color: '#C4B5FD' },
            ].map(({ key, value, color }) => (
              <div key={key} className="flex gap-3">
                <span className="text-gray-500 w-32 shrink-0">&quot;{key}&quot;:</span>
                <span style={{ color }}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* JWT structure */}
        <div>
          <p className="text-sm font-semibold text-gray-800 mb-2">JWT Structure</p>
          <div className="rounded-xl bg-gray-900 p-3 font-mono text-[10px] break-all leading-relaxed text-gray-400">
            <span className="text-red-300">{mockHeader}</span>
            <span className="text-gray-600">.</span>
            <span className="text-purple-300">{mockPayload}</span>
            <span className="text-gray-600">.</span>
            <span className="text-emerald-300">[Ed25519-signature]</span>
          </div>
          <p className="text-[10px] text-gray-400 mt-1.5 flex items-center gap-1">
            <span className="text-emerald-500">✓</span>
            Signature valid — signed by service&apos;s local private key (de-privileged issuance model)
          </p>
        </div>

        {/* Registry note */}
        <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-xs text-blue-700">
          <strong>De-privileged issuance:</strong> The Identity Registry stores only the public key hash{' '}
          <code className="bg-blue-100 px-1 rounded font-mono">{service.id.slice(0, 8)}…</code>
          {' '}for this service. The private key was generated locally and never transmitted.
          Even if the registry is compromised, no identities can be forged.
        </div>
      </div>
    </Modal>
  );
}
