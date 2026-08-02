'use client';

import { useState, useEffect, useRef } from 'react';
import { sounds } from '@/lib/audio';
import { translateToCiso } from '@/lib/ciso';

export interface IncidentReplayItem {
  id: string;
  timestamp: string;
  attackType: string;
  sourceService: string;
  targetService: string;
  affectedNodes: string[];
  trustScoreDrop: number;
  actionTaken: string;
  reason: string;
}

interface IncidentReplayModalProps {
  incident: IncidentReplayItem;
  isOpen: boolean;
  onClose: () => void;
}

export function IncidentReplayModal({
  incident,
  isOpen,
  onClose,
}: IncidentReplayModalProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2 | 4>(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const pathNodes = incident.affectedNodes.length > 0
    ? incident.affectedNodes
    : [incident.sourceService, 'payment-service', incident.targetService];

  // Node-by-node 600ms sequential animation loop
  useEffect(() => {
    if (!isOpen || !isPlaying) return;

    const interval = setInterval(() => {
      setActiveStep((prev) => {
        const next = (prev + 1) % (pathNodes.length + 1);
        if (next === pathNodes.length) {
          sounds.playBlock();
        } else {
          sounds.playAllow();
        }
        return next;
      });
    }, 600 / playbackSpeed);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, playbackSpeed, pathNodes.length]);

  // Live ECG Heartbeat Line Flatline Animation
  useEffect(() => {
    if (!canvasRef.current || !isOpen) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let offset = 0;

    const renderECG = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isBlockedStep = activeStep >= pathNodes.length - 1;

      ctx.beginPath();
      ctx.lineWidth = 3;
      ctx.strokeStyle = isBlockedStep ? '#EF4444' : '#16A34A';

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      for (let x = 0; x < width; x++) {
        const pos = (x + offset) % width;
        let y = centerY;

        if (isBlockedStep) {
          y = centerY + (Math.random() - 0.5) * 2;
        } else {
          if (pos > width * 0.4 && pos < width * 0.45) {
            y = centerY - 25;
          } else if (pos >= width * 0.45 && pos < width * 0.5) {
            y = centerY + 30;
          } else if (pos >= width * 0.5 && pos < width * 0.55) {
            y = centerY - 15;
          }
        }

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.stroke();
      offset = (offset + 3 * playbackSpeed) % width;
      animId = requestAnimationFrame(renderECG);
    };

    renderECG();
    return () => cancelAnimationFrame(animId);
  }, [activeStep, isOpen, pathNodes.length, playbackSpeed]);

  if (!isOpen) return null;

  const cisoObj = translateToCiso(incident.reason, incident.sourceService, incident.targetService);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 font-mono select-none">
      <div className="w-full max-w-5xl border-4 border-[#0A0A0A] bg-[#0A0A0A] text-[#FAFAFA] shadow-[16px_16px_0px_#EF4444] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b-2 border-[#262626] bg-[#141414] p-6">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#EF4444] animate-ping" />
            <div>
              <span className="text-xs text-[#EF4444] font-bold uppercase tracking-widest block">
                🎬 CINEMATIC INCIDENT REPLAY
              </span>
              <h2 className="text-xl font-black uppercase text-[#FAFAFA] font-display">
                INCIDENT #{incident.id} — {incident.attackType}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 border-2 border-[#FAFAFA] bg-[#0A0A0A] font-black text-xl hover:bg-[#EF4444] hover:border-[#EF4444] transition-colors flex items-center justify-center"
          >
            ✕
          </button>
        </div>

        {/* Body Area */}
        <div className="p-8 space-y-8 overflow-y-auto flex-1">
          {/* Circuit Board Sequential Attack Path Node Visualizer */}
          <div className="border-2 border-[#262626] bg-[#141414] p-8 relative">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-6">
              ATTACK PATH PROPAGATION (600ms SEQUENTIAL DELAY)
            </span>

            {/* Circuit Path Nodes */}
            <div className="flex items-center justify-between max-w-3xl mx-auto relative my-8">
              {pathNodes.map((nodeName: string, i: number) => {
                const isLit = i <= activeStep;
                const isBlockTarget = i === pathNodes.length - 1 && activeStep >= i;

                return (
                  <div key={nodeName} className="flex items-center flex-1 last:flex-none relative">
                    {/* Node Circle */}
                    <div
                      className={`w-16 h-16 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-300 z-10 ${
                        isBlockTarget
                          ? 'border-[#EF4444] bg-[#EF4444] text-white scale-110 shadow-[0_0_30px_#EF4444]'
                          : isLit
                          ? 'border-[#16A34A] bg-[#16A34A] text-white scale-105 shadow-[0_0_20px_#16A34A]'
                          : 'border-[#262626] bg-[#0A0A0A] text-gray-500'
                      }`}
                    >
                      <span className="text-xs font-black uppercase text-center leading-tight">
                        {nodeName.replace('-service', '').replace('-svc', '')}
                      </span>
                    </div>

                    {/* Connecting Pulsing Edge Line */}
                    {i < pathNodes.length - 1 && (
                      <div className="flex-1 h-2 bg-[#262626] relative mx-2 overflow-hidden">
                        <div
                          className={`absolute top-0 bottom-0 left-0 transition-all duration-300 ${
                            i < activeStep ? 'bg-[#16A34A] w-full' : i === activeStep ? 'bg-[#EF4444] w-full animate-pulse' : 'w-0'
                          }`}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Current Step Status */}
            <div className="text-center font-mono text-xs pt-4 border-t border-[#262626]">
              {activeStep < pathNodes.length - 1 ? (
                <span className="text-[#16A34A] font-bold">
                  ⚡ SIGNAL PROPAGATING TO NODE [{pathNodes[activeStep]}]...
                </span>
              ) : (
                <span className="text-[#EF4444] font-black bg-[#EF4444]/10 px-3 py-1 border border-[#EF4444]">
                  🛑 NULLTRUST SIDECAR INTERCEPTED THREAT AT [{pathNodes[pathNodes.length - 1]}]
                </span>
              )}
            </div>
          </div>

          {/* ECG Wave & CISO Explanation Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Live ECG Canvas */}
            <div className="border-2 border-[#262626] bg-[#141414] p-6 space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span className="font-bold uppercase">LIVE TRUST SCORE ECG WAVE</span>
                <span className={activeStep >= pathNodes.length - 1 ? 'text-[#EF4444] font-bold' : 'text-[#16A34A] font-bold'}>
                  {activeStep >= pathNodes.length - 1 ? 'STATUS: FLATLINE BLOCK' : 'STATUS: ACTIVE MONITOR'}
                </span>
              </div>
              <canvas ref={canvasRef} width={400} height={100} className="w-full h-24 bg-[#0A0A0A] border border-[#262626]" />
            </div>

            {/* CISO Mode Plain-English Explanation */}
            <div className="border-2 border-[#262626] bg-[#141414] p-6 space-y-2 font-body">
              <span className="text-[10px] text-[#EF4444] font-mono font-bold uppercase tracking-widest block">
                👔 CISO EXECUTIVE TRANSLATION
              </span>
              <h4 className="text-sm font-extrabold text-[#EF4444] uppercase font-display">
                {cisoObj.headline}
              </h4>
              <p className="text-xs font-bold text-[#FAFAFA] leading-relaxed">
                "{cisoObj.impact}"
              </p>
              <p className="text-xs text-[#16A34A] font-mono font-bold pt-1">
                ✓ {cisoObj.actionRequired}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Playback Control Bar */}
        <div className="flex items-center justify-between border-t-2 border-[#262626] bg-[#141414] p-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-5 py-2 bg-[#FAFAFA] text-[#0A0A0A] font-black text-xs uppercase hover:bg-[#EF4444] hover:text-white transition-colors"
            >
              {isPlaying ? '⏸ PAUSE' : '▶ PLAY'}
            </button>
            <div className="flex items-center gap-1 text-xs">
              <span className="text-gray-400 font-bold mr-2">SPEED:</span>
              {([1, 2, 4] as const).map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2.5 py-1 border text-xs font-bold ${
                    playbackSpeed === spd ? 'bg-[#EF4444] text-white border-[#EF4444]' : 'bg-[#0A0A0A] text-gray-400 border-[#262626]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={onClose}
            className="px-6 py-2 border-2 border-[#FAFAFA] text-[#FAFAFA] font-bold text-xs uppercase hover:bg-[#FAFAFA] hover:text-[#0A0A0A] transition-colors"
          >
            Close Replay
          </button>
        </div>
      </div>
    </div>
  );
}
