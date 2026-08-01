'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { WSEvent, DecisionEvent, Incident, AuditLogEntry } from './types';
import {
  generateDecisions, generateIncidents, generateLatencyMetrics,
  generateGraphData, generateAuditLog,
} from './mock-data';

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';
const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:8000/ws/events';

type WSStatus = 'connecting' | 'connected' | 'disconnected' | 'mock';
type EventHandler = (event: WSEvent) => void;

interface UseWebSocketReturn {
  status: WSStatus;
  lastEvent: WSEvent | null;
  subscribe: (handler: EventHandler) => () => void;
}

export function useWebSocket(): UseWebSocketReturn {
  const [status, setStatus] = useState<WSStatus>(MOCK_MODE ? 'mock' : 'connecting');
  const [lastEvent, setLastEvent] = useState<WSEvent | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const handlersRef = useRef<Set<EventHandler>>(new Set());
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryCountRef = useRef(0);

  const broadcast = useCallback((event: WSEvent) => {
    // Clone event payload with fresh unique ID to prevent React key collisions
    let freshEvent = event;
    if (event.type === 'DECISION') {
      const dec = event.payload as DecisionEvent;
      freshEvent = {
        type: 'DECISION',
        payload: {
          ...dec,
          id: `dec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
        },
      };
    } else if (event.type === 'INCIDENT') {
      const inc = event.payload as Incident;
      freshEvent = {
        type: 'INCIDENT',
        payload: {
          ...inc,
          id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
        },
      };
    } else if (event.type === 'AUDIT_EVENT') {
      const aud = event.payload as AuditLogEntry;
      freshEvent = {
        type: 'AUDIT_EVENT',
        payload: {
          ...aud,
          id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
        },
      };
    }

    setLastEvent(freshEvent);
    handlersRef.current.forEach(h => h(freshEvent));
  }, []);

  const subscribe = useCallback((handler: EventHandler) => {
    handlersRef.current.add(handler);
    return () => handlersRef.current.delete(handler);
  }, []);

  useEffect(() => {
    if (MOCK_MODE) {
      setStatus('mock');
    } else {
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
    }
  }, [broadcast]);

  // Wire mock emitter to broadcast with unique payloads
  useEffect(() => {
    if (!MOCK_MODE) return;
    let idx = 0;

    const timer = setInterval(() => {
      const mod = idx % 5;
      if (mod === 0) {
        broadcast({ type: 'DECISION', payload: generateDecisions(1)[0] });
      } else if (mod === 1) {
        broadcast({ type: 'INCIDENT', payload: generateIncidents(1)[0] });
      } else if (mod === 2) {
        broadcast({ type: 'GRAPH_UPDATE', payload: generateGraphData() });
      } else if (mod === 3) {
        broadcast({ type: 'METRICS', payload: generateLatencyMetrics() });
      } else {
        broadcast({
          type: 'TRUST_SCORE_UPDATE',
          payload: { serviceId: 'payment-svc', score: 0.55 + Math.random() * 0.2, state: 'flagged' as const },
        });
      }
      idx++;
    }, 1400);

    return () => clearInterval(timer);
  }, [broadcast]);

  return { status, lastEvent, subscribe };
}
