'use client';

import Link from 'next/link';

export function LandingFooter() {
  return (
    <footer className="bg-[#0A0A0A] text-[#FAFAFA] border-t-2 border-[#262626] px-8 py-12 font-mono text-xs">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <span className="font-display text-2xl font-black tracking-tighter uppercase text-[#FAFAFA]">
            KNOCK.
          </span>
          <p className="text-gray-500 text-[11px] font-body uppercase mt-1 tracking-widest">
            Every request knocks. Access is a decision, not a location.
          </p>
        </div>

        <div className="flex flex-wrap gap-8 font-body text-xs font-bold uppercase tracking-wider text-gray-400">
          <Link href="/dashboard" className="hover:text-[#EF4444] transition-colors">
            CONTROL ROOM
          </Link>
          <Link href="/incidents" className="hover:text-[#EF4444] transition-colors">
            INCIDENTS
          </Link>
          <Link href="/playground" className="hover:text-[#EF4444] transition-colors">
            SIMULATOR
          </Link>
          <Link href="/audit-log" className="hover:text-[#EF4444] transition-colors">
            AUDIT LOG
          </Link>
        </div>

        <div className="text-[10px] text-gray-600 font-mono">
          NULLTRUST ZERO-TRUST PLATFORM © 2026
        </div>
      </div>
    </footer>
  );
}
