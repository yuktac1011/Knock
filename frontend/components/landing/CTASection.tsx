'use client';

import Link from 'next/link';

export function CTASection() {
  return (
    <section className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] p-8 md:p-16 flex flex-col justify-between border-t-4 border-[#262626] select-none">
      {/* Act 14 Status Header */}
      <div className="flex items-center justify-between font-mono text-xs text-gray-400">
        <div className="flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-live-blink" />
          <span className="text-[#FAFAFA] font-bold">REQUEST / 008421</span>
        </div>
        <span className="text-[#16A34A] font-extrabold uppercase tracking-widest border border-[#16A34A] px-2 py-0.5">
          STATUS: TRUSTED
        </span>
      </div>

      {/* Center Scale Headline & Open Door Concept */}
      <div className="my-auto text-center space-y-6">
        <h2 className="font-display text-[14vw] sm:text-[16vw] leading-none tracking-tighter uppercase font-black text-[#FAFAFA]">
          KNOCK.
        </h2>

        <p className="text-xl sm:text-3xl font-extrabold uppercase tracking-tight text-gray-300 font-body max-w-3xl mx-auto">
          Trust isn't where you are. <br className="hidden sm:inline" />
          <span className="text-[#EF4444]">It's what you prove.</span>
        </p>
      </div>

      {/* Bottom Dual CTAs */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 font-body border-t-2 border-[#262626] pt-8">
        <Link
          href="/dashboard"
          className="px-8 py-4 bg-[#FAFAFA] text-[#0A0A0A] border-4 border-[#FAFAFA] font-black text-sm uppercase tracking-widest hover:bg-[#EF4444] hover:text-[#FAFAFA] hover:border-[#EF4444] transition-colors"
        >
          EXPLORE THE TRUST LAYER ➔
        </Link>
        <Link
          href="/playground"
          className="px-8 py-4 bg-transparent text-[#FAFAFA] border-4 border-[#262626] font-extrabold text-sm uppercase tracking-widest hover:border-[#FAFAFA] transition-colors"
        >
          RUN THE DEMO ➔
        </Link>
      </div>
    </section>
  );
}
