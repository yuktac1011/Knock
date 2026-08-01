'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';

const NAV_LINKS = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/incidents', label: 'Incidents' },
  { href: '/identity',  label: 'Identity' },
  { href: '/policies',  label: 'Policies' },
  { href: '/audit-log', label: 'Audit Log' },
  { href: '/playground',label: 'Playground' },
];

interface SidebarProps {
  health?: 'green' | 'yellow' | 'red';
  wsStatus?: 'mock' | 'connected' | 'connecting' | 'disconnected';
}

export function Sidebar({ health = 'yellow', wsStatus = 'mock' }: SidebarProps) {
  const pathname = usePathname();

  const HEALTH_COLOR = {
    green:  'bg-[#059669]',
    yellow: 'bg-[#D97706]',
    red:    'bg-[#C41E3A]',
  };

  const WS_LABEL = {
    mock:         { label: 'Mock Mode',    color: 'text-blue-400' },
    connected:    { label: 'Live',          color: 'text-emerald-400' },
    connecting:   { label: 'Connecting…',  color: 'text-amber-400' },
    disconnected: { label: 'Disconnected', color: 'text-red-400' },
  };

  const ws = WS_LABEL[wsStatus];

  return (
    <aside className="w-60 shrink-0 flex flex-col border-r border-[#2D3148] bg-[#0F1117] h-screen sticky top-0">
      {/* Brand logo */}
      <div className="px-5 py-5 border-b border-[#2D3148]">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="text-[#C41E3A] font-black text-xl tracking-tight group-hover:text-[#9F1239] transition-colors">NullTrust</span>
          <span className="text-[10px] font-bold text-gray-400 bg-[#252836] border border-[#2D3148] px-1.5 py-0.5 rounded">SOC</span>
        </Link>
        <p className="text-[10px] text-gray-500 mt-1 tracking-wider uppercase font-medium">Zero-Trust Control Plane</p>
      </div>

      {/* Mesh health indicator */}
      <div className="px-5 py-3 border-b border-[#2D3148] bg-[#1A1D27]/50">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400 font-medium">Mesh Health</span>
          <span className={clsx('flex items-center gap-1.5 font-medium', ws.color)}>
            <span className={clsx('w-2 h-2 rounded-full animate-live-blink', HEALTH_COLOR[health])} />
            {ws.label}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <ul className="space-y-1">
          {NAV_LINKS.map(({ href, label }) => {
            const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                    active
                      ? 'bg-[#C41E3A]/15 text-white border border-[#C41E3A]/30 font-semibold'
                      : 'text-gray-400 hover:text-white hover:bg-white/5',
                  )}
                >
                  <SidebarIcon name={label} active={active} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer link */}
      <div className="px-5 py-4 border-t border-[#2D3148] bg-[#0F1117]">
        <Link href="/" className="text-xs text-gray-400 hover:text-white transition-colors flex items-center gap-1.5">
          <span>←</span> Back to Landing Page
        </Link>
      </div>
    </aside>
  );
}

function SidebarIcon({ name, active }: { name: string; active: boolean }) {
  const color = active ? '#C41E3A' : '#6B7280';
  const ICONS: Record<string, React.ReactNode> = {
    'Overview': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
      </svg>
    ),
    'Incidents': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
    'Identity': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
      </svg>
    ),
    'Policies': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    'Audit Log': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
    'Playground': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  };
  return <>{ICONS[name] ?? null}</>;
}
