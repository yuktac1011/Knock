'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

// ── CISO Mode Context ──
// Provides a global toggle between technical jargon and plain-English explanations.
// Also provides global sound mute state.

interface CisoContextValue {
  cisoMode: boolean;
  toggleCisoMode: () => void;
  muted: boolean;
  toggleMute: () => void;
}

const CisoContext = createContext<CisoContextValue>({
  cisoMode: false,
  toggleCisoMode: () => {},
  muted: false,
  toggleMute: () => {},
});

export function CisoProvider({ children }: { children: ReactNode }) {
  const [cisoMode, setCisoMode] = useState(false);
  const [muted, setMuted]       = useState(false);

  const toggleCisoMode = useCallback(() => setCisoMode(p => !p), []);
  const toggleMute     = useCallback(() => setMuted(p => !p), []);

  return (
    <CisoContext.Provider value={{ cisoMode, toggleCisoMode, muted, toggleMute }}>
      {children}
    </CisoContext.Provider>
  );
}

export function useCiso() {
  return useContext(CisoContext);
}
