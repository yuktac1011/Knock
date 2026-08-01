'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { sounds } from '@/lib/audio';

export function HeroSection() {
  const [knocking, setKnocking] = useState(false);
  const [knockCount, setKnockCount] = useState(0);

  const triggerKnock = () => {
    setKnocking(true);
    setKnockCount(prev => prev + 1);
    sounds.playBlock();
    setTimeout(() => setKnocking(false), 500);
  };

  return (
    <section className="relative min-h-screen bg-[#0A0A0A] text-[#FAFAFA] flex flex-col justify-between p-8 overflow-hidden select-none">
      {/* Top Metadata */}
      <div className="flex items-center justify-between pt-16 font-mono text-xs text-gray-400 z-10">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 bg-[#EF4444] animate-live-blink" />
          <span className="text-[#FAFAFA] font-bold">REQUEST / 008421</span>
        </div>
        <span className="uppercase tracking-widest text-[11px]">LATENCY: 0.0ms</span>
      </div>

      {/* Center Monolithic Door & Enormous Scale Typography */}
      <div className="relative flex-1 flex flex-col items-center justify-center my-12 z-10">
        {/* Monolithic Door Background Frame */}
        <div
          onClick={triggerKnock}
          className={`absolute w-72 sm:w-96 h-[460px] border-4 border-[#262626] bg-[#141414] opacity-40 cursor-pointer transition-all duration-300 ${
            knocking ? 'scale-[0.97] border-[#EF4444] shadow-[0_0_50px_rgba(239,68,68,0.5)]' : 'hover:opacity-60 hover:border-gray-500'
          }`}
        >
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
              {knocking ? '[ IMPACT DETECTED ]' : 'CLICK TO KNOCK'}
            </span>
          </div>
        </div>

        {/* Massive 14vw–18vw Archivo Black Typography */}
        <h1
          onClick={triggerKnock}
          className={`font-display text-[14vw] sm:text-[16vw] leading-none tracking-tighter uppercase font-black text-center cursor-pointer mix-blend-difference transition-transform duration-100 ${
            knocking ? 'translate-y-1 text-[#EF4444]' : ''
          }`}
        >
          KNOCK.
        </h1>
      </div>

      {/* Bottom Statement & CTA */}
      <div className="flex flex-col md:flex-row items-end justify-between gap-6 z-10 font-body border-t-2 border-[#262626] pt-6">
        <div className="max-w-xl">
          <p className="text-xs font-mono text-[#EF4444] uppercase tracking-widest mb-1">
            GATEKEEPER QUERY
          </p>
          <p className="text-xl sm:text-2xl font-extrabold text-[#FAFAFA] uppercase tracking-tight">
            A REQUEST HAS ARRIVED. <span className="text-[#EF4444]">CAN I TRUST YOU?</span>
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <button
            onClick={triggerKnock}
            className="px-6 py-3 bg-[#EF4444] text-[#FAFAFA] border-2 border-[#EF4444] font-extrabold text-xs uppercase tracking-widest hover:bg-[#DC2626] transition-colors"
          >
            KNOCK THE DOOR ({knockCount})
          </button>
          <Link
            href="#who"
            className="px-6 py-3 border-2 border-[#FAFAFA] text-[#FAFAFA] font-extrabold text-xs uppercase tracking-widest hover:bg-[#FAFAFA] hover:text-[#0A0A0A] transition-colors"
          >
            BEGIN STORY ➔
          </Link>
        </div>
      </div>
    </section>
  );
}
