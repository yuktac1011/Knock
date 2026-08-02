'use client';

import { useState } from 'react';
import { sounds } from '@/lib/audio';

interface SvidClaimsModalProps {
  serviceName: string;
  spiffeId: string;
  trustScore: number;
  isOpen: boolean;
  expiresAt?: string;
  onClose: () => void;
}

export function SvidClaimsModal({
  serviceName,
  spiffeId,
  trustScore,
  isOpen,
  expiresAt,
  onClose,
}: SvidClaimsModalProps) {
  const [revoked, setRevoked] = useState(false);

  if (!isOpen) return null;

  const handleRevoke = () => {
    setRevoked(true);
    sounds.playBlock();
  };

  const expiryDate = expiresAt ? new Date(expiresAt) : new Date(Date.now() + 60000);
  const isExpired = expiryDate < new Date();
  
  // Format the expiration for the claims JSON
  const expTime = expiryDate.toISOString();
  const expUnix = Math.floor(expiryDate.getTime() / 1000);
  
  // Format expiration for the visual badge
  let expiresInText = "EXPIRED";
  if (!isExpired) {
    const diffSeconds = Math.floor((expiryDate.getTime() - Date.now()) / 1000);
    // If it's more than a day (like the 365 days from backend), format differently, else just seconds/mins
    if (diffSeconds > 86400) {
      expiresInText = `IN ${Math.floor(diffSeconds / 86400)}d`;
    } else if (diffSeconds > 60) {
      expiresInText = `IN ${Math.floor(diffSeconds / 60)}m`;
    } else {
      expiresInText = `IN ${diffSeconds}s`;
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono select-none">
      <div className="w-full max-w-2xl border-4 border-[#0A0A0A] bg-[#FAFAFA] text-[#0A0A0A] shadow-[12px_12px_0px_#0A0A0A] overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#0A0A0A] bg-[#F5F5F5] p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 border-2 border-[#0A0A0A] bg-[#E5E5E5] flex items-center justify-center font-black text-xl text-[#0A0A0A]">
              {serviceName.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h3 className="font-black text-xl text-[#0A0A0A] uppercase tracking-tight">
                  {serviceName}
                </h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 border uppercase ${
                  revoked
                    ? 'bg-[#EF4444] text-white border-[#EF4444]'
                    : 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]'
                }`}>
                  {revoked ? 'REVOKED' : 'TRUSTED'}
                </span>
              </div>
              <span className="text-xs text-gray-500 font-mono block mt-0.5">
                {spiffeId}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 border-2 border-[#0A0A0A] bg-[#FAFAFA] font-black text-lg hover:bg-[#EF4444] hover:text-white transition-colors flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Metric Trio Cards */}
          <div className="grid grid-cols-3 gap-4">
            <div className="border-2 border-[#0A0A0A] bg-[#F5F5F5] p-4 text-center">
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Trust Score</span>
              <span className="text-2xl font-black text-[#16A34A]">{trustScore}%</span>
            </div>
            <div className="border-2 border-[#0A0A0A] bg-[#F5F5F5] p-4 text-center">
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Anomaly Score</span>
              <span className="text-2xl font-black text-[#16A34A]">{Math.max(4, 100 - trustScore)}%</span>
            </div>
            <div className="border-2 border-[#0A0A0A] bg-[#F5F5F5] p-4 text-center">
              <span className="text-[10px] font-bold text-gray-500 uppercase block">Token Expires</span>
              <span className={`text-2xl font-black ${isExpired ? 'text-[#EF4444]' : 'text-[#16A34A]'}`}>
                {expiresInText}
              </span>
            </div>
          </div>

          {/* Intent-Bound Claims Code Block */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold uppercase text-[#0A0A0A] tracking-wider block">
              Intent-Bound Claims
            </span>
            <div className="border-2 border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] p-5 text-xs font-mono space-y-1 overflow-x-auto">
              <div><span className="text-[#38BDF8]">"sub"</span>: <span className="text-[#A7F3D0]">"{spiffeId}"</span></div>
              <div><span className="text-[#38BDF8]">"purpose"</span>: <span className="text-[#4ADE80]">"service-to-service"</span></div>
              <div><span className="text-[#38BDF8]">"origin_service"</span>: <span className="text-[#4ADE80]">"{serviceName}"</span></div>
              <div><span className="text-[#38BDF8]">"valid_time_window"</span>: <span className="text-[#FBBF24]">".../{expTime}"</span></div>
              <div><span className="text-[#38BDF8]">"exp"</span>: <span className={isExpired ? "text-[#EF4444]" : "text-[#4ADE80]"}>{expUnix}</span></div>
              <div><span className="text-[#38BDF8]">"jti"</span>: <span className="text-[#4ADE80]">"jti-{serviceName}-demo"</span></div>
            </div>
          </div>

          {/* JWT Structure Block */}
          <div className="space-y-2">
            <span className="text-xs font-extrabold uppercase text-[#0A0A0A] tracking-wider block">
              JWT Structure
            </span>
            <div className="border-2 border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] p-5 text-[11px] font-mono leading-relaxed break-all space-y-2">
              <p className="text-[#EF4444] inline font-bold">
                eyJhbGciOiJFRDI1NTE5IiwidHlwIjI6IkpXVCJ9
              </p>
              <span className="text-gray-500">.</span>
              <p className="text-[#38BDF8] inline">
                eyJzdWIiOiJzcGlmZmU6Ly9udWxsdHJ1c3QvbnMvZGVmYXVsdC9zYS9vcmRlci1zdmMiLCJwdXJwb3NlIjoic2VydmljZS10by1zZXJ2aWNlIn0
              </p>
              <span className="text-gray-500">.</span>
              <p className="text-[#C084FC] inline">
                Ed25519-Signature-Block-Data-Hash-Proof-Ed25519=
              </p>
              <span className="inline-block bg-[#16A34A] text-white px-2 py-0.5 ml-2 font-bold text-[10px] uppercase">
                [Ed25519-signature]
              </span>
            </div>
            <p className="text-[10px] text-gray-600 font-bold flex items-center gap-1.5">
              <span className="text-[#16A34A]">✓</span> Signature valid — signed by service's local private key (de-privileged issuance model)
            </p>
          </div>

          {/* De-privileged Issuance Card */}
          <div className="border-2 border-[#3B82F6]/30 bg-[#EFF6FF] text-[#1E3A8A] p-4 text-xs space-y-1">
            <strong className="font-extrabold uppercase block text-[#1E40AF]">
              De-privileged issuance:
            </strong>
            <p className="text-blue-900 font-body">
              The Identity Registry stores only the public key hash <code className="bg-blue-100 px-1 py-0.5 font-mono">{serviceName}</code> for this service. The private key was generated locally and never transmitted. Even if the registry is compromised, no identities can be forged.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-4 border-t-2 border-[#0A0A0A] bg-[#F5F5F5] p-4">
          <button
            onClick={onClose}
            className="px-6 py-2.5 border-2 border-[#0A0A0A] bg-[#FAFAFA] font-bold text-xs uppercase hover:bg-[#E5E5E5] transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleRevoke}
            disabled={revoked}
            className="px-6 py-2.5 bg-[#EF4444] text-white border-2 border-[#EF4444] font-black text-xs uppercase hover:bg-[#DC2626] transition-colors disabled:opacity-50"
          >
            {revoked ? 'REVOKED' : 'Revoke Token'}
          </button>
        </div>
      </div>
    </div>
  );
}
