export function ProblemSection() {
  return (
    <section id="problem" className="py-24 bg-[#F3F4F6]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">The Problem</span>
          <h2 className="text-4xl font-black text-[#111827] mt-3 mb-4">
            Perimeter security stops at the edge.
            <br />
            <span className="text-[#C41E3A]">Attackers don't.</span>
          </h2>
          <p className="text-lg text-[#6B7280] max-w-2xl mx-auto">
            Once a single edge service is compromised in a microservices environment,
            lateral movement is trivially easy — internal APIs implicitly trust each other.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Attack path diagram */}
          <div className="rounded-2xl bg-white border border-gray-200 p-8 shadow-sm">
            <p className="text-xs font-semibold text-[#C41E3A] uppercase tracking-wider mb-6">Attack Path — Without Zero Trust</p>
            <div className="space-y-4">
              {[
                { step: '1', node: 'Edge Service', desc: 'Attacker compromises a single exposed service', color: 'bg-red-100 border-red-200 text-red-800', arrow: true },
                { step: '2', node: 'Auth Service', desc: 'Pivots freely — internal traffic is implicitly trusted', color: 'bg-orange-100 border-orange-200 text-orange-800', arrow: true },
                { step: '3', node: 'Payment Service', desc: 'No verification. No logging. Free lateral movement.', color: 'bg-red-100 border-red-200 text-red-800', arrow: true },
                { step: '4', node: 'Database', desc: 'Exfiltrates data — attack undetected for days', color: 'bg-red-200 border-red-300 text-red-900', arrow: false },
              ].map(({ step, node, desc, color, arrow }) => (
                <div key={step}>
                  <div className={`flex items-center gap-4 p-4 rounded-xl border ${color}`}>
                    <span className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center text-sm font-black shrink-0">{step}</span>
                    <div>
                      <p className="font-semibold text-sm">{node}</p>
                      <p className="text-xs opacity-80">{desc}</p>
                    </div>
                  </div>
                  {arrow && (
                    <div className="flex justify-center my-1 text-red-400 text-xl">↓</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Problem bullets */}
          <div className="space-y-8">
            {[
              {
                icon: '🔓',
                title: 'Implicit internal trust',
                body: 'Most microservice architectures assume any service inside the network is trustworthy. One breach = unlimited internal access.',
              },
              {
                icon: '🕵️',
                title: 'Zero lateral movement visibility',
                body: 'Standard API gateways only see inbound traffic. Internal service-to-service calls happen invisibly, with no audit trail.',
              },
              {
                icon: '⏱️',
                title: 'Days-to-detect detection lag',
                body: 'The average breach dwell time is 204 days. Without real-time behavioral analysis, attackers operate freely.',
              },
              {
                icon: '🔑',
                title: 'Static, over-privileged credentials',
                body: 'Long-lived tokens and shared secrets mean that once stolen, credentials remain valid indefinitely.',
              },
            ].map(({ icon, title, body }) => (
              <div key={title} className="flex gap-5">
                <span className="text-3xl shrink-0">{icon}</span>
                <div>
                  <h3 className="text-base font-bold text-[#111827] mb-1">{title}</h3>
                  <p className="text-sm text-[#6B7280] leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
