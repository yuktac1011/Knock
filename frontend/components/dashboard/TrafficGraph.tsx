'use client';

import { useEffect, useRef, useState } from 'react';
import { TrafficGraphData, TrafficNode, TrafficEdge, Incident } from '@/lib/types';
import { clsx } from 'clsx';

interface TrafficGraphProps {
  data: TrafficGraphData;
  onNodeClick?: (node: TrafficNode) => void;
  replayIncident?: Incident | null;
  className?: string;
}

export function TrafficGraph({ data, onNodeClick, replayIncident, className }: TrafficGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [timeTravelMinutes, setTimeTravelMinutes] = useState<number>(0);
  const [isPlayingReplay, setIsPlayingReplay] = useState<boolean>(false);

  useEffect(() => {
    if (replayIncident) {
      setIsPlayingReplay(true);
      const timer = setTimeout(() => setIsPlayingReplay(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [replayIncident]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    // Node layout positions
    const NODE_POS: Record<string, { x: number; y: number }> = {
      'auth-svc':         { x: 120, y: 90 },
      'order-svc':        { x: 380, y: 70 },
      'payment-svc':      { x: 640, y: 150 },
      'inventory-svc':    { x: 220, y: 270 },
      'notification-svc': { x: 540, y: 290 },
    };

    let pulseStep = 0;

    const render = () => {
      const w = canvas.width = canvas.offsetWidth;
      const h = canvas.height = canvas.offsetHeight;

      ctx.clearRect(0, 0, w, h);

      // Grid Lines background (VoiceBox magazine feel)
      ctx.strokeStyle = '#26262644';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Build ID to Name map to handle real backend UUIDs
      const idToName: Record<string, string> = {};
      data.nodes.forEach(n => { idToName[n.id] = n.name; });

      // Draw Edges
      data.links.forEach(edge => {
        const srcName = idToName[edge.source] || edge.source;
        const tgtName = idToName[edge.target] || edge.target;
        const src = NODE_POS[srcName];
        const tgt = NODE_POS[tgtName];
        if (!src || !tgt) return;

        const isReplayEdge =
          replayIncident &&
          replayIncident.sourceService === edge.source &&
          replayIncident.targetService === edge.target;

        ctx.beginPath();
        ctx.moveTo(src.x, src.y);
        ctx.lineTo(tgt.x, tgt.y);

        if (isReplayEdge) {
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 4;
        } else if (edge.verdict === 'BLOCK') {
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2.5;
        } else if (edge.verdict === 'FLAGGED') {
          ctx.strokeStyle = '#CA8A04';
          ctx.lineWidth = 2;
        } else {
          ctx.strokeStyle = '#16A34A66';
          ctx.lineWidth = 1.5;
        }

        if (edge.isGraphViolation) {
          ctx.setLineDash([6, 4]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated threat particles along edge
        const t = (pulseStep % 100) / 100;
        const px = src.x + (tgt.x - src.x) * t;
        const py = src.y + (tgt.y - src.y) * t;

        ctx.beginPath();
        ctx.arc(px, py, isReplayEdge ? 5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = isReplayEdge ? '#EF4444' : edge.verdict === 'BLOCK' ? '#EF4444' : '#16A34A';
        ctx.fill();
      });

      // Draw Nodes (Square VoiceBox nodes)
      data.nodes.forEach((node, idx) => {
        let pos = NODE_POS[node.name];
        if (!pos) {
          const gridX = 150 + ((idx * 160) % 500);
          const gridY = 150 + ((idx * 110) % 250);
          pos = { x: gridX, y: gridY };
          NODE_POS[node.name] = pos;
        }

        const isReplayNode =
          replayIncident &&
          (replayIncident.sourceService === node.id || replayIncident.targetService === node.id);

        const color =
          node.isQuarantined || node.trustScore < 0.3 ? '#EF4444' :
          node.trustScore < 0.7 ? '#CA8A04' : '#16A34A';

        // Node Circle Frame
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
        ctx.fillStyle = '#0A0A0A';
        ctx.fill();

        ctx.strokeStyle = isReplayNode ? '#EF4444' : color;
        ctx.lineWidth = isReplayNode ? 3 : 2;
        ctx.stroke();

        // Node Name Label
        ctx.fillStyle = '#FAFAFA';
        ctx.font = '9px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(node.name.replace('-svc', ''), pos.x, pos.y + 3);

        // Trust score percentage
        ctx.fillStyle = color;
        ctx.font = '8px "Work Sans", sans-serif';
        ctx.fillText(`${(node.trustScore * 100).toFixed(0)}%`, pos.x, pos.y + 38);
      });

      pulseStep += 1;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [data, replayIncident]);

  return (
    <div className={clsx('rounded-none border-2 border-[#0A0A0A] dark:border-[#262626] bg-[#0A0A0A] p-4 flex flex-col justify-between', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-xs font-extrabold uppercase tracking-wider font-display text-[#FAFAFA] flex items-center gap-2">
            Live Service Mesh Graph
            {isPlayingReplay && (
              <span className="bg-[#EF4444] text-[#FAFAFA] text-[9px] px-1.5 py-0.5 rounded-full animate-pulse">
                🎬 REPLAYING ATTACK PATH
              </span>
            )}
          </h2>
          <p className="text-[10px] text-gray-400 font-body uppercase">
            {timeTravelMinutes === 0 ? 'Real-Time Topology Stream' : `Time Travel Snapshot: -${timeTravelMinutes} min ago`}
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-mono text-gray-400">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#16A34A]" /> Allow</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#CA8A04]" /> Flagged</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#EF4444]" /> Blocked</span>
        </div>
      </div>

      {/* Canvas Graph View */}
      <canvas
        ref={canvasRef}
        className="w-full h-72 bg-[#0A0A0A] border-2 border-[#262626]"
      />

      {/* Time Travel Scrubber Slider */}
      <div className="mt-3 pt-3 border-t-2 border-[#262626] flex items-center gap-4">
        <span className="text-[10px] font-extrabold uppercase font-body text-[#EF4444] shrink-0">
          ⏳ Time Travel Scrubber:
        </span>
        <input
          type="range"
          min="0"
          max="60"
          value={timeTravelMinutes}
          onChange={(e) => setTimeTravelMinutes(Number(e.target.value))}
          className="flex-1 accent-[#EF4444] cursor-pointer"
        />
        <span className="text-xs font-mono text-gray-300 font-bold shrink-0 min-w-[70px] text-right">
          {timeTravelMinutes === 0 ? 'LIVE NOW' : `-${timeTravelMinutes}m AGO`}
        </span>
        {timeTravelMinutes > 0 && (
          <button
            onClick={() => setTimeTravelMinutes(0)}
            className="text-[10px] font-bold text-[#EF4444] uppercase underline hover:text-white"
          >
            Reset Live
          </button>
        )}
      </div>
    </div>
  );
}
