export function HowItWorksSection() {
  const steps = [
    {
      num: '01',
      title: 'Service Joins the Mesh',
      body: 'A new microservice starts and its sidecar proxy automatically generates a local keypair. The public key is registered with the Identity Registry — the private key never leaves the service.',
      tag: 'Auto-discovery < 10s',
    },
    {
      num: '02',
      title: 'Identity Issued & Verified',
      body: 'The registry issues a short-lived SVID (60s TTL) with intent-bound claims: purpose, time window, and origin service. mTLS ensures transport-layer identity on every hop.',
      tag: 'SPIFFE-style JWT + mTLS',
    },
    {
      num: '03',
      title: 'Every Request Evaluated',
      body: 'The receiving sidecar verifies the token, runs it against OPA policy (time-of-day, geo, payload), checks the behavioral anomaly score, and consults the learned call-graph topology.',
      tag: 'Policy + Anomaly + Graph',
    },
    {
      num: '04',
      title: 'Decision in ≤15ms',
      body: 'Allow, flag, or block — with a human-readable reason logged to the audit trail. Blocked services have tokens auto-revoked. Dashboard updates in under 1 second.',
      tag: '≤15ms P95 • Real-time visibility',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 bg-[#F3F4F6]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">How It Works</span>
          <h2 className="text-4xl font-black text-[#111827] mt-3 mb-4">
            Zero trust in four steps.
          </h2>
          <p className="text-lg text-[#6B7280] max-w-xl mx-auto">
            From service startup to real-time enforcement — the entire flow runs transparently beside your existing code.
          </p>
        </div>

        {/* Step flow */}
        <div className="relative">
          {/* Connector line */}
          <div className="hidden lg:block absolute top-14 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-[#C41E3A]/20 via-[#C41E3A]/60 to-[#C41E3A]/20" />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map(({ num, title, body, tag }) => (
              <div key={num} className="relative">
                {/* Step number bubble */}
                <div className="w-12 h-12 rounded-full bg-[#C41E3A] text-white font-black text-sm flex items-center justify-center mx-auto mb-5 shadow-lg relative z-10">
                  {num}
                </div>
                <div className="rounded-2xl bg-white border border-gray-200 p-6 text-center hover:shadow-lg transition-shadow duration-300">
                  <h3 className="text-base font-bold text-[#111827] mb-3">{title}</h3>
                  <p className="text-sm text-[#6B7280] leading-relaxed mb-4">{body}</p>
                  <span className="inline-block text-xs font-semibold text-[#C41E3A] bg-[#C41E3A]/8 border border-[#C41E3A]/20 px-3 py-1 rounded-full font-mono">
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
