'use client';

import { Sidebar } from './Sidebar';

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  return (
    <div className="dark flex min-h-screen bg-[#0F1117]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        {title && (
          <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b border-[#2D3148] bg-[#0F1117]/95 backdrop-blur-sm">
            <h1 className="text-base font-semibold text-white">{title}</h1>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs text-blue-400">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-live-blink" />
                Mock Mode Active
              </span>
              <time className="text-xs text-gray-500">
                {new Date().toLocaleTimeString()}
              </time>
            </div>
          </header>
        )}
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
