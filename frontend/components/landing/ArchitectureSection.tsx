export function ArchitectureSection() {
  return (
    <section id="architecture" className="py-24 bg-[#F3F4F6]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-14">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">Architecture</span>
          <h2 className="text-4xl font-black text-[#111827] mt-3 mb-4">
            Built to scale. Designed to fail-safe.
          </h2>
          <p className="text-lg text-[#6B7280] max-w-2xl mx-auto">
            Sidecar-based data plane decoupled from the control plane — the proxy enforces policy
            even when the control plane is unreachable.
          </p>
        </div>

        {/* SVG Architecture Diagram */}
        <div className="rounded-2xl bg-white border border-gray-200 p-8 shadow-sm overflow-x-auto">
          <svg viewBox="0 0 900 420" className="w-full max-w-4xl mx-auto" aria-label="NullTrust architecture diagram">
            <defs>
              <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#9CA3AF" />
              </marker>
              <marker id="arrow-red" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L8,3 z" fill="#C41E3A" />
              </marker>
            </defs>

            {/* Data Plane label */}
            <rect x="20" y="20" width="550" height="380" rx="16" fill="#F9FAFB" stroke="#E5E7EB" strokeWidth="1.5" strokeDasharray="6,4" />
            <text x="36" y="44" fill="#9CA3AF" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif" letterSpacing="1">DATA PLANE</text>

            {/* Control Plane label */}
            <rect x="600" y="20" width="280" height="380" rx="16" fill="#FFF5F5" stroke="#FCA5A5" strokeWidth="1.5" strokeDasharray="6,4" />
            <text x="616" y="44" fill="#C41E3A" fontSize="11" fontWeight="600" fontFamily="Inter, sans-serif" letterSpacing="1">CONTROL PLANE</text>

            {/* Service A */}
            <rect x="50" y="130" width="120" height="56" rx="10" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
            <text x="110" y="158" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">Service A</text>
            <text x="110" y="174" textAnchor="middle" fill="#93C5FD" fontSize="9" fontFamily="Inter, sans-serif">order-svc</text>

            {/* Sidecar A */}
            <rect x="200" y="130" width="100" height="56" rx="10" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.5" />
            <text x="250" y="152" textAnchor="middle" fill="#16A34A" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">Sidecar A</text>
            <text x="250" y="168" textAnchor="middle" fill="#86EFAC" fontSize="9" fontFamily="Inter, sans-serif">Go proxy</text>
            <text x="250" y="180" textAnchor="middle" fill="#86EFAC" fontSize="8" fontFamily="Inter, sans-serif">mTLS + token</text>

            {/* Service B */}
            <rect x="50" y="260" width="120" height="56" rx="10" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
            <text x="110" y="288" textAnchor="middle" fill="#1D4ED8" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">Service B</text>
            <text x="110" y="304" textAnchor="middle" fill="#93C5FD" fontSize="9" fontFamily="Inter, sans-serif">payment-svc</text>

            {/* Sidecar B */}
            <rect x="200" y="260" width="100" height="56" rx="10" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.5" />
            <text x="250" y="282" textAnchor="middle" fill="#16A34A" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">Sidecar B</text>
            <text x="250" y="298" textAnchor="middle" fill="#86EFAC" fontSize="9" fontFamily="Inter, sans-serif">Go proxy</text>
            <text x="250" y="310" textAnchor="middle" fill="#86EFAC" fontSize="8" fontFamily="Inter, sans-serif">verify + cache</text>

            {/* Event Bus */}
            <rect x="340" y="190" width="130" height="50" rx="10" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="1.5" />
            <text x="405" y="212" textAnchor="middle" fill="#D97706" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">Event Bus</text>
            <text x="405" y="228" textAnchor="middle" fill="#FCD34D" fontSize="9" fontFamily="Inter, sans-serif">Redis Streams</text>

            {/* Identity Registry */}
            <rect x="620" y="70" width="220" height="56" rx="10" fill="#FFF1F2" stroke="#FCA5A5" strokeWidth="1.5" />
            <text x="730" y="93" textAnchor="middle" fill="#C41E3A" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">Identity Registry</text>
            <text x="730" y="110" textAnchor="middle" fill="#FCA5A5" fontSize="9" fontFamily="Inter, sans-serif">SVID issuance · public keys only</text>

            {/* Policy Engine */}
            <rect x="620" y="160" width="220" height="56" rx="10" fill="#FFF1F2" stroke="#FCA5A5" strokeWidth="1.5" />
            <text x="730" y="183" textAnchor="middle" fill="#C41E3A" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">Policy Engine</text>
            <text x="730" y="200" textAnchor="middle" fill="#FCA5A5" fontSize="9" fontFamily="Inter, sans-serif">OPA/Rego · Ed25519-signed</text>

            {/* Behavioral Service */}
            <rect x="620" y="250" width="220" height="56" rx="10" fill="#FFF1F2" stroke="#FCA5A5" strokeWidth="1.5" />
            <text x="730" y="273" textAnchor="middle" fill="#C41E3A" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">Behavioral Baseline</text>
            <text x="730" y="290" textAnchor="middle" fill="#FCA5A5" fontSize="9" fontFamily="Inter, sans-serif">Anomaly · Graph · Trust score</text>

            {/* Web Dashboard */}
            <rect x="620" y="340" width="220" height="44" rx="10" fill="#F0FDF4" stroke="#86EFAC" strokeWidth="1.5" />
            <text x="730" y="358" textAnchor="middle" fill="#16A34A" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">Web Dashboard + Mobile</text>
            <text x="730" y="373" textAnchor="middle" fill="#86EFAC" fontSize="9" fontFamily="Inter, sans-serif">React · WebSocket · REST</text>

            {/* Arrows: Svc A → Sidecar A */}
            <line x1="170" y1="158" x2="198" y2="158" stroke="#9CA3AF" strokeWidth="1.5" markerEnd="url(#arrow)" />
            {/* Svc B → Sidecar B */}
            <line x1="170" y1="288" x2="198" y2="288" stroke="#9CA3AF" strokeWidth="1.5" markerEnd="url(#arrow)" />
            {/* Sidecar A → Sidecar B (mTLS) */}
            <line x1="250" y1="186" x2="250" y2="258" stroke="#C41E3A" strokeWidth="1.5" markerEnd="url(#arrow-red)" strokeDasharray="4,2" />
            {/* Sidecar → Event Bus */}
            <line x1="300" y1="215" x2="338" y2="215" stroke="#D97706" strokeWidth="1.5" markerEnd="url(#arrow)" />
            {/* Event Bus → Control Plane */}
            <line x1="470" y1="215" x2="618" y2="215" stroke="#D97706" strokeWidth="1.5" strokeDasharray="4,2" markerEnd="url(#arrow)" />
            {/* Sidecar → Identity Registry (gRPC) */}
            <path d="M300,150 Q560,100 618,98" fill="none" stroke="#C41E3A" strokeWidth="1.2" strokeDasharray="3,3" markerEnd="url(#arrow-red)" />
          </svg>

          <div className="mt-6 flex flex-wrap justify-center gap-6 text-xs text-[#6B7280]">
            {[
              { color: '#C41E3A', label: 'mTLS + Token verification' },
              { color: '#D97706', label: 'Event stream (Redis Streams)' },
              { color: '#059669', label: 'Control-plane services (Python FastAPI)' },
              { color: '#1D4ED8', label: 'Microservices (your code)' },
            ].map(({ color, label }) => (
              <span key={label} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
