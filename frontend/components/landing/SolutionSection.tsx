export function SolutionSection() {
  const pillars = [
    {
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="#C41E3A" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
      title: 'Cryptographic Identity',
      subtitle: 'SPIFFE-style SVIDs + mTLS',
      points: [
        'Short-lived tokens (60s TTL) per service',
        'Service generates local keypair — registry holds public keys only',
        'Intent-bound claims: purpose, time window, origin service',
        '100% rejection of expired or replayed tokens',
      ],
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="#C41E3A" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      title: 'Contextual Policy Engine',
      subtitle: 'OPA/Rego + Ed25519-signed policies',
      points: [
        'Evaluates time-of-day, geo/IP origin, payload shape',
        'Every policy requires Ed25519 signature before activation',
        'Human-readable reason on every allow/block decision',
        'Dry-run simulation against historical traffic',
      ],
    },
    {
      icon: (
        <svg className="w-7 h-7" fill="none" stroke="#C41E3A" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      title: 'Graph-Based Detection',
      subtitle: 'Behavioral baselining + continuous trust scores',
      points: [
        'Per-service call-graph model learned from real traffic',
        'Flags structurally unreachable edges — not just payload anomalies',
        'Continuous trust score [0–1] decays on anomaly, recovers on clean traffic',
        'Auto-revocation for blast-radius containment',
      ],
    },
  ];

  return (
    <section id="solution" className="py-28 bg-white border-b border-[#E8E8E3]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20 max-w-3xl mx-auto">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">The Architecture Solution</span>
          <h2 className="text-h1 text-[#111111] mt-3 mb-5">
            Three layers of defense.<br />
            <span className="text-[#C41E3A]">Zero implicit trust.</span>
          </h2>
          <p className="text-lg text-[#6F6F6A] leading-relaxed">
            NullTrust stacks cryptographic identity, contextual policy, and graph-based behavioral detection
            into a lightweight sidecar proxy adding ≤15ms per hop.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {pillars.map(({ icon, title, subtitle, points }) => (
            <div
              key={title}
              className="group rounded-2xl border border-[#E8E8E3] bg-[#F7F7F4] p-8 hover:bg-white hover:border-[#C41E3A]/40 hover:shadow-md transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                <div className="w-13 h-13 rounded-xl bg-white border border-[#E8E8E3] flex items-center justify-center mb-6 shadow-sm">
                  {icon}
                </div>
                <h3 className="text-lg font-bold text-[#111111] mb-1">{title}</h3>
                <p className="text-xs font-semibold text-[#C41E3A] mb-5 font-mono">{subtitle}</p>
                <ul className="space-y-3">
                  {points.map(p => (
                    <li key={p} className="flex items-start gap-3 text-sm text-[#6F6F6A] leading-relaxed">
                      <svg className="w-4 h-4 shrink-0 mt-0.5 text-[#059669]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
