'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui';

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <nav className={clsx(
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled
        ? 'glass-nav shadow-sm border-b border-[#E5E7EB]'
        : 'bg-transparent'
    )}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="font-black text-2xl text-[#C41E3A] tracking-tight group-hover:text-[#9F1239] transition-colors">NullTrust</span>
          <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider bg-[#C41E3A]/8 text-[#C41E3A] px-2 py-0.5 rounded-full border border-[#C41E3A]/20">
            Zero-Trust API Security
          </span>
        </Link>

        {/* Links (Editorial horizontal spacing) */}
        <div className="hidden md:flex items-center gap-9 text-sm font-medium text-[#6B7280]">
          <a href="#problem" className="hover:text-[#111827] transition-colors">Problem</a>
          <a href="#solution" className="hover:text-[#111827] transition-colors">Solution</a>
          <a href="#how-it-works" className="hover:text-[#111827] transition-colors">How it Works</a>
          <a href="#architecture" className="hover:text-[#111827] transition-colors">Architecture</a>
          <a href="#metrics" className="hover:text-[#111827] transition-colors">Metrics</a>
        </div>

        {/* CTAs */}
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center text-sm font-semibold text-[#6B7280] hover:text-[#111827] transition-colors px-3 py-2"
          >
            Dashboard
          </Link>
          <Link href="/dashboard">
            <Button variant="primary" size="sm">
              Live Demo →
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
