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
    green:  'bg-[#16A34A]',
    yellow: 'bg-[#CA8A04]',
    red:    'bg-[#EF4444]',
  };

  const WS_LABEL = {
    mock:         { label: 'Mock Mode',    color: 'text-blue-500' },
    connected:    { label: 'Live Stream', color: 'text-emerald-500' },
    connecting:   { label: 'Connecting…',  color: 'text-amber-500' },
    disconnected: { label: 'Disconnected', color: 'text-red-500' },
  };

  const ws = WS_LABEL[wsStatus];

  return (
    <aside className="w-64 shrink-0 flex flex-col border-r-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)] h-screen sticky top-0 rounded-none">
      {/* VoiceBox Archivo Black Brand logo */}
      <div className="px-6 py-6 border-b-2 border-[#0A0A0A] dark:border-[#262626]">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="font-display font-black text-2xl tracking-tighter uppercase text-[var(--nt-text)] group-hover:text-[#EF4444] transition-colors">
            NULLTRUST
          </span>
          <span className="text-[10px] font-extrabold text-[#FAFAFA] bg-[#0A0A0A] px-1.5 py-0.5 border border-[#0A0A0A] rounded-none">
            SOC
          </span>
        </Link>
        <p className="text-[10px] font-bold text-[var(--nt-text-muted)] mt-1 tracking-widest uppercase font-body">
          Zero-Trust Control Plane
        </p>
      </div>

      {/* Mesh health indicator */}
      <div className="px-6 py-3 border-b-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)]">
        <div className="flex items-center justify-between text-xs font-body">
          <span className="text-[var(--nt-text-muted)] uppercase tracking-wider font-extrabold text-[10px]">Mesh Status</span>
          <span className={clsx('flex items-center gap-1.5 font-bold text-xs', ws.color)}>
            <span className={clsx('w-2 h-2 rounded-none animate-live-blink', HEALTH_COLOR[health])} />
            {ws.label}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 overflow-y-auto">
        <ul className="space-y-1.5">
          {NAV_LINKS.map(({ href, label }) => {
            const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={clsx(
                    'flex items-center gap-3 px-4 py-3 rounded-none text-xs font-extrabold uppercase tracking-wider font-body transition-all duration-150 border-2',
                    active
                      ? 'bg-[#0A0A0A] text-[#FAFAFA] border-[#0A0A0A] border-l-4 border-l-[#EF4444]'
                      : 'text-[var(--nt-text)] border-transparent hover:border-[#0A0A0A] hover:bg-[var(--nt-surface)]',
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
      <div className="px-6 py-4 border-t-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-surface)]">
        <Link href="/" className="text-xs font-bold text-[var(--nt-text-muted)] hover:text-[#EF4444] transition-colors flex items-center gap-1.5 uppercase font-body">
          <span>←</span> Back to Landing Page
        </Link>
      </div>
    </aside>
  );
}

function SidebarIcon({ name, active }: { name: string; active: boolean }) {
  const color = active ? '#EF4444' : 'currentColor';
  const ICONS: Record<string, React.ReactNode> = {
    'Overview': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
      </svg>
    ),
    'Incidents': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
    'Identity': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
      </svg>
    ),
    'Policies': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    'Audit Log': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
    'Playground': (
      <svg className="w-4 h-4 shrink-0" fill="none" stroke={color} viewBox="0 0 24 24">
        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  };
  return <>{ICONS[name] ?? null}</>;
}
