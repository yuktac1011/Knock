'use client';

export function ProblemSection() {
  return (
    <section id="who" className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] p-8 md:p-16 flex flex-col justify-between border-t-4 border-[#0A0A0A]">
      {/* Act 02 Header */}
      <div className="space-y-4">
        <span className="text-xs font-extrabold uppercase tracking-widest font-mono text-[#EF4444]">
          ACT 02 — THE IDENTITY CHALLENGE
        </span>
        <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter font-display text-[#0A0A0A]">
          WHO ARE YOU?
        </h2>
      </div>

      {/* Identity Verification Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-12 font-mono">
        <div className="border-2 border-[#0A0A0A] bg-[#F5F5F5] p-6 space-y-2">
          <span className="text-[10px] font-bold text-gray-500 uppercase block">IDENTITY</span>
          <strong className="text-lg font-black text-[#0A0A0A] block">order-service</strong>
          <span className="text-[10px] text-[#16A34A] font-bold uppercase block">✓ SPIFFE REGISTERED</span>
        </div>

        <div className="border-2 border-[#0A0A0A] bg-[#F5F5F5] p-6 space-y-2">
          <span className="text-[10px] font-bold text-gray-500 uppercase block">SIGNATURE</span>
          <strong className="text-lg font-black text-[#0A0A0A] block">VERIFIED</strong>
          <span className="text-[10px] text-[#16A34A] font-bold uppercase block">✓ Ed25519 MATCH</span>
        </div>

        <div className="border-2 border-[#0A0A0A] bg-[#F5F5F5] p-6 space-y-2">
          <span className="text-[10px] font-bold text-gray-500 uppercase block">TOKEN</span>
          <strong className="text-lg font-black text-[#0A0A0A] block">VALID</strong>
          <span className="text-[10px] text-[#16A34A] font-bold uppercase block">✓ TTL 60s ACTIVE</span>
        </div>

        <div className="border-2 border-[#0A0A0A] bg-[#F5F5F5] p-6 space-y-2">
          <span className="text-[10px] font-bold text-gray-500 uppercase block">ORIGIN</span>
          <strong className="text-lg font-black text-[#0A0A0A] block">KNOWN</strong>
          <span className="text-[10px] text-[#16A34A] font-bold uppercase block">✓ us-east-1a</span>
        </div>
      </div>

      {/* Lesson Callout */}
      <div className="border-l-4 border-[#EF4444] pl-6 py-2 font-body max-w-2xl">
        <p className="text-base font-extrabold uppercase tracking-tight text-[#0A0A0A]">
          The door opens 5%. But identity alone is not enough.
        </p>
        <p className="text-xs text-gray-600 mt-1">
          Having a valid key doesn't answer what you intend to do behind the door.
        </p>
      </div>
    </section>
  );
}
