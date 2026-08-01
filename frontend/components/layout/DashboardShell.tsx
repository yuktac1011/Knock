'use client';

import { Sidebar } from './Sidebar';
import { useState, useEffect, createContext, useContext } from 'react';
import { sounds } from '@/lib/audio';
import { clsx } from 'clsx';

interface DashboardContextType {
  cisoMode: boolean;
  setCisoMode: (val: boolean) => void;
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  selectedIncidentForReplay: string | null;
  setSelectedIncidentForReplay: (id: string | null) => void;
}

const DashboardContext = createContext<DashboardContextType>({
  cisoMode: false,
  setCisoMode: () => {},
  soundEnabled: true,
  setSoundEnabled: () => {},
  selectedIncidentForReplay: null,
  setSelectedIncidentForReplay: () => {},
});

export const useDashboardControl = () => useContext(DashboardContext);

interface DashboardShellProps {
  children: React.ReactNode;
  title?: string;
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const [timeString, setTimeString] = useState<string>('');
  const [cisoMode, setCisoMode] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [selectedIncidentForReplay, setSelectedIncidentForReplay] = useState<string | null>(null);

  useEffect(() => {
    setTimeString(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setTimeString(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const setSoundEnabled = (val: boolean) => {
    setSoundEnabledState(val);
    sounds.setEnabled(val);
  };

  return (
    <DashboardContext.Provider
      value={{
        cisoMode, setCisoMode,
        soundEnabled, setSoundEnabled,
        selectedIncidentForReplay, setSelectedIncidentForReplay,
      }}
    >
      <div className="dark flex min-h-screen bg-[var(--nt-bg)] text-[var(--nt-text)] rounded-none">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top bar (VoiceBox Magazine Control Room Header) */}
          {title && (
            <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-3 border-b-2 border-[#0A0A0A] dark:border-[#262626] bg-[var(--nt-bg)]/95 backdrop-blur-sm">
              <div>
                <h1 className="text-base font-extrabold uppercase tracking-wider font-display text-[var(--nt-text)]">
                  {title}
                </h1>
                <p className="text-[10px] text-[var(--nt-text-muted)] uppercase tracking-widest font-body">
                  SOC Control Room Monitor
                </p>
              </div>

              {/* Controls: CISO Mode Toggle + Sound Toggle + Time */}
              <div className="flex items-center gap-4">
                {/* CISO Mode Toggle Switch */}
                <button
                  id="ciso-mode-toggle"
                  onClick={() => setCisoMode(!cisoMode)}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-1 border-2 transition-all font-body text-xs font-extrabold uppercase tracking-wider',
                    cisoMode
                      ? 'bg-[#EF4444] text-[#FAFAFA] border-[#EF4444]'
                      : 'bg-[#FAFAFA] dark:bg-[#141414] text-[#0A0A0A] dark:text-[#FAFAFA] border-[#0A0A0A] dark:border-[#262626]',
                  )}
                >
                  <span className="text-sm">👔</span>
                  <span>{cisoMode ? 'CISO Mode: ON' : 'CISO Mode: OFF'}</span>
                </button>

                {/* Web Audio Mute/Unmute Toggle */}
                <button
                  id="audio-mute-toggle"
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={clsx(
                    'flex items-center gap-1.5 px-2.5 py-1 border-2 font-body text-xs font-bold uppercase tracking-wider transition-colors',
                    soundEnabled
                      ? 'border-[#0A0A0A] dark:border-[#262626] text-[var(--nt-text)] bg-[var(--nt-surface)]'
                      : 'border-[#EF4444] text-[#EF4444] bg-[#FEF2F2] dark:bg-red-950/30',
                  )}
                  title={soundEnabled ? 'Web Audio Alarms Enabled' : 'Web Audio Alarms Muted'}
                >
                  <span>{soundEnabled ? '🔊' : '🔇'}</span>
                  <span className="hidden sm:inline">{soundEnabled ? 'AUDIO ON' : 'MUTED'}</span>
                </button>

                <span className="h-4 w-0.5 bg-[#0A0A0A] dark:bg-[#262626]" />

                <time className="text-xs text-[var(--nt-text-muted)] font-mono min-w-[75px] inline-block text-right">
                  {timeString}
                </time>
              </div>
            </header>
          )}

          {/* Active CISO Banner Callout when enabled */}
          {cisoMode && (
            <div className="bg-[#EF4444] text-[#FAFAFA] px-6 py-2 border-b-2 border-[#0A0A0A] flex items-center justify-between text-xs font-body font-bold uppercase tracking-wider">
              <span>👔 "Explain Like I'm the CISO" Mode Active — Technical log entries transformed into executive summaries</span>
              <button onClick={() => setCisoMode(false)} className="underline hover:text-black">Switch back to SOC Mode</button>
            </div>
          )}

          <main className="flex-1 p-6 overflow-auto">{children}</main>
        </div>
      </div>
    </DashboardContext.Provider>
  );
}
