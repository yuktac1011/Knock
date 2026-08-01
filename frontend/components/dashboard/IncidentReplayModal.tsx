'use client';

// ── IncidentReplayModal ──
// Cinematic attack path replay: when user clicks an incident, a full-screen modal
// shows the mesh graph with attack path animating node-by-node like an ECG catching
// an arrhythmia — a signal propagating through the network.

import { useEffect, useRef, useState, useCallback } from 'react';
import { Incident, TrafficGraphData, TrustState } from '@/lib/types';
import { generateGraphData, DEMO_SERVICES } from '@/lib/mock-data';
import { playSound } from '@/lib/sound';

interface IncidentReplayModalProps {
  incident: Incident | null;
  open: boolean;
  onClose: () => void;
  cisoMode?: boolean;
}

const STATE_COLORS: Record<TrustState, string> = {
  trusted:     '#059669',
  flagged:     '#D97706',
  blocked:     '#C41E3A',
  quarantined: '#7C3AED',
};

type NodePhase = 'idle' | 'active' | 'compromised' | 'blocked';

interface ReplayNode {
  id: string;
  name: string;
  x: number;
  y: number;
  trustState: TrustState;
  phase: NodePhase;
  glowIntensity: number;
}

interface ReplayEdge {
  source: string;
  target: string;
  isAttackEdge: boolean;
  animProgress: number; // 0..1 — how far the "pulse" has traveled
  lit: boolean;
}

// Arrange nodes in a rough circle for clarity in the modal
const NODE_POSITIONS: Record<string, { x: number; y: number }> = {
  'auth-svc':         { x: 0.50, y: 0.15 },
  'order-svc':        { x: 0.20, y: 0.45 },
  'payment-svc':      { x: 0.50, y: 0.75 },
  'inventory-svc':    { x: 0.80, y: 0.45 },
  'notification-svc': { x: 0.50, y: 0.45 },
};

