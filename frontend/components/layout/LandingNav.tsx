'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export function LandingNav() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentAct, setCurrentAct] = useState(1);

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight <= 0) return;
      const progress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
      setScrollProgress(progress);

      const act = Math.min(8, Math.max(1, Math.ceil((progress / 100) * 8)));
      setCurrentAct(act);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Top Red Progress Line */}
      <div
        className="fixed top-0 left-0 h-1 bg-[#EF4444] z-50 transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      <header className="fixed top-1 left-0 right-0 z-40 px-6 py-4 flex items-center justify-between mix-blend-difference text-[#FAFAFA]">
        {/* KNOCK Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-display text-xl tracking-tighter uppercase font-black group-hover:text-[#EF4444] transition-colors">
            KNOCK.
          </span>
        </Link>

        {/* Scroll Progress Counter */}
        <div className="font-mono text-xs font-bold tracking-widest uppercase flex items-center gap-2">
          <span className="text-[#EF4444]">0{currentAct}</span>
          <span className="opacity-40">/</span>
          <span className="opacity-40">08</span>
        </div>

        {/* System Actions */}
        <div className="flex items-center gap-6 font-body text-xs font-extrabold uppercase tracking-widest">
          <Link href="#architecture" className="hover:text-[#EF4444] transition-colors hidden sm:inline">
            ARCHITECTURE
          </Link>
          <Link href="/playground" className="hover:text-[#EF4444] transition-colors hidden sm:inline">
            SIMULATOR
          </Link>
          <Link
            href="/dashboard"
            className="px-4 py-2 bg-[#FAFAFA] text-[#0A0A0A] border-2 border-[#FAFAFA] hover:bg-[#EF4444] hover:text-[#FAFAFA] hover:border-[#EF4444] transition-colors"
          >
            CONTROL ROOM ➔
          </Link>
        </div>
      </header>
    </>
  );
}
