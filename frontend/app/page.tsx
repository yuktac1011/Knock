import type { Metadata } from 'next';
import { LandingNav }          from '@/components/landing/LandingNav';
import { HeroSection }         from '@/components/landing/HeroSection';
import { ProblemSection }      from '@/components/landing/ProblemSection';
import { SolutionSection }     from '@/components/landing/SolutionSection';
import { HowItWorksSection }   from '@/components/landing/HowItWorksSection';
import { MetricsBadges }       from '@/components/landing/MetricsBadges';
import { ArchitectureSection } from '@/components/landing/ArchitectureSection';
import { DashboardTeaser }     from '@/components/landing/DashboardTeaser';
import { CTASection }          from '@/components/landing/CTASection';
import { LandingFooter }       from '@/components/landing/LandingFooter';

export const metadata: Metadata = {
  title: 'NullTrust — Zero-Trust Access Control for Decentralized APIs',
  description:
    'NullTrust enforces cryptographic identity on every service-to-service API call, detects lateral movement in real time, and gives your SOC team instant visibility — with ≤15ms overhead per hop.',
  keywords: ['zero-trust', 'microservices', 'API security', 'mTLS', 'lateral movement', 'SPIFFE', 'service mesh'],
  openGraph: {
    title: 'NullTrust — Zero-Trust Access Control',
    description: 'Cryptographic identity + contextual policy + graph-based detection. ≤15ms overhead per hop.',
    type: 'website',
  },
};

export default function LandingPage() {
  return (
    <>
      <LandingNav />
      <main>
        <HeroSection />
        <ProblemSection />
        <SolutionSection />
        <HowItWorksSection />
        <MetricsBadges />
        <ArchitectureSection />
        <DashboardTeaser />
        <CTASection />
      </main>
      <LandingFooter />
    </>
  );
}
