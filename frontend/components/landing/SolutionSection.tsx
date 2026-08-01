'use client';

export function SolutionSection() {
  return (
    <section className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] p-8 md:p-16 flex flex-col justify-between border-t-4 border-[#262626]">
      {/* Act 04 Header */}
      <div className="space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-widest font-mono text-[#EF4444]">
          ACT 04 & 05 — CONTEXT & BEHAVIOR
        </span>
        <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter font-display text-[#FAFAFA]">
          WHEN? & HOW?
        </h2>
      </div>

      {/* Time & Behavior Anomaly Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-12 font-mono">
        {/* Time Anomaly Box */}
        <div className="border-2 border-[#262626] bg-[#141414] p-8 space-y-4">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">TIME CONTEXT</span>
          <div className="flex items-center justify-between border-b border-[#262626] pb-3">
            <span className="text-xl font-black text-[#16A34A]">10:42 AM</span>
            <span className="text-xs text-gray-400 font-bold uppercase">NORMAL OPERATIONAL WINDOW</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-xl font-black text-[#EF4444]">03:17 AM</span>
            <span className="text-xs text-[#EF4444] font-bold uppercase">UNUSUAL OFF-HOURS REQUEST</span>
          </div>
        </div>

        {/* Behavior Call Path Box */}
        <div className="border-2 border-[#262626] bg-[#141414] p-8 space-y-4">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest block">BEHAVIOR TRAIL</span>
          <div className="text-sm font-bold space-y-1">
            <p className="text-gray-400">ORDER ➔ PAYMENT ➔ USER ➔ DATABASE <span className="text-[#16A34A]">[PASS]</span></p>
            <p className="text-[#EF4444] font-black pt-2 border-t border-[#262626]">
              ORDER ➔ PAYMENT ➔ ADMIN <span className="bg-[#EF4444] text-[#FAFAFA] px-1 py-0.5 text-xs uppercase">[VIOLATION]</span>
            </p>
          </div>
        </div>
      </div>

      {/* Lesson Callout */}
      <div className="border-l-4 border-[#EF4444] pl-6 py-2 font-body max-w-2xl">
        <p className="text-base font-extrabold uppercase tracking-tight text-[#FAFAFA]">
          The request appears legitimate on paper. But something changed.
        </p>
        <p className="text-xs text-gray-400 mt-1">
          The door halts instantly. Access is continuously evaluated, not granted once.
        </p>
      </div>
    </section>
  );
}
