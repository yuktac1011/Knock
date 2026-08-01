'use client';

import { useEffect, useRef, useState } from 'react';

interface Metric {
  value: string;
  label: string;
  description: string;
  color: string;
}

const METRICS: Metric[] = [
  { value: '≤15ms',  label: 'Proxy Overhead (P95)', description: 'Per-hop latency under adversarial load (50–1000 RPS), cache-hit and cache-miss paths measured separately', color: '#059669' },
  { value: '>90%',   label: 'Detection Rate', description: 'Lateral movement attacks detected on simulated scenarios including graph-based topology violations', color: '#C41E3A' },
  { value: '100%',   label: 'Token Robustness', description: 'Rejection rate of expired, replayed, or malformed tokens — zero false negatives on adversarial inputs', color: '#C41E3A' },
  { value: '<5%',    label: 'False Positive Rate', description: 'Block decisions on legitimate baseline traffic — tuned to minimize operational noise', color: '#D97706' },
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
    <section id="metrics" className="py-20 bg-white border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-12">
          <span className="text-xs font-bold tracking-widest uppercase text-[#C41E3A]">Evaluation Metrics</span>
          <h2 className="text-3xl font-black text-[#111827] mt-3">
            Numbers that matter to judges.
          </h2>
        </div>

        <div ref={ref} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {METRICS.map(({ value, label, description, color }, i) => (
            <div
              key={label}
              className="rounded-2xl border border-gray-200 bg-white p-6 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              style={{
                animationDelay: `${i * 100}ms`,
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(16px)',
                transition: `opacity 0.5s ease ${i * 100}ms, transform 0.5s ease ${i * 100}ms`,
              }}
            >
              {/* Badge dot */}
              <div className="w-3 h-3 rounded-full mx-auto mb-4" style={{ backgroundColor: color }} />

              <p className="text-4xl font-black mb-2" style={{ color }}>{value}</p>
              <p className="text-sm font-bold text-[#111827] mb-3">{label}</p>
              <p className="text-xs text-[#6B7280] leading-relaxed">{description}</p>
            </div>
          ))}
        </div>

        {/* Differentiators row */}
        <div className="mt-16 rounded-2xl bg-[#F3F4F6] border border-gray-200 p-8">
          <p className="text-center text-sm font-bold text-[#6B7280] uppercase tracking-wider mb-6">Key Differentiators</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-center">
            {[
              { icon: '🔑', text: 'De-privileged identity registry\n(inspired by Mazu model)' },
              { icon: '📊', text: 'Continuous trust score\n(not binary trust state)' },
              { icon: '🔏', text: 'Ed25519-signed policies\n(asymmetric, not shared-secret)' },
              { icon: '🗺️', text: 'Graph-based lateral\nmovement detection' },
            ].map(({ icon, text }) => (
              <div key={text} className="p-4 rounded-xl bg-white border border-gray-100">
                <p className="text-2xl mb-2">{icon}</p>
                <p className="text-xs text-[#6B7280] whitespace-pre-line font-medium">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
