import Link from 'next/link';
import { Button } from '@/components/ui';

export function DashboardTeaser() {
  return (
    <section className="py-28 bg-white border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">Product Experience</span>
          <h2 className="text-h1 text-[#111827] mt-3 mb-4">
            Real-time visibility into every decision.
          </h2>
          <p className="text-lg text-[#6B7280]">
            See the service mesh graph update live as attacks are detected, blocked, and quarantined — all within 1 second of the event.
          </p>
        </div>

        {/* Dashboard Teaser Card */}
        <div className="relative rounded-2xl overflow-hidden border border-[#2D3148] shadow-2xl bg-[#0F1117]">
          {/* Header */}
          <div className="flex items-center gap-3 px-5 py-3.5 bg-[#0F1117] border-b border-[#2D3148]">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500/80" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <span className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <span className="text-xs text-gray-400 font-mono ml-2">nulltrust.local/dashboard</span>
            <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-live-blink" />
              Live Demo Mode
            </span>
          </div>

          {/* Body content */}
          <div className="p-6 grid grid-cols-3 gap-4 min-h-[320px]">
            <div className="col-span-3 grid grid-cols-4 gap-3">
              {[
                { label: 'P95 Latency',    value: '11.8ms', color: '#059669' },
                { label: 'Detection Rate', value: '94.2%', color: '#059669' },
                { label: 'Active Services',value: '5',      color: '#F9FAFB' },
                { label: 'Blocked Today',  value: '341',    color: '#C41E3A' },
              ].map(({ label, value, color }) => (
                <div key={label} className="rounded-xl bg-[#1A1D27] border border-[#2D3148] p-4">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mb-1">{label}</p>
                  <p className="text-2xl font-black tabular-nums tracking-tight" style={{ color }}>{value}</p>
                </div>
              ))}
            </div>

            {/* Mini graph representation */}
            <div className="col-span-2 rounded-xl bg-[#1A1D27] border border-[#2D3148] p-4 flex items-center justify-center relative overflow-hidden" style={{ minHeight: 180 }}>
              <MiniGraph />
              <div className="absolute top-3 left-4 text-xs text-gray-400 font-semibold">Live Traffic Graph</div>
            </div>

            {/* Mini decision feed */}
            <div className="rounded-xl bg-[#1A1D27] border border-[#2D3148] p-4">
              <p className="text-xs text-gray-400 font-semibold mb-3">Decision Feed</p>
              <div className="space-y-2">
                {[
                  { src: 'order',     tgt: 'payment', v: 'ALLOW',   ms: '5.2ms' },
                  { src: 'inventory', tgt: 'auth',    v: 'BLOCK',   ms: '13.1ms' },
                  { src: 'auth',      tgt: 'order',   v: 'ALLOW',   ms: '4.8ms' },
                  { src: 'payment',   tgt: 'notify',  v: 'FLAGGED', ms: '9.3ms' },
                ].map(({ src, tgt, v, ms }) => (
                  <div key={`${src}-${tgt}`} className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                        v === 'ALLOW' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40' :
                        v === 'BLOCK' ? 'bg-red-950/60 text-red-400 border border-red-800/40' :
                        'bg-amber-950/60 text-amber-400 border border-amber-800/40'
                      }`}>{v}</span>
                      <span className="text-[10px] text-gray-400 truncate">{src}→{tgt}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono ml-2">{ms}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Hover CTA Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] opacity-0 hover:opacity-100 transition-opacity duration-300">
            <Link href="/dashboard" id="dashboard-teaser-btn">
              <Button variant="primary" size="lg" className="shadow-2xl">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Open Live Dashboard
              </Button>
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-[#6B7280] font-medium mt-4">Hover over preview to launch the live SOC dashboard →</p>
      </div>
    </section>
  );
}

function MiniGraph() {
  const nodes = [
    { x: 50,  y: 45, label: 'auth',      color: '#059669' },
    { x: 160, y: 25, label: 'order',     color: '#059669' },
    { x: 260, y: 60, label: 'payment',   color: '#D97706' },
    { x: 150, y: 110, label: 'inventory', color: '#C41E3A' },
    { x: 290, y: 120, label: 'notify',   color: '#059669' },
  ];

  const edges = [
    { x1: 50, y1: 45, x2: 160, y2: 25, color: '#059669' },
    { x1: 160, y1: 25, x2: 260, y2: 60, color: '#059669' },
    { x1: 50, y1: 45, x2: 150, y2: 110, color: '#D97706', dash: true },
    { x1: 260, y1: 60, x2: 290, y2: 120, color: '#059669' },
    { x1: 150, y1: 110, x2: 50, y2: 45, color: '#C41E3A', dash: true },
  ];

  return (
    <svg viewBox="0 0 340 145" className="w-full h-auto max-h-36">
      {edges.map((e, i) => (
        <line key={i} x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
          stroke={e.color} strokeWidth="1.5"
          strokeDasharray={e.dash ? '4,3' : undefined}
          strokeOpacity={0.7}
        />
      ))}
      {nodes.map(n => (
        <g key={n.label}>
          <circle cx={n.x} cy={n.y} r="10" fill={n.color + '22'} stroke={n.color} strokeWidth="1.5" />
          <text x={n.x} y={n.y + 22} textAnchor="middle" fill="#9CA3AF" fontSize="8" fontFamily="Inter, sans-serif">{n.label}</text>
        </g>
      ))}
    </svg>
  );
}
