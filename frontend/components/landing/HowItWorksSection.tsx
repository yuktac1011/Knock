'use client';
  
export function HowItWorksSection() {
  return (
    <section className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] p-8 md:p-16 flex flex-col justify-between border-t-4 border-[#262626]">
      {/* Header */}
      <div className="space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-widest font-mono text-[#EF4444]">
          ACT 07, 08 & 09 — THE CONTAINMENT
        </span>
        <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter font-display text-[#FAFAFA]">
          PROVE IT.
        </h2>
      </div>

      {/* Challenge & Door Closure Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-12 font-mono">
        {/* Step 1: Re-authentication Challenge */}
        <div className="border-2 border-[#262626] bg-[#141414] p-6 space-y-3">
          <span className="text-[10px] font-bold text-[#EF4444] uppercase tracking-widest">01 / CHALLENGE</span>
          <h3 className="text-lg font-black text-[#FAFAFA] uppercase">RE-AUTHENTICATION</h3>
          <p className="text-xs text-gray-400 font-body">
            Dynamic re-authentication triggered automatically when anomaly score spikes.
          </p>
          <div className="bg-[#0A0A0A] p-3 text-[11px] text-[#EF4444] border border-[#EF4444]/40">
            REQUESTING NEW SVID TOKEN...
          </div>
        </div>

        {/* Step 2: Verification Fail */}
        <div className="border-2 border-[#EF4444] bg-[#141414] p-6 space-y-3">
          <span className="text-[10px] font-bold text-[#EF4444] uppercase tracking-widest">02 / VERDICT</span>
          <h3 className="text-lg font-black text-[#EF4444] uppercase">AUTHENTICATION FAILED</h3>
          <p className="text-xs text-gray-400 font-body">
            Service unable to prove valid intent for requested admin data path.
          </p>
          <div className="bg-[#EF4444] text-[#FAFAFA] p-3 text-[11px] font-bold">
            REASON: GRAPH VIOLATION
          </div>
        </div>

        {/* Step 3: Precise Containment */}
        <div className="border-2 border-[#262626] bg-[#141414] p-6 space-y-3">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">03 / ENFORCEMENT</span>
          <h3 className="text-lg font-black text-[#FAFAFA] uppercase">NO ENTRY.</h3>
          <p className="text-xs text-gray-400 font-body">
            The compromised service is isolated. The rest of the microservice mesh keeps moving.
          </p>
          <div className="bg-[#16A34A] text-[#FAFAFA] p-3 text-[11px] font-bold">
            MESH HEALTH: CONTAINED (94%)
          </div>
        </div>
      </div>

      {/* Bottom Summary */}
      <div className="border-l-4 border-[#EF4444] pl-6 py-2 font-body max-w-2xl">
        <p className="text-base font-extrabold uppercase tracking-tight text-[#FAFAFA]">
          Contain the threat without shutting down the entire platform.
        </p>
      </div>
    </section>
  );
}
