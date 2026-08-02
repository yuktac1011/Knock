'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { sounds } from '@/lib/audio';

export function HeroSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [knockPhase, setKnockPhase] = useState(0);
  const lastKnockRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const totalScrollable = containerRef.current.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;

      const progress = Math.min(1, Math.max(0, -rect.top / totalScrollable));
      setScrollProgress(progress);

      // Trigger 3 knocking sound & vibration effects in sequence
      if (progress > 0.06 && lastKnockRef.current < 1) {
        lastKnockRef.current = 1;
        setKnockPhase(1);
        sounds.playBlock();
        setTimeout(() => setKnockPhase(0), 160);
      } else if (progress > 0.16 && lastKnockRef.current < 2) {
        lastKnockRef.current = 2;
        setKnockPhase(2);
        sounds.playBlock();
        setTimeout(() => setKnockPhase(0), 160);
      } else if (progress > 0.26 && lastKnockRef.current < 3) {
        lastKnockRef.current = 3;
        setKnockPhase(3);
        sounds.playBlock();
        setTimeout(() => setKnockPhase(0), 160);
      }

      if (progress < 0.03) {
        lastKnockRef.current = 0;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Compute clean non-overlapping opacity & scale timeline:
  // Phase 1 (0.00 to 0.40): "KNOCK." receives 3 knocks and then cleanly fades out to 0 opacity by 0.40
  const knockOpacity = Math.min(1, Math.max(0, (0.40 - scrollProgress) / 0.15));
  const knockScale = 1 - Math.max(0, scrollProgress * 0.3);

  // Phase 2 (0.45 to 1.00): "CAN I TRUST YOU?" zooms out into view (starts at scale 2.8 and scales down to 1.0)
  const trustProgress = Math.min(1, Math.max(0, (scrollProgress - 0.45) / 0.45));
  const trustOpacity = trustProgress;
  const trustScale = 2.8 - trustProgress * 1.8;

  return (
    <div ref={containerRef} className="relative h-[250vh] bg-[#0A0A0A]">
      {/* Pinned Sticky Hero Screen */}
      <section className="sticky top-0 h-screen text-[#FAFAFA] flex flex-col justify-between p-8 overflow-hidden select-none">
        {/* Top Metadata Header */}
        <div className="flex items-center justify-between pt-12 font-mono text-xs text-gray-400 z-20">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-live-blink" />
            <span className="text-[#FAFAFA] font-bold">REQUEST / 008421</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[#EF4444] font-mono text-[10px] uppercase tracking-widest hidden sm:inline font-bold">
              [ SCROLL TO KNOCK 3 TIMES ]
            </span>
            <span className="uppercase tracking-widest text-[11px]">LATENCY: 0.0ms</span>
          </div>
        </div>

        {/* Center Stage: Monolithic Door & Dynamic Scroll Transitions */}
        <div className="relative flex-1 flex flex-col items-center justify-center z-10 my-auto w-full">
          {/* Monolithic Door Silhouette Frame */}
          <div
            className={`absolute w-72 sm:w-[460px] h-[480px] border-4 border-[#262626] bg-[#141414] opacity-40 transition-all duration-150 ${
              knockPhase > 0 ? 'scale-[0.95] border-[#EF4444] shadow-[0_0_70px_rgba(239,68,68,0.8)]' : ''
            }`}
          >
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
              <span className="text-[10px] font-mono text-[#EF4444] uppercase tracking-widest font-bold">
                {knockPhase > 0 ? `[ IMPACT DETECTED — KNOCK ${knockPhase}/3 ]` : 'SCROLL DOWN TO ADVANCE'}
              </span>
            </div>
          </div>

          {/* 1. "KNOCK." Title (Fades Out Completely by Progress 0.40) */}
          {scrollProgress < 0.45 && (
            <div
              style={{
                opacity: knockOpacity,
                transform: `scale(${knockScale})`,
              }}
              className="transition-transform duration-75 text-center z-10"
            >
              <h1
                className={`font-display text-[14vw] sm:text-[16vw] leading-none tracking-tighter uppercase font-black text-center mix-blend-difference transition-transform duration-100 ${
                  knockPhase > 0 ? 'translate-y-3 text-[#EF4444] scale-[1.04]' : ''
                }`}
              >
                KNOCK.
              </h1>
            </div>
          )}

          {/* 2. "CAN I TRUST YOU?" Zoom-Out Text (Enters at Progress 0.45, Zooms Out from 2.8x to 1.0x) */}
          {scrollProgress >= 0.42 && (
            <div
              style={{
                opacity: trustOpacity,
                transform: `scale(${trustScale})`,
              }}
              className="transition-transform duration-75 text-center px-4 z-20"
            >
              <span className="text-xs font-mono text-[#EF4444] uppercase tracking-widest block mb-4 font-extrabold">
                [ GATEKEEPER QUERY ]
              </span>
              <h2 className="font-display text-4xl sm:text-6xl md:text-8xl font-black uppercase tracking-tighter text-[#FAFAFA] leading-none drop-shadow-[0_0_40px_rgba(239,68,68,0.6)]">
                CAN I <span className="text-[#EF4444]">TRUST YOU?</span>
              </h2>
            </div>
          )}
        </div>

        {/* Bottom Statement & Progress Bar */}
        <div className="flex flex-col md:flex-row items-end justify-between gap-6 z-20 font-body border-t-2 border-[#262626] pt-6">
          <div className="max-w-xl">
            <p className="text-xs font-mono text-[#EF4444] uppercase tracking-widest mb-1">
              ACT 01 — THE FIRST ENCOUNTER
            </p>
            <p className="text-sm sm:text-base font-extrabold text-gray-200 uppercase tracking-tight">
              {scrollProgress < 0.45 ? 'EVERY REQUEST KNOCKS. EVERY REQUEST PROVES ITSELF.' : 'ACCESS IS A DECISION, NOT A LOCATION.'}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
            <div className="flex items-center gap-2">
              <div className="w-28 h-2 bg-[#262626] relative overflow-hidden border border-gray-700">
                <div
                  className="absolute top-0 left-0 bottom-0 bg-[#EF4444] transition-all duration-75"
                  style={{ width: `${scrollProgress * 100}%` }}
                />
              </div>
              <span className="text-gray-400 font-bold">{Math.round(scrollProgress * 100)}%</span>
            </div>
            <Link
              href="#who"
              className="px-5 py-2.5 border-2 border-[#FAFAFA] text-[#FAFAFA] font-extrabold uppercase tracking-widest hover:bg-[#FAFAFA] hover:text-[#0A0A0A] transition-colors"
            >
              SCROLL DOWN ↓
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
