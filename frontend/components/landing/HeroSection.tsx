'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui';

export function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Animated mesh network background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;
    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const NODES = Array.from({ length: 26 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 2 + Math.random() * 2.5,
      color: Math.random() > 0.7 ? '#C41E3A' : Math.random() > 0.5 ? '#059669' : '#D97706',
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < NODES.length; i++) {
        for (let j = i + 1; j < NODES.length; j++) {
          const dx = NODES[i].x - NODES[j].x;
          const dy = NODES[i].y - NODES[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160) {
            ctx.beginPath();
            ctx.moveTo(NODES[i].x, NODES[i].y);
            ctx.lineTo(NODES[j].x, NODES[j].y);
            ctx.strokeStyle = `rgba(196,30,58,${0.07 * (1 - dist / 160)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      NODES.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.color + '25';
        ctx.fill();
        ctx.strokeStyle = n.color + '75';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width)  n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
      });

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-[#F7F7F4] pt-36 pb-24 border-b border-[#E8E8E3]">
      {/* Mesh Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#F7F7F4]/60 via-[#F7F7F4]/90 to-[#F7F7F4] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="max-w-3xl">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 mb-6 px-3.5 py-1.5 rounded-full bg-white border border-[#E8E8E3] shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C41E3A] animate-live-blink" />
            <span className="text-xs font-bold text-[#111111] tracking-wider uppercase">Zero-Trust Access Control</span>
          </div>

          {/* Mercury Display XL Headline */}
          <h1 className="text-display-xl text-[#111111] mb-6">
            Every request.<br />
            <span className="gradient-text">Verified.</span><br />
            No exceptions.
          </h1>

          {/* Supporting editorial body */}
          <p className="text-xl text-[#6F6F6A] leading-relaxed mb-10 max-w-2xl font-normal">
            NullTrust enforces <strong className="text-[#111111] font-semibold">cryptographic identity</strong> on every service-to-service API call,
            detects lateral movement in real time, and gives your SOC team instant visibility — with <strong className="text-[#111111] font-semibold">≤15ms overhead</strong> per hop.
          </p>

          {/* Mercury CTA Buttons */}
          <div className="flex flex-wrap gap-4 items-center">
            <Link href="/dashboard" id="hero-live-demo-btn">
              <Button variant="landing-primary" size="lg" className="shadow-md hover:shadow-lg hover:-translate-y-0.5">
                <svg className="w-5 h-5 text-[#C41E3A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                View Live Demo
              </Button>
            </Link>
            <a
              href="https://github.com/yuktac1011/Zero-Trust-Access-Control-for-Decentralized-APIs"
              target="_blank"
              rel="noopener noreferrer"
              id="hero-github-btn"
            >
              <Button variant="secondary" size="lg" className="hover:border-[#111111]">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                View on GitHub
              </Button>
            </a>
          </div>

          {/* Key metrics strip on crisp white surface */}
          <div className="flex flex-wrap gap-10 mt-16 pt-10 border-t border-[#E8E8E3]">
            {[
              { value: '≤15ms', label: 'Proxy overhead (P95)' },
              { value: '>90%',  label: 'Lateral movement detection' },
              { value: '100%',  label: 'Token replay rejection' },
              { value: '<10s',   label: 'Service onboarding time' },
            ].map(({ value, label }) => (
              <div key={label} className="bg-white border border-[#E8E8E3] rounded-xl px-5 py-3.5 shadow-sm">
                <p className="text-2xl font-black text-[#111111] tabular-nums tracking-tight">{value}</p>
                <p className="text-xs text-[#6F6F6A] font-medium mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
