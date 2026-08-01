'use client';

import { useState } from 'react';
import { sounds } from '@/lib/audio';
import { clsx } from 'clsx';

export function DashboardTeaser() {
  const [simState, setSimState] = useState<'idle' | 'knock' | 'suspicious' | 'breakin'>('idle');
  const [logText, setLogText] = useState<string>('System idle. Ready to test request vectors.');

  const handleSimulate = (type: 'knock' | 'suspicious' | 'breakin') => {
    setSimState(type);

    if (type === 'knock') {
      sounds.playAllow();
      setLogText('Request #8421 (order-svc ➔ payment-svc): ALLOWED. SVID verified, latency 4.1ms.');
    } else if (type === 'suspicious') {
      sounds.playBlock();
      setLogText('Request #8422 (order-svc ➔ payment-svc): FLAGGED. Off-hours timestamp (03:17 AM). Anomaly 0.62.');
    } else {
      sounds.playQuarantine();
      setLogText('Request #8423 (inventory-svc ➔ auth-svc): BLOCKED. Unreachable graph edge lateral movement attempt!');
    }
  };

  return (
    <section className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] p-8 md:p-16 flex flex-col justify-between border-t-4 border-[#0A0A0A]">
      {/* Act 13 Header */}
      <div className="space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-widest font-mono text-[#EF4444]">
          ACT 13 — INTERACTIVE DEMO
        </span>
        <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter font-display text-[#0A0A0A]">
          WANT TO TRY THE DOOR?
        </h2>
        <p className="text-sm font-body text-gray-600 uppercase tracking-widest">
          Test real-time Zero-Trust enforcement directly from the browser.
        </p>
      </div>

      {/* Interactive Door Control Box */}
      <div className="my-12 border-4 border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] p-8 space-y-6">
        {/* Buttons Bar */}
        <div className="flex flex-wrap gap-4 font-body">
          <button
            onClick={() => handleSimulate('knock')}
            className={clsx(
              'px-6 py-3 border-2 font-extrabold text-xs uppercase tracking-widest transition-colors',
              simState === 'knock' ? 'bg-[#16A34A] text-white border-[#16A34A]' : 'bg-[#FAFAFA] text-[#0A0A0A] border-[#FAFAFA] hover:bg-[#16A34A] hover:text-white',
            )}
          >
            01. KNOCK (NORMAL)
          </button>

          <button
            onClick={() => handleSimulate('suspicious')}
            className={clsx(
              'px-6 py-3 border-2 font-extrabold text-xs uppercase tracking-widest transition-colors',
              simState === 'suspicious' ? 'bg-[#CA8A04] text-white border-[#CA8A04]' : 'bg-[#FAFAFA] text-[#0A0A0A] border-[#FAFAFA] hover:bg-[#CA8A04] hover:text-white',
            )}
          >
            02. KNOCK AGAIN (SUSPICIOUS)
          </button>

          <button
            onClick={() => handleSimulate('breakin')}
            className={clsx(
              'px-6 py-3 border-2 font-extrabold text-xs uppercase tracking-widest transition-colors',
              simState === 'breakin' ? 'bg-[#EF4444] text-white border-[#EF4444]' : 'bg-[#EF4444] text-white border-[#EF4444] hover:bg-[#DC2626]',
            )}
          >
            03. TRY TO BREAK IN (LATERAL)
          </button>
        </div>

        {/* Real-Time Live Visualizer Response Log */}
        <div className="bg-[#141414] p-6 border-2 border-[#262626] font-mono space-y-3">
          <div className="flex items-center justify-between text-xs text-gray-400 border-b border-[#262626] pb-2">
            <span>KNOCK DOOR ENGINE RESPONSE</span>
            <span className={clsx(
              'font-bold uppercase',
              simState === 'knock' ? 'text-[#16A34A]' : simState === 'suspicious' ? 'text-[#CA8A04]' : simState === 'breakin' ? 'text-[#EF4444]' : 'text-gray-500'
            )}>
              STATUS: {simState.toUpperCase()}
            </span>
          </div>

          <p className="text-sm font-bold text-[#FAFAFA] leading-relaxed">
            {logText}
          </p>
        </div>
      </div>

      <div className="border-l-4 border-[#0A0A0A] pl-6 py-2 font-body max-w-2xl">
        <p className="text-xs font-mono text-gray-500 uppercase tracking-widest">
          Every request is re-evaluated dynamically on every single hop.
        </p>
      </div>
    </section>
  );
}
