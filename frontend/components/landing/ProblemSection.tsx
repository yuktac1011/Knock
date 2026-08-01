export function ProblemSection() {
  return (
    <section id="problem" className="py-28 bg-[#F7F7F4] border-b border-[#E8E8E3]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-20 max-w-3xl mx-auto">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">The Security Problem</span>
          <h2 className="text-h1 text-[#111111] mt-3 mb-5">
            Perimeter security stops at the edge.<br />
            <span className="text-[#C41E3A]">Attackers pivot internally.</span>
          </h2>
          <p className="text-lg text-[#6F6F6A] leading-relaxed font-normal">
            Once a single edge service is compromised in a microservices environment,
            lateral movement is trivially easy — internal APIs implicitly trust each other.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Attack path diagram - Crisp white Mercury card */}
          <div className="rounded-2xl bg-white border border-[#E8E8E3] p-8 shadow-sm">
            <p className="text-xs font-bold text-[#C41E3A] uppercase tracking-wider mb-6">Unprotected Service Mesh — Attack Flow</p>
            <div className="space-y-4">
              {[
                { step: '1', node: 'Edge Service', desc: 'Attacker compromises a single exposed service', color: 'bg-red-50 border-red-200 text-red-900', arrow: true },
                { step: '2', node: 'Auth Service', desc: 'Pivots freely — internal traffic is implicitly trusted', color: 'bg-amber-50 border-amber-200 text-amber-900', arrow: true },
                { step: '3', node: 'Payment Service', desc: 'No verification. No logging. Free lateral movement.', color: 'bg-red-50 border-red-200 text-red-900', arrow: true },
                { step: '4', node: 'Database', desc: 'Exfiltrates data — attack undetected for days', color: 'bg-red-100 border-red-300 text-red-950', arrow: false },
              ].map(({ step, node, desc, color, arrow }) => (
                <div key={step}>
                  <div className={`flex items-center gap-4 p-4 rounded-xl border ${color}`}>
                    <span className="w-7 h-7 rounded-full bg-white/90 flex items-center justify-center text-xs font-black shrink-0">{step}</span>
                    <div>
                      <p className="font-bold text-sm">{node}</p>
                      <p className="text-xs opacity-90 mt-0.5">{desc}</p>
                    </div>
                  </div>
                  {arrow && (
                    <div className="flex justify-center my-1 text-red-400 text-base">↓</div>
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
                <span className="text-2xl shrink-0 p-2.5 rounded-xl bg-white border border-[#E8E8E3] shadow-sm">{icon}</span>
                <div>
                  <h3 className="text-base font-bold text-[#111111] mb-1">{title}</h3>
                  <p className="text-sm text-[#6F6F6A] leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
