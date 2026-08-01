'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { TrafficGraphData, TrafficNode, TrafficEdge, TrustState, GraphSnapshot } from '@/lib/types';
import { Spinner } from '@/components/ui';
import { generateGraphHistory } from '@/lib/mock-data';

interface TrafficGraphProps {
  data: TrafficGraphData;
  onNodeClick?: (node: TrafficNode) => void;
  onEdgeClick?: (edge: TrafficEdge) => void;
  className?: string;
}

const STATE_COLORS: Record<TrustState, string> = {
  trusted:     '#059669',
  flagged:     '#D97706',
  blocked:     '#C41E3A',
  quarantined: '#7C3AED',
};

const VERDICT_COLORS = {
  ALLOW:   '#059669',
  FLAGGED: '#D97706',
  BLOCK:   '#C41E3A',
};

export function TrafficGraph({ data, onNodeClick, onEdgeClick, className }: TrafficGraphProps) {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);
  const [loaded, setLoaded] = useState(false);
  // Time-travel scrubber
  const [history]           = useState<GraphSnapshot[]>(() => generateGraphHistory());
  const [scrubIdx, setScrubIdx] = useState(59); // 59 = live (most recent)
  const isLive = scrubIdx === 59;

  // Physics simulation state
  const physicsRef = useRef<{
    nodes: Array<{ id: string; x: number; y: number; vx: number; vy: number; data: TrafficNode }>;
  }>({ nodes: [] });

  // Init / update nodes when data changes
  useEffect(() => {
    const existing = new Map(physicsRef.current.nodes.map(n => [n.id, n]));
    physicsRef.current.nodes = data.nodes.map(n => {
      const prev = existing.get(n.id);
      return prev
        ? { ...prev, data: n }
        : { id: n.id, x: 200 + Math.random() * 400, y: 100 + Math.random() * 200, vx: 0, vy: 0, data: n };
    });
    setLoaded(true);
  }, [data.nodes]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width, height } = canvas;

    ctx.clearRect(0, 0, width, height);

    const nodes = physicsRef.current.nodes;
    const nodeMap = new Map(nodes.map(n => [n.id, n]));

    // Force-directed simulation step
    const K_REPEL = 8000;
    const K_ATTRACT = 0.04;
    const K_CENTER = 0.005;
    const DAMPING = 0.85;
    const CX = width / 2, CY = height / 2;

    nodes.forEach((a, i) => {
      let fx = (CX - a.x) * K_CENTER;
      let fy = (CY - a.y) * K_CENTER;

      // Repulsion
      nodes.forEach((b, j) => {
        if (i === j) return;
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist2 = dx * dx + dy * dy + 1;
        const f = K_REPEL / dist2;
        fx += dx * f; fy += dy * f;
      });

      // Attraction along edges
      data.links.forEach(link => {
        const isEnd = link.source === a.id || link.target === a.id;
        if (!isEnd) return;
        const otherId = link.source === a.id ? link.target : link.source;
        const other = nodeMap.get(otherId);
        if (!other) return;
        const dx = other.x - a.x, dy = other.y - a.y;
        fx += dx * K_ATTRACT; fy += dy * K_ATTRACT;
      });

      a.vx = (a.vx + fx) * DAMPING;
      a.vy = (a.vy + fy) * DAMPING;
      a.x = Math.max(40, Math.min(width - 40, a.x + a.vx));
      a.y = Math.max(40, Math.min(height - 40, a.y + a.vy));
    });

    // Draw edges
    data.links.forEach(link => {
      const src = nodeMap.get(link.source as string);
      const tgt = nodeMap.get(link.target as string);
      if (!src || !tgt) return;

      // Override colors when scrubbing through history
      let linkVerdict = link.verdict;
      let linkIsViolation = link.isGraphViolation;
      if (!isLive) {
        const snap = history[scrubIdx];
        const snapLink = snap.links.find(l => l.id === link.id);
        if (snapLink) { linkVerdict = snapLink.verdict; linkIsViolation = snapLink.isGraphViolation; }
      }

      const color = VERDICT_COLORS[linkVerdict] ?? '#9CA3AF';
      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.lineTo(tgt.x, tgt.y);
      ctx.strokeStyle = color + (linkVerdict === 'ALLOW' ? '55' : '99');
      ctx.lineWidth = linkVerdict === 'BLOCK' ? 2.5 : 1.5;
      ctx.setLineDash(linkIsViolation ? [5, 3] : []);
      ctx.stroke();
      ctx.setLineDash([]);

      // Arrow
      const angle = Math.atan2(tgt.y - src.y, tgt.x - src.x);
      const mx = (src.x + tgt.x) / 2, my = (src.y + tgt.y) / 2;
      ctx.beginPath();
      ctx.moveTo(mx + Math.cos(angle) * 8 - Math.cos(angle - 0.4) * 6,
                 my + Math.sin(angle) * 8 - Math.sin(angle - 0.4) * 6);
      ctx.lineTo(mx + Math.cos(angle) * 8, my + Math.sin(angle) * 8);
      ctx.lineTo(mx + Math.cos(angle) * 8 - Math.cos(angle + 0.4) * 6,
                 my + Math.sin(angle) * 8 - Math.sin(angle + 0.4) * 6);
      ctx.strokeStyle = color + 'CC';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Draw nodes
    nodes.forEach(n => {
      // Override node colors when scrubbing
      let nodeState = n.data.trustState;
      let nodeScore = n.data.trustScore;
      if (!isLive) {
        const snap = history[scrubIdx];
        const snapNode = snap.nodes.find(sn => sn.id === n.id);
        if (snapNode) { nodeState = snapNode.trustState; nodeScore = snapNode.trustScore; }
      }
      const color = STATE_COLORS[nodeState] ?? '#6B7280';
      const r = 22;

      // Outer glow ring for blocked/flagged
      if (n.data.trustState !== 'trusted') {
        ctx.beginPath();
        ctx.arc(n.x, n.y, r + 6, 0, Math.PI * 2);
        ctx.strokeStyle = color + '33';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Node circle
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = color + '22';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Trust score arc
      ctx.beginPath();
      ctx.arc(n.x, n.y, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * nodeScore);
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Label
      ctx.fillStyle = '#F9FAFB';
      ctx.font = '9px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.data.name.replace('-svc', ''), n.x, n.y + 2);

      // Score below
      ctx.fillStyle = color;
      ctx.font = 'bold 8px Inter, sans-serif';
      ctx.fillText(`${(nodeScore * 100).toFixed(0)}%`, n.x, n.y + 36);
    });

    animFrameRef.current = requestAnimationFrame(draw);
  }, [data.links]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    const obs = new ResizeObserver(resize);
    obs.observe(canvas);
    animFrameRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animFrameRef.current); obs.disconnect(); };
  }, [draw]);

  // Hit test for click/tooltip
  const hitNode = useCallback((cx: number, cy: number) => {
    return physicsRef.current.nodes.find(n => {
      const dx = n.x - cx, dy = n.y - cy;
      return Math.sqrt(dx * dx + dy * dy) < 28;
    });
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
    const hit = hitNode(cx, cy);
    if (hit && onNodeClick) onNodeClick(hit.data);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
    const hit = hitNode(cx, cy);
    if (hit) {
      setTooltip({
        x: e.clientX - rect.left + 12,
        y: e.clientY - rect.top - 8,
        text: `${hit.data.name} · Trust: ${(hit.data.trustScore * 100).toFixed(0)}%`,
      });
    } else {
      setTooltip(null);
    }
  };

  return (
    <div className={`relative rounded-xl overflow-hidden bg-[#0F1117] border border-[#2D3148] flex flex-col ${className ?? ''}`}>
      {/* Header */}
      <div className="absolute top-3 left-4 z-10 flex items-center gap-2">
        <span className="text-xs font-semibold text-gray-300">Live Traffic Graph</span>
        {isLive ? (
          <span className="flex items-center gap-1 text-[10px] text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-live-blink" />
            Live
          </span>
        ) : (
          <span className="flex items-center gap-1 text-[10px] text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            {new Date(history[scrubIdx].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

      {/* Legend */}
      <div className="absolute top-3 right-4 z-10 flex items-center gap-3">
        {Object.entries(STATE_COLORS).map(([state, color]) => (
          <span key={state} className="flex items-center gap-1 text-[10px] text-gray-400">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            {state}
          </span>
        ))}
      </div>

      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="w-full flex-1 cursor-pointer"
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      />

      {/* Time-Travel Scrubber */}
      <div className="px-4 py-2.5 border-t border-[#2D3148] bg-[#0F1117]/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <span className="text-[9px] text-gray-600 shrink-0">T-60m</span>
          <div className="relative flex-1">
            <input
              id="time-travel-scrubber"
              type="range"
              min={0}
              max={59}
              value={scrubIdx}
              onChange={e => setScrubIdx(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #C41E3A ${(scrubIdx / 59) * 100}%, #2D3148 0)`,
              }}
            />
            {/* Attack marker at T-15min (index ~44) */}
            <div
              className="absolute top-0 w-0.5 h-4 bg-red-500/60"
              style={{ left: `${(44 / 59) * 100}%`, transform: 'translateX(-50%) translateY(-25%)' }}
              title="Attack started here"
            />
          </div>
          <span className="text-[9px] text-gray-600 shrink-0">Now</span>
          {!isLive && (
            <button
              onClick={() => setScrubIdx(59)}
              className="text-[9px] text-amber-400 hover:text-amber-300 shrink-0 font-semibold"
            >
              ↩ Live
            </button>
          )}
        </div>
        {!isLive && (
          <p className="text-[9px] text-amber-400/70 mt-1 text-center">
            Time travel: drag to replay how the attack unfolded
          </p>
        )}
      </div>

      {tooltip && (
        <div
          className="absolute z-20 pointer-events-none px-2.5 py-1.5 rounded-lg bg-gray-900 text-white text-xs whitespace-nowrap"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
}
