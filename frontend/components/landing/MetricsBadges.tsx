'use client';

export function MetricsBadges() {
  return (
    <section className="min-h-screen bg-[#0A0A0A] text-[#FAFAFA] p-8 md:p-16 flex flex-col justify-between border-t-4 border-[#262626]">
      {/* Act 11: 4 Editorial Principles */}
      <div className="space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-widest font-mono text-[#EF4444]">
          ACT 11 — PRODUCT PRINCIPLES
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 my-8 font-display">
          <div className="border-2 border-[#262626] bg-[#141414] p-6 space-y-2">
            <span className="text-xs font-mono text-[#EF4444] font-bold">01</span>
            <h3 className="text-3xl font-black uppercase text-[#FAFAFA]">KNOW WHO.</h3>
            <p className="text-xs font-body font-normal text-gray-400">Short-lived cryptographic service identity (SPIFFE mTLS).</p>
          </div>

          <div className="border-2 border-[#262626] bg-[#141414] p-6 space-y-2">
            <span className="text-xs font-mono text-[#EF4444] font-bold">02</span>
            <h3 className="text-3xl font-black uppercase text-[#FAFAFA]">KNOW WHY.</h3>
            <p className="text-xs font-body font-normal text-gray-400">Contextual Authorization via signed OPA Rego policies.</p>
          </div>

          <div className="border-2 border-[#262626] bg-[#141414] p-6 space-y-2">
            <span className="text-xs font-mono text-[#EF4444] font-bold">03</span>
            <h3 className="text-3xl font-black uppercase text-[#FAFAFA]">WATCH HOW.</h3>
            <p className="text-xs font-body font-normal text-gray-400">Behavioral graph anomaly scorer & lateral movement detection.</p>
          </div>

          <div className="border-2 border-[#262626] bg-[#141414] p-6 space-y-2">
            <span className="text-xs font-mono text-[#EF4444] font-bold">04</span>
            <h3 className="text-3xl font-black uppercase text-[#FAFAFA]">ASK AGAIN.</h3>
            <p className="text-xs font-body font-normal text-gray-400">Dynamic re-authentication without persistent trust windows.</p>
          </div>
        </div>
      </div>

      {/* Act 12: Performance Proof */}
      <div className="my-12 border-4 border-[#FAFAFA] bg-[#FAFAFA] text-[#0A0A0A] p-10 font-mono text-center space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-[#EF4444] block">
          ACT 12 — HARD ENGINEERING PROOF
        </span>
        <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tight font-display text-[#0A0A0A]">
          SECURITY WITHOUT THE WAIT.
        </h2>

        {/* 8.4ms Enormous Performance Metric */}
        <div className="text-7xl sm:text-9xl font-black text-[#0A0A0A] tracking-tighter my-4 font-mono">
          8.4<span className="text-3xl sm:text-5xl text-[#EF4444]">ms</span>
        </div>

        <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto text-xs pt-4 border-t-2 border-[#0A0A0A]">
          <div>
            <span className="text-gray-500 block text-[10px]">PROXY OVERHEAD</span>
            <strong>AVERAGE</strong>
          </div>
          <div>
            <span className="text-gray-500 block text-[10px]">TARGET SLA</span>
            <strong>≤ 15ms</strong>
          </div>
          <div>
            <span className="text-gray-500 block text-[10px]">BENCHMARK</span>
            <strong className="text-[#16A34A]">PASS</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