export function IncidentReplayModal({ incident, open, onClose, cisoMode = false }: IncidentReplayModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [stepLabel, setStepLabel] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const nodesRef = useRef<ReplayNode[]>([]);
  const edgesRef = useRef<ReplayEdge[]>([]);
  const timeRef  = useRef(0);

  // Build replay graph from incident + base graph
  const buildGraph = useCallback((canvas: HTMLCanvasElement) => {
    const W = canvas.width, H = canvas.height;
    const graph: TrafficGraphData = generateGraphData();

    nodesRef.current = DEMO_SERVICES.map(svc => ({
      id: svc.id,
      name: svc.name,
      x: (NODE_POSITIONS[svc.id]?.x ?? 0.5) * W,
      y: (NODE_POSITIONS[svc.id]?.y ?? 0.5) * H,
      trustState: svc.trustState,
      phase: 'idle' as NodePhase,
      glowIntensity: 0,
    }));

    edgesRef.current = graph.links.map(l => ({
      source: l.source as string,
      target: l.target as string,
      isAttackEdge: false,
      animProgress: 0,
      lit: false,
    }));

    // Mark attack edges
    if (incident?.attackPath && incident.attackPath.length >= 2) {
      for (let i = 0; i < incident.attackPath.length - 1; i++) {
        const s = incident.attackPath[i];
        const t = incident.attackPath[i + 1];
        const edge = edgesRef.current.find(e =>
          (e.source === s && e.target === t) || (e.source === t && e.target === s)
        );
        if (edge) {
          edge.isAttackEdge = true;
        } else {
          // New attack edge not previously in graph — add it
          edgesRef.current.push({ source: s, target: t, isAttackEdge: true, animProgress: 0, lit: false });
        }
      }
    }
  }, [incident]);

  // Render loop
  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const nodeMap = new Map(nodesRef.current.map(n => [n.id, n]));

    // Draw edges
    edgesRef.current.forEach(edge => {
      const src = nodeMap.get(edge.source);
      const tgt = nodeMap.get(edge.target);
      if (!src || !tgt) return;

      const baseColor = edge.isAttackEdge ? '#C41E3A' : '#374151';
      const opacity = edge.lit ? 'FF' : '44';

      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(tgt.x, tgt.y);
      ctx.strokeStyle = baseColor + opacity;
      ctx.lineWidth   = edge.isAttackEdge ? (edge.lit ? 3 : 1.5) : 1;
      ctx.setLineDash(edge.isAttackEdge && !edge.lit ? [6, 4] : []);
      ctx.stroke();
      ctx.setLineDash([]);

      // Traveling pulse on attack edge
      if (edge.isAttackEdge && edge.animProgress > 0 && edge.animProgress < 1) {
        const px = src.x + (tgt.x - src.x) * edge.animProgress;
        const py = src.y + (tgt.y - src.y) * edge.animProgress;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#FF3B5C';
        ctx.shadowColor = '#FF3B5C';
        ctx.shadowBlur  = 20;
        ctx.fill();
        ctx.shadowBlur  = 0;
      }
    });

    // Draw nodes
    nodesRef.current.forEach(n => {
      const r = 28;
      const color = n.phase === 'compromised' ? '#C41E3A' :
                    n.phase === 'active'       ? '#F59E0B' :
                    n.phase === 'blocked'      ? '#7C3AED' :
                    STATE_COLORS[n.trustState] ?? '#6B7280';

      // Glow
      if (n.glowIntensity > 0) {
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 12, 0, Math.PI * 2);
        ctx.strokeStyle = color + Math.round(n.glowIntensity * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 6;
        ctx.shadowColor = color;
        ctx.shadowBlur = 20 * n.glowIntensity;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Node body
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = color + '22';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Label
      ctx.fillStyle = '#F9FAFB';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(n.name.replace('-svc', ''), n.x, n.y);

      // Phase indicator
      if (n.phase !== 'idle') {
        ctx.font = '8px Inter, sans-serif';
        ctx.fillStyle = color;
        ctx.fillText(n.phase.toUpperCase(), n.x, n.y + r + 12);
      }
    });

    // Decay glows
    nodesRef.current = nodesRef.current.map(n => ({
      ...n,
      glowIntensity: Math.max(0, n.glowIntensity - 0.02),
    }));

    animRef.current = requestAnimationFrame(render);
  }, []);

  // Replay sequence orchestration
  const startReplay = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || !incident) return;
    setPhase('playing');
    timeRef.current = 0;

    const attackPath = incident.attackPath ?? [incident.sourceService, incident.targetService];

    const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

    // Step 1: Brief pause — "calm before the storm"
    setStepLabel('Network nominal...');
    setStepIndex(1);
    await delay(1200);

    // Step 2: Light up the source node
    const src = nodesRef.current.find(n => n.id === attackPath[0] || n.name === attackPath[0]);
    if (src) {
      src.phase = 'active';
      src.glowIntensity = 1;
      setStepLabel(cisoMode
        ? `${src.name} is making an unusual move...`
        : `Source: ${src.name} — initiating unauthorized request`);
      setStepIndex(2);
    }
    playSound('flag');
    await delay(1500);

    // Step 3: Animate the pulse traveling along the attack edge
    setStepLabel(cisoMode
      ? 'A service just tried to reach somewhere it\'s never been...'
      : 'Lateral movement detected — traversing unreachable graph edge');
    setStepIndex(3);

    // Find the attack edge and animate it
    const attackEdge = edgesRef.current.find(e =>
      (e.source === (src?.id ?? '') || e.source === (src?.name ?? '')) && e.isAttackEdge
    ) ?? edgesRef.current.find(e => e.isAttackEdge);

    if (attackEdge) {
      for (let p = 0; p <= 1; p += 0.025) {
        attackEdge.animProgress = p;
        await delay(30);
      }
      attackEdge.lit = true;
      attackEdge.animProgress = 1;
    }
    await delay(600);

    // Step 4: Target node lights up red — blocked
    const tgt = nodesRef.current.find(n => n.id === attackPath[attackPath.length - 1] || n.name === attackPath[attackPath.length - 1]);
    if (tgt) {
      tgt.phase = 'compromised';
      tgt.glowIntensity = 1;
    }
    playSound('block');
    setStepLabel(cisoMode
      ? '⛔ Caught. That service has never spoken to this one before. Ever.'
      : `⛔ BLOCKED — graph topology violation: ${incident.sourceService} → ${incident.targetService}`);
    setStepIndex(4);
    await delay(2000);

    // Step 5: Mark blocked
    if (src) { src.phase = 'blocked'; src.glowIntensity = 1; }
    playSound('quarantine');
    setStepLabel(cisoMode
      ? '🔒 Service isolated. The attack path is dead.'
      : '🔒 Service quarantined — all active tokens revoked, blast radius contained');
    setStepIndex(5);
    await delay(2000);

    setPhase('done');
    setStepLabel(cisoMode ? 'Replay complete. The system caught it.' : 'Replay complete — attack path contained');
    setStepIndex(6);
  }, [incident, cisoMode]);

  // Initialize
  useEffect(() => {
    if (!open || !incident) return;
    setPhase('idle');
    setStepIndex(0);
    setStepLabel('');

    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    buildGraph(canvas);
    animRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animRef.current);
    };
  }, [open, incident, buildGraph, render]);

  if (!open || !incident) return null;

  const STEPS = ['', 'Nominal', 'Source lit', 'Propagating', 'Impact', 'Contained', 'Done'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl bg-[#0F1117] border border-[#C41E3A]/40 rounded-2xl overflow-hidden shadow-[0_0_60px_rgba(196,30,58,0.2)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2D3148]">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              {cisoMode ? 'Attack Replay' : 'Cinematic Incident Replay'}
            </h2>
            <p className="text-[10px] text-gray-500 mt-0.5 font-mono">
              {incident.sourceService} → {incident.targetService} · {incident.verdict}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors p-1"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Canvas */}
        <div className="relative" style={{ height: '400px' }}>
          <canvas ref={canvasRef} className="w-full h-full" />

          {/* Step label overlay */}
          {stepLabel && (
            <div className="absolute bottom-4 left-0 right-0 flex justify-center pointer-events-none">
              <div className={`px-5 py-2.5 rounded-xl text-sm font-medium backdrop-blur-sm border transition-all duration-500 ${
                stepIndex >= 4
                  ? 'bg-red-950/70 border-red-700/60 text-red-300'
                  : stepIndex === 5 || stepIndex === 6
                  ? 'bg-emerald-950/70 border-emerald-700/60 text-emerald-300'
                  : 'bg-[#1A1D27]/80 border-[#2D3148] text-gray-300'
              }`}>
                {stepLabel}
              </div>
            </div>
          )}
        </div>

        {/* Footer — step indicators + controls */}
        <div className="px-6 py-4 border-t border-[#2D3148] flex items-center justify-between">
          {/* Step dots */}
          <div className="flex items-center gap-1.5">
            {STEPS.slice(1).map((s, i) => (
              <div key={s} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i + 1 < stepIndex ? 'bg-emerald-500' :
                  i + 1 === stepIndex ? 'bg-red-500 animate-pulse' : 'bg-gray-700'
                }`} />
                {i < 5 && <div className="w-3 h-px bg-gray-700" />}
              </div>
            ))}
          </div>

          {/* Reason */}
          <p className="text-[10px] text-gray-500 max-w-xs text-right truncate">
            {cisoMode ? incident.cisoReason : incident.reason}
          </p>

          {/* Play button */}
          {phase === 'idle' && (
            <button
              id="replay-start-btn"
              onClick={startReplay}
              className="ml-4 px-5 py-2 rounded-lg bg-[#C41E3A] text-white text-xs font-bold hover:bg-red-600 transition-colors shrink-0"
            >
              ▶ Play Replay
            </button>
          )}
          {phase === 'playing' && (
            <span className="ml-4 text-xs text-gray-400 animate-pulse shrink-0">Replaying…</span>
          )}
          {phase === 'done' && (
            <button
              onClick={onClose}
              className="ml-4 px-5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-600 transition-colors shrink-0"
            >
              ✓ Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
