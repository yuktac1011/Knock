import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    template: '%s | NullTrust Dashboard',
    default: 'NullTrust Dashboard',
  },
  description: 'NullTrust Zero-Trust SOC Dashboard — live service mesh visibility, incident timeline, and attack playground.',
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
