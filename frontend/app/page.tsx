'use client';

import { LandingNav } from '@/components/layout/LandingNav';
import { HeroSection } from '@/components/landing/HeroSection';
import { ProblemSection } from '@/components/landing/ProblemSection';
import { SolutionSection } from '@/components/landing/SolutionSection';
import { PivotSection } from '@/components/landing/PivotSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { ArchitectureSection } from '@/components/landing/ArchitectureSection';
import { MetricsBadges } from '@/components/landing/MetricsBadges';
import { DashboardTeaser } from '@/components/landing/DashboardTeaser';
import { CTASection } from '@/components/landing/CTASection';
import { LandingFooter } from '@/components/layout/LandingFooter';

export default function LandingPage() {
  return (
    <div className="bg-[#0A0A0A] text-[#FAFAFA] min-h-screen selection:bg-[#EF4444] selection:text-[#FAFAFA]">
      <LandingNav />
      <main>
        <HeroSection />
        <ProblemSection />
        <SolutionSection />
        <PivotSection />
        <HowItWorksSection />
        <ArchitectureSection />
        <MetricsBadges />
        <DashboardTeaser />
        <CTASection />
      </main>
      <LandingFooter />
    </div>
  );
}
