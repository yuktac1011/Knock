// ── GSAP + ScrollTrigger — SSR-safe registration ──
// Import this once in any component that uses GSAP ScrollTrigger.
// Safe to import multiple times — GSAP handles duplicate plugin registration.

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
