'use client';

import { useEffect, useRef, useState } from 'react';

interface Metric {
  value: string;
  label: string;
  description: string;
  color: string;
}

const METRICS: Metric[] = [
  { value: '≤15ms',  label: 'Proxy Overhead (P95)', description: 'Per-hop latency under adversarial load (50–1000 RPS), cache-hit vs miss measured separately', color: '#059669' },
  { value: '>90%',   label: 'Detection Rate', description: 'Lateral movement attacks detected on simulated scenarios including graph topology violations', color: '#C41E3A' },
  { value: '100%',   label: 'Token Robustness', description: 'Rejection rate of expired, replayed, or malformed tokens — zero false negatives', color: '#C41E3A' },
  { value: '<5%',    label: 'False Positive Rate', description: 'Block decisions on legitimate baseline traffic — tuned to minimize operational noise', color: '#B7791F' },
];

export function MetricsBadges() {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.3 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="metrics" className="py-28 bg-white border-b border-[#E8E8E3]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">Evaluation Criteria</span>
          <h2 className="text-h1 text-[#111111] mt-3">
            Numbers that matter.
          </h2>
        </div>

        <div ref={ref} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {METRICS.map(({ value, label, description, color }, i) => (
            <div
              key={label}
              className="rounded-2xl border border-[#E8E8E3] bg-[#F7F7F4] p-7 text-center hover:bg-white hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(16px)',
                transition: `opacity 0.5s ease ${i * 100}ms, transform 0.5s ease ${i * 100}ms`,
              }}
            >
              <div className="w-2.5 h-2.5 rounded-full mx-auto mb-4" style={{ backgroundColor: color }} />
              <p className="text-4xl font-black mb-2 tracking-tight tabular-nums" style={{ color }}>{value}</p>
              <p className="text-sm font-bold text-[#111111] mb-2">{label}</p>
              <p className="text-xs text-[#6F6F6A] leading-relaxed">{description}</p>
            </div>
          ))}
        </div>

        {/* Differentiators row */}
        <div className="mt-16 rounded-2xl bg-[#F7F7F4] border border-[#E8E8E3] p-8">
          <p className="text-center text-xs font-bold text-[#6F6F6A] uppercase tracking-wider mb-6">Key Technical Differentiators</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            {[
              { icon: '🔑', text: 'De-privileged identity registry\n(inspired by Mazu model)' },
              { icon: '📊', text: 'Continuous trust score\n(not binary trust state)' },
              { icon: '🔏', text: 'Ed25519-signed policies\n(asymmetric, not shared-secret)' },
              { icon: '🗺️', text: 'Graph-based lateral\nmovement detection' },
            ].map(({ icon, text }) => (
              <div key={text} className="p-4 rounded-xl bg-white border border-[#E8E8E3] shadow-sm">
                <p className="text-2xl mb-2">{icon}</p>
                <p className="text-xs text-[#6F6F6A] whitespace-pre-line font-medium leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
