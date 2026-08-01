'use client';

import { Sidebar } from './Sidebar';
import { useState, useEffect } from 'react';

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const [timeString, setTimeString] = useState<string>('');

  useEffect(() => {
    setTimeString(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setTimeString(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dark flex min-h-screen bg-[#0F1117] text-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (Mercury compact header rule) */}
        {title && (
          <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-3.5 border-b border-[#2D3148] bg-[#0F1117]/95 backdrop-blur-sm">
            <h1 className="text-sm font-bold text-white tracking-tight">{title}</h1>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-xs text-blue-400 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-live-blink" />
                Mock Mode
              </span>
              <span className="h-3 w-px bg-[#2D3148]" />
              <time className="text-xs text-gray-400 font-mono min-w-[75px] inline-block text-right">
                {timeString}
              </time>
            </div>
          </header>
        )}
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
