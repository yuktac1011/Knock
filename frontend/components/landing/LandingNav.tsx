'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { clsx } from 'clsx';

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
        ? 'bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-100'
        : 'bg-transparent'
    )}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="font-black text-2xl text-[#C41E3A] tracking-tight">NullTrust</span>
          <span className="hidden sm:inline text-xs font-medium bg-[#C41E3A]/10 text-[#C41E3A] px-2 py-0.5 rounded-full border border-[#C41E3A]/20">
            Zero-Trust
          </span>
        </Link>

        {/* Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#6B7280]">
          <a href="#problem" className="hover:text-[#111827] transition-colors">Problem</a>
          <a href="#solution" className="hover:text-[#111827] transition-colors">Solution</a>
          <a href="#how-it-works" className="hover:text-[#111827] transition-colors">How it Works</a>
          <a href="#architecture" className="hover:text-[#111827] transition-colors">Architecture</a>
        </div>

        {/* CTAs */}
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#6B7280] hover:text-[#111827] transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C41E3A] text-white text-sm font-semibold hover:bg-[#9F1239] transition-colors shadow-sm"
          >
            Live Demo
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </nav>
  );
}
