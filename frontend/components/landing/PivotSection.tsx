'use client';

export function PivotSection() {
  return (
    <section className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] p-8 md:p-16 flex flex-col justify-center items-center text-center border-t-4 border-[#0A0A0A] select-none">
      <div className="max-w-5xl space-y-8 my-auto">
        <span className="text-xs font-extrabold uppercase tracking-widest font-mono text-[#EF4444] block">
          ACT 06 — THE PIVOT MOMENT
        </span>

        <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter font-display leading-none text-[#0A0A0A]">
          I KNOW <br /> WHO YOU ARE.
        </h2>

        <div className="w-24 h-1 bg-[#0A0A0A] mx-auto my-8" />

        <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter font-display leading-none text-[#EF4444]">
          I DON'T KNOW <br /> WHAT YOU'VE BECOME.
        </h2>

        <p className="text-sm font-mono text-gray-600 uppercase tracking-widest pt-8">
          [ THE CORE PARADIGM OF NULLTRUST ]
        </p>
      </div>
    </section>
  );
}
