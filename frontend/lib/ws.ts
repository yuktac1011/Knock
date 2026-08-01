'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { WSEvent } from './types';
import { generateDecisions, generateIncidents, generateLatencyMetrics, generateGraphData, generateAuditLog } from './mock-data';

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';
const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8000/ws/events';

type WSStatus = 'connecting' | 'connected' | 'disconnected' | 'mock';
type EventHandler = (event: WSEvent) => void;

interface UseWebSocketReturn {
  status: WSStatus;
  lastEvent: WSEvent | null;
  subscribe: (handler: EventHandler) => () => void;
}

// ── Mock event emitter ──
function createMockEmitter(handlers: Set<EventHandler>) {
  let tick = 0;
  const INTERVAL = 1200; // ms between events

  const mockEvents: WSEvent[] = [
    ...generateDecisions(8).map(d => ({ type: 'DECISION' as const, payload: d })),
    ...generateIncidents(4).map(i => ({ type: 'INCIDENT' as const, payload: i })),
    { type: 'GRAPH_UPDATE', payload: generateGraphData() },
    { type: 'METRICS', payload: generateLatencyMetrics() },
    { type: 'TRUST_SCORE_UPDATE', payload: { serviceId: 'payment-svc', score: 0.55, state: 'flagged' as const } },
    { type: 'TRUST_SCORE_UPDATE', payload: { serviceId: 'inventory-svc', score: 0.08, state: 'blocked' as const } },
    ...generateAuditLog(3).map(a => ({ type: 'AUDIT_EVENT' as const, payload: a })),
  ];

  const timer = setInterval(() => {
    const event = mockEvents[tick % mockEvents.length];
    tick++;
    handlers.forEach(h => h(event));
  }, INTERVAL);

  return () => clearInterval(timer);
}

export function useWebSocket(): UseWebSocketReturn {
  const [status, setStatus] = useState<WSStatus>(MOCK_MODE ? 'mock' : 'connecting');
  const [lastEvent, setLastEvent] = useState<WSEvent | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const handlersRef = useRef<Set<EventHandler>>(new Set());
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryCountRef = useRef(0);

  const broadcast = useCallback((event: WSEvent) => {
    setLastEvent(event);
    handlersRef.current.forEach(h => h(event));
  }, []);

  const subscribe = useCallback((handler: EventHandler) => {
    handlersRef.current.add(handler);
    return () => handlersRef.current.delete(handler);
  }, []);

  useEffect(() => {
    if (MOCK_MODE) {
      setStatus('mock');
      const stop = createMockEmitter(handlersRef.current);
      // Also drive broadcast via a thin shim
      const interval = setInterval(() => {
        // handlers are called directly in mock emitter — no-op here
      }, 5000);
      return () => { stop(); clearInterval(interval); };
    }

    function connect() {
      setStatus('connecting');
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus('connected');
        retryCountRef.current = 0;
      };

      ws.onmessage = (ev) => {
        try {
          const event = JSON.parse(ev.data) as WSEvent;
          broadcast(event);
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = () => {
        setStatus('disconnected');
        const delay = Math.min(1000 * 2 ** retryCountRef.current, 30000);
        retryCountRef.current++;
        reconnectTimerRef.current = setTimeout(connect, delay);
      };

      ws.onerror = () => ws.close();
    }

    connect();

    return () => {
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      wsRef.current?.close();
    };
  }, [broadcast]);

  // Wire mock emitter to broadcast
  useEffect(() => {
    if (!MOCK_MODE) return;
    const allEvents: WSEvent[] = [
      ...generateDecisions(10).map(d => ({ type: 'DECISION' as const, payload: d })),
      ...generateIncidents(5).map(i => ({ type: 'INCIDENT' as const, payload: i })),
      { type: 'GRAPH_UPDATE', payload: generateGraphData() },
      { type: 'METRICS', payload: generateLatencyMetrics() },
      { type: 'TRUST_SCORE_UPDATE', payload: { serviceId: 'payment-svc', score: 0.55, state: 'flagged' as const } },
      { type: 'TRUST_SCORE_UPDATE', payload: { serviceId: 'inventory-svc', score: 0.08, state: 'blocked' as const } },
    ];
    let idx = 0;
    const timer = setInterval(() => {
      broadcast(allEvents[idx % allEvents.length]);
      idx++;
    }, 1400);
    return () => clearInterval(timer);
  }, [broadcast]);

  return { status, lastEvent, subscribe };
}
