'use client';

export function ArchitectureSection() {
  return (
    <section id="architecture" className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] p-8 md:p-16 flex flex-col justify-between border-t-4 border-[#0A0A0A]">
      {/* Act 10 Header */}
      <div className="space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-widest font-mono text-[#EF4444]">
          ACT 10 — THE REVEAL
        </span>
        <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter font-display text-[#0A0A0A]">
          THIS IS KNOCK.
        </h2>
        <p className="text-sm font-body text-gray-600 uppercase tracking-widest">
          A dynamic trust layer for distributed microservice APIs.
        </p>
      </div>

      {/* ASCII Architecture Diagram Box */}
      <div className="my-12 border-4 border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] p-8 font-mono overflow-x-auto">
        <div className="text-xs space-y-4 min-w-[600px]">
          <div className="flex justify-center text-gray-400">APPLICATIONS & SERVICES</div>
          <div className="flex justify-center text-[#EF4444] font-bold">│ REQUEST</div>
          <div className="flex justify-center text-[#EF4444] font-bold">▼</div>

          {/* KNOCK Core Box */}
          <div className="border-2 border-[#EF4444] bg-[#141414] p-6 space-y-3 max-w-xl mx-auto">
            <div className="flex items-center justify-between border-b border-[#262626] pb-2">
              <span className="font-black text-lg text-[#FAFAFA] tracking-widest">KNOCK TRUST ENGINE</span>
              <span className="text-[10px] bg-[#EF4444] text-white px-1.5 py-0.5 font-bold">SIDECAR PROXY</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[11px] text-gray-300">
              <div className="border border-[#262626] p-2">✓ 01. IDENTITY (SPIFFE SVID)</div>
              <div className="border border-[#262626] p-2">✓ 02. CONTEXT (OPA REGO)</div>
              <div className="border border-[#262626] p-2">✓ 03. POLICY (Ed25519)</div>
              <div className="border border-[#262626] p-2">✓ 04. BEHAVIOR (GRAPH SCORER)</div>
            </div>
          </div>

          <div className="flex justify-center text-gray-400 font-bold">│ REAL-TIME ENFORCEMENT DECISION</div>
          <div className="flex justify-center text-gray-400 font-bold">▼</div>

          <div className="flex justify-center gap-4 text-xs font-bold">
            <span className="bg-[#16A34A] text-white px-4 py-2 border border-[#16A34A]">ALLOW</span>
            <span className="bg-[#CA8A04] text-white px-4 py-2 border border-[#CA8A04]">CHALLENGE</span>
            <span className="bg-[#EF4444] text-white px-4 py-2 border border-[#EF4444]">BLOCK</span>
          </div>
        </div>
      </div>

      <div className="border-l-4 border-[#0A0A0A] pl-6 py-2 font-body max-w-2xl">
        <p className="text-xs font-mono text-gray-500 uppercase tracking-widest">
          Transparent sidecar integration. Zero code modifications required.
        </p>
      </div>
    </section>
  );
}
