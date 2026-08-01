'use client';

import { Sidebar } from './Sidebar';
import { useState, useEffect, useCallback } from 'react';
import { soundEngine } from '@/lib/sound';

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const [timeString, setTimeString] = useState<string>('');
  const [cisoMode, setCisoMode]     = useState(false);
  const [muted, setMuted]           = useState(false);

  useEffect(() => {
    setTimeString(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setTimeString(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Expose ciso mode globally via a data attribute so all components can read it
  useEffect(() => {
    document.documentElement.dataset.cisoMode = String(cisoMode);
  }, [cisoMode]);

  const toggleMute = useCallback(() => {
    const next = !muted;
    setMuted(next);
    if (soundEngine) soundEngine.muted = next;
  }, [muted]);

  return (
    <div className="dark flex min-h-screen bg-[#0F1117] text-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        {title && (
          <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-3.5 border-b border-[#2D3148] bg-[#0F1117]/95 backdrop-blur-sm">
            <h1 className="text-sm font-bold text-white tracking-tight">{title}</h1>
            <div className="flex items-center gap-3">

              {/* CISO Mode Toggle */}
              <button
                id="ciso-mode-toggle"
                onClick={() => setCisoMode(p => !p)}
                title={cisoMode ? 'Switch to Technical Mode' : 'Switch to Plain-English (CISO) Mode'}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-bold tracking-widest uppercase transition-all duration-300 ${
                  cisoMode
                    ? 'bg-amber-500/20 border-amber-500/60 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                    : 'bg-[#1A1D27] border-[#2D3148] text-gray-500 hover:text-gray-300 hover:border-gray-500'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${cisoMode ? 'bg-amber-400' : 'bg-gray-600'}`} />
                CISO Mode
              </button>

              <span className="h-3 w-px bg-[#2D3148]" />

              {/* Sound Mute Toggle */}
              <button
                id="sound-mute-toggle"
                onClick={toggleMute}
                title={muted ? 'Unmute alerts' : 'Mute alerts'}
                className="text-gray-500 hover:text-gray-200 transition-colors p-1 rounded"
              >
                {muted ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M15.536 8.464a5 5 0 010 7.072M12 6v12m-3.536-9.536a5 5 0 000 7.072M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                )}
              </button>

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
