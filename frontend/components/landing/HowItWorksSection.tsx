export function HowItWorksSection() {
  const steps = [
    {
      num: '01',
      title: 'Service Joins the Mesh',
      body: 'A microservice starts and its sidecar proxy automatically generates a local keypair. The public key is registered with the Identity Registry — private key stays local.',
      tag: 'Auto-discovery < 10s',
    },
    {
      num: '02',
      title: 'Identity Issued & Verified',
      body: 'The registry issues a short-lived SVID (60s TTL) with intent-bound claims: purpose, time window, origin service. mTLS guarantees transport-layer identity.',
      tag: 'SPIFFE JWT + mTLS',
    },
    {
      num: '03',
      title: 'Every Request Evaluated',
      body: 'The receiving sidecar verifies the token, runs OPA policy (time, geo, payload), checks behavioral anomaly scores, and consults the learned call graph.',
      tag: 'Policy + Anomaly + Graph',
    },
    {
      num: '04',
      title: 'Decision in ≤15ms',
      body: 'Allow, flag, or block — with human-readable reasons in the audit log. Blocked services have tokens auto-revoked. Dashboard updates live in <1s.',
      tag: '≤15ms P95 • Real-time',
    },
  ];

  return (
    <section id="how-it-works" className="py-28 bg-[#F7F7F4] border-b border-[#E8E8E3]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20 max-w-2xl mx-auto">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">Enforcement Pipeline</span>
          <h2 className="text-h1 text-[#111111] mt-3 mb-4">
            Zero trust in four steps.
          </h2>
          <p className="text-lg text-[#6F6F6A]">
            From service startup to real-time enforcement — the entire pipeline runs transparently beside your code.
          </p>
        </div>

        {/* Step flow */}
        <div className="relative">
          <div className="hidden lg:block absolute top-14 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-[#111111]/10 via-[#111111]/30 to-[#111111]/10" />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ num, title, body, tag }) => (
              <div key={num} className="relative">
                <div className="w-12 h-12 rounded-full bg-[#111111] text-white font-black text-sm flex items-center justify-center mx-auto mb-6 shadow-md relative z-10">
                  {num}
                </div>
                <div className="rounded-2xl bg-white border border-[#E8E8E3] p-6 text-center shadow-sm hover:shadow-md transition-shadow duration-300">
                  <h3 className="text-base font-bold text-[#111111] mb-3">{title}</h3>
                  <p className="text-sm text-[#6F6F6A] leading-relaxed mb-4">{body}</p>
                  <span className="inline-block text-[11px] font-bold text-[#111111] bg-[#F7F7F4] border border-[#E8E8E3] px-3 py-1 rounded-full font-mono">
                    {tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
