'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap-utils';

export function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ctx = gsap.context(() => {
      // Fade the whole section in when it enters
      gsap.fromTo(sectionRef.current,
        { opacity: 0 },
        {
          opacity: 1, duration: 0.6,
          scrollTrigger: { trigger: sectionRef.current, start: 'top 90%', once: true },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="overflow-hidden bg-[#0A0A0A] border-t-4 border-[#262626] py-8 select-none"
      style={{ opacity: 0 }}
    >
      {/* Strip 01 — Scrolls Left → Right */}
      <div className="relative flex overflow-hidden mb-4">
        <div
          className="flex whitespace-nowrap font-display font-black uppercase text-2xl sm:text-4xl text-[#FAFAFA] tracking-tight"
          style={{ animation: 'marquee-right 22s linear infinite' }}
        >
          {/* Duplicated for seamless loop */}
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className="pr-16">
              The request appears legitimate on paper. But something changed. &nbsp;
              <span className="text-[#262626]">×</span>
            </span>
          ))}
        </div>
      </div>

      {/* Strip 02 — Scrolls Right → Left */}
      <div className="relative flex overflow-hidden">
        <div
          className="flex whitespace-nowrap font-display font-black uppercase text-2xl sm:text-4xl text-[#EF4444] tracking-tight"
          style={{ animation: 'marquee-left 18s linear infinite' }}
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <span key={i} className="pr-16">
              The door halts instantly. Access is continuously evaluated, not granted once. &nbsp;
              <span className="text-[#3f1010]">×</span>
            </span>
          ))}
        </div>
      </div>

      {/* Global keyframes injected via style tag */}
      <style>{`
        @keyframes marquee-right {
          from { transform: translateX(-33.333%); }
          to   { transform: translateX(0%); }
        }
        @keyframes marquee-left {
          from { transform: translateX(0%); }
          to   { transform: translateX(-33.333%); }
        }
      `}</style>
    </section>
  );
}
