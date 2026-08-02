// ── NullTrust Mock Data Generator ──
// Provides deterministic synthetic data for all dashboard panels
// when NEXT_PUBLIC_MOCK_MODE=true

import {
  Service, TrafficGraphData, TrafficNode, TrafficEdge,
  Incident, DecisionEvent, AuditLogEntry, PolicyFile,
  ServiceIdentity, LatencyMetrics, MeshHealthMetrics,
  TrustState, Verdict, IncidentSeverity, WSEvent, GraphSnapshot,
} from './types';
import { translateToCiso } from './ciso-translations';

// ── Seed services (5 demo microservices) ──
export const DEMO_SERVICES: Service[] = [
  {
    id: 'auth-svc',
    name: 'auth-svc',
    spiffeId: 'spiffe://nulltrust/ns/default/sa/auth-svc',
    trustScore: 0.95,
    trustState: 'trusted',
    tokenExpiry: futureISO(55),
    lastSeen: nowISO(),
    anomalyScore: 0.04,
    isQuarantined: false,
    callCount: 8420,
    blockedCount: 12,
  },
  {
    id: 'order-svc',
    name: 'order-svc',
    spiffeId: 'spiffe://nulltrust/ns/default/sa/order-svc',
    trustScore: 0.82,
    trustState: 'trusted',
    tokenExpiry: futureISO(42),
    lastSeen: nowISO(),
    anomalyScore: 0.17,
    isQuarantined: false,
    callCount: 5201,
    blockedCount: 7,
  },
  {
    id: 'payment-svc',
    name: 'payment-svc',
    spiffeId: 'spiffe://nulltrust/ns/default/sa/payment-svc',
    trustScore: 0.61,
    trustState: 'flagged',
    tokenExpiry: futureISO(18),
    lastSeen: nowISO(),
    anomalyScore: 0.71,
    isQuarantined: false,
    callCount: 3017,
    blockedCount: 89,
  },
  {
    id: 'inventory-svc',
    name: 'inventory-svc',
    spiffeId: 'spiffe://nulltrust/ns/default/sa/inventory-svc',
    trustScore: 0.12,
    trustState: 'blocked',
    tokenExpiry: futureISO(5),
    lastSeen: nowISO(),
    anomalyScore: 0.94,
    isQuarantined: false,
    callCount: 1892,
    blockedCount: 341,
  },
  {
    id: 'notification-svc',
    name: 'notification-svc',
    spiffeId: 'spiffe://nulltrust/ns/default/sa/notification-svc',
    trustScore: 0.98,
    trustState: 'trusted',
    tokenExpiry: futureISO(58),
    lastSeen: nowISO(),
    anomalyScore: 0.02,
    isQuarantined: false,
    callCount: 12043,
    blockedCount: 3,
  },
];

// ── Graph Data ──
export function generateGraphData(): TrafficGraphData {
  const nodes: TrafficNode[] = DEMO_SERVICES.map((s) => ({
    id: s.id,
    name: s.name,
    trustState: s.trustState,
    trustScore: s.trustScore,
  }));

  const links: TrafficEdge[] = [
    edge('auth-svc',        'order-svc',        'ALLOW',   240),
    edge('auth-svc',        'payment-svc',      'ALLOW',   188),
    edge('order-svc',       'payment-svc',      'ALLOW',   392),
    edge('order-svc',       'inventory-svc',    'FLAGGED', 95),
    edge('payment-svc',     'notification-svc', 'ALLOW',   217),
    edge('inventory-svc',   'notification-svc', 'BLOCK',   44, true),
    edge('inventory-svc',   'auth-svc',         'BLOCK',   12, true),
  ];

  return { nodes, links };
}

// ── Incidents ──
const BLOCK_REASONS = [
  'Blocked: inventory-svc has never spoken to auth-svc. Not once. That connection doesn\'t exist on the map — and we\'re not letting it be drawn now.',
  'Blocked: Trust score collapsed to 0.12. This service has burned through every point of credibility we gave it.',
  'Blocked: Anomaly score 0.94. Something about this request looks nothing like normal behavior. We stopped it cold.',
  'Blocked: This token was already used 4 seconds ago. Replay attacks are so last decade.',
  'Blocked: 2:14 AM. payment-svc doesn\'t make transactions at 2 AM. That\'s not a configuration — that\'s a policy. Enforced.',
  'Blocked: That payload is 8× larger than anything this service has ever sent. Something is being exfiltrated.',
  'Blocked: This service was in US-EAST one second and RU the next. That\'s physically impossible. Someone else has these credentials.',
  'Blocked: Certificate expired 3 hours ago. We don\'t negotiate with expired identities.',
];

const ATTACK_PATHS: Record<string, string[]> = {
  'lateral_movement': ['inventory-svc', 'auth-svc'],
  'payload_anomaly':  ['order-svc', 'payment-svc'],
  'time_context':     ['payment-svc', 'notification-svc'],
  'force_reauth':     ['payment-svc'],
};

export function generateIncidents(count = 20): Incident[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const src = DEMO_SERVICES[i % DEMO_SERVICES.length];
    const tgt = DEMO_SERVICES[(i + 2) % DEMO_SERVICES.length];
    const isBlock = i % 3 === 0;
    const isFlag  = i % 3 === 1;
    const verdict: Verdict = isBlock ? 'BLOCK' : isFlag ? 'FLAGGED' : 'ALLOW';
    const severity: IncidentSeverity = isBlock ? 'critical' : isFlag ? 'high' : 'low';
    const reason = BLOCK_REASONS[i % BLOCK_REASONS.length];
    // Bake in attack paths for lateral movement incidents
    const isLateralMovement = reason.includes('never spoken');
    return {
      id: `inc-${now}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: pastISO(i * 3),
      severity,
      sourceService: src.name,
      targetService: tgt.name,
      verdict,
      reason,
      cisoReason: translateToCiso(reason),
      anomalyScore: isBlock ? 0.94 - (i * 0.01) : 0.4 - (i * 0.01),
      trustScoreBefore: 0.65,
      trustScoreAfter: isBlock ? 0.12 : 0.58,
      isGraphViolation: i % 5 === 0,
      tokenId: `tok-${Math.random().toString(36).slice(2, 10)}`,
      attackPath: isLateralMovement ? ATTACK_PATHS['lateral_movement'] : [src.id, tgt.id],
    };
  });
}

// ── Decision Feed ──
export function generateDecisions(count = 50): DecisionEvent[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const src = DEMO_SERVICES[i % DEMO_SERVICES.length];
    const tgt = DEMO_SERVICES[(i + 1) % DEMO_SERVICES.length];
    const cacheHit = i % 4 !== 0;
    const isBlock = i % 7 === 0;
    const isFlag  = i % 5 === 0;
    const verdict: Verdict = isBlock ? 'BLOCK' : isFlag ? 'FLAGGED' : 'ALLOW';
    const reason = isBlock || isFlag ? BLOCK_REASONS[i % BLOCK_REASONS.length] : 'Request approved — all policy conditions met, token valid, behavior within baseline.';
    const latencyMs = cacheHit ? 4 + (i % 7) : 11 + (i % 9);
    const anomalyScore = isBlock ? 0.88 : isFlag ? 0.6 : 0.08 + (i % 5) * 0.02;

    return {
      id: `dec-${now}-${i}-${(i * 1337).toString(36)}`,
      timestamp: pastISO(i * 0.1),
      sourceService: src.name,
      targetService: tgt.name,
      verdict,
      reason,
      cisoReason: (isBlock || isFlag) ? translateToCiso(reason) : undefined,
      latencyMs,
      cacheHit,
      anomalyScore,
      trustScore: DEMO_SERVICES[i % DEMO_SERVICES.length].trustScore,
    };
  });
}

// ── Audit Log ──
export function generateAuditLog(count = 30): AuditLogEntry[] {
  const types: AuditLogEntry['eventType'][] = [
    'ISSUANCE', 'ROTATION', 'REVOCATION', 'BREACH_ATTEMPT', 'QUARANTINE',
  ];
  return Array.from({ length: count }, (_, i) => {
    const svc = DEMO_SERVICES[i % DEMO_SERVICES.length];
    const evType = types[i % types.length];
    const isRejected = evType === 'BREACH_ATTEMPT';
    return {
      id: `audit-${3000 + i}`,
      timestamp: pastISO(i * 5),
      eventType: evType,
      serviceId: svc.id,
      serviceName: svc.name,
      spiffeId: svc.spiffeId,
      action: eventAction(evType),
      outcome: isRejected ? 'REJECTED' : 'SUCCESS',
      reason: isRejected ? 'Unauthorized: no local keypair registration found' : undefined,
      actorIp: isRejected ? '198.51.100.42' : undefined,
      chainHash: hashString(`${i}-${svc.id}-${evType}`),
    };
  });
}

// ── Policy Files ──
export const DEMO_POLICIES: PolicyFile[] = [
  {
    id: 'pol-001',
    name: 'time-of-day-restriction',
    rego: `package nulltrust.policy.time

default allow = false

allow {
    hour := time.now_ns() / 1000000000 / 3600 % 24
    hour >= 6
    hour <= 22
}`,
    version: '1.3.0',
    createdAt: pastISO(48 * 60),
    activatedAt: pastISO(45 * 60),
    signatureStatus: 'valid',
    signedBy: 'ed25519:4a3b...c1d2',
    isActive: true,
  },
  {
    id: 'pol-002',
    name: 'payload-size-limit',
    rego: `package nulltrust.policy.payload

default allow = false

allow {
    input.payload_bytes <= 524288  # 512 KB
    input.trust_score >= 0.3
}`,
    version: '2.0.1',
    createdAt: pastISO(30 * 60),
    activatedAt: pastISO(28 * 60),
    signatureStatus: 'valid',
    signedBy: 'ed25519:4a3b...c1d2',
    isActive: true,
  },
  {
    id: 'pol-003',
    name: 'geo-restriction-draft',
    rego: `package nulltrust.policy.geo

default allow = false

allow {
    input.geo_region == "us-east-1"
    input.trust_score >= 0.5
}`,
    version: '0.1.0',
    createdAt: pastISO(10 * 60),
    signatureStatus: 'unsigned',
    isActive: false,
  },
  {
    id: 'pol-004',
    name: 'lateral-movement-block',
    rego: `package nulltrust.policy.graph

default allow = false

allow {
    not input.is_graph_violation
    input.anomaly_score < 0.85
}`,
    version: '1.0.0',
    createdAt: pastISO(72 * 60),
    activatedAt: pastISO(70 * 60),
    signatureStatus: 'tampered',
    signedBy: 'ed25519:4a3b...c1d2',
    isActive: false,
  },
];

// ── Service Identities ──
export function generateIdentities(): ServiceIdentity[] {
  return DEMO_SERVICES.map((svc, i) => ({
    id: `ident-${svc.id}`,
    serviceId: svc.id,
    serviceName: svc.name,
    spiffeId: svc.spiffeId,
    publicKeyHash: hashString(`pubkey-${svc.id}`),
    issuedAt: pastISO((i + 1) * 15),
    expiresAt: svc.tokenExpiry,
    rotationCount: 8 + i * 3,
    isRevoked: svc.isQuarantined,
    currentToken: {
      sub: svc.spiffeId,
      purpose: ['authenticate', 'read', 'write', 'notify', 'query'][i],
      valid_time_window: `${pastISO(1)}/${svc.tokenExpiry}`,
      origin_service: svc.name,
      iat: Math.floor(Date.now() / 1000) - 60,
      exp: Math.floor(Date.now() / 1000) + (i + 1) * 10,
      jti: `jti-${Math.random().toString(36).slice(2, 10)}`,
    },
  }));
}

// ── Metrics ──
export function generateLatencyMetrics(): LatencyMetrics {
  return {
    p50Ms: 6.2,
    p95Ms: 11.8,
    p99Ms: 14.3,
    cacheHitMs: 5.1,
    cacheMissMs: 13.7,
    cacheHitRate: 0.78,
    rps: 324,
    timestamp: nowISO(),
  };
}

export function generateMeshHealth(): MeshHealthMetrics {
  return {
    totalServices: 5,
    trustedCount: 3,
    flaggedCount: 1,
    blockedCount: 1,
    quarantinedCount: 0,
    detectionRate: 0.94,
    totalDecisions: 30567,
    totalBlocks: 456,
    falsePositiveRate: 0.028,
    overallHealth: 'yellow',
  };
}

export function getNextMockEvent(index: number): WSEvent {
  const mod = index % 4;
  if (mod === 0) return { type: 'DECISION', payload: generateDecisions(1)[0] };
  if (mod === 1) return { type: 'INCIDENT', payload: generateIncidents(1)[0] };
  if (mod === 2) return { type: 'TRUST_SCORE_UPDATE', payload: { serviceId: 'payment-svc', score: 0.58, state: 'flagged' } };
  return { type: 'METRICS', payload: generateLatencyMetrics() };
}

// ── Time-Travel Scrubber History ──
// Pre-computes 60 snapshots (one per minute over the last hour).
// At T-15min the attack becomes visible in the graph state.
export function generateGraphHistory(): GraphSnapshot[] {
  const now = Date.now();
  const baseNodes = DEMO_SERVICES.map(s => ({ id: s.id, trustState: s.trustState, trustScore: s.trustScore }));
  const baseLinks = generateGraphData().links.map(l => ({ id: l.id, verdict: l.verdict, isGraphViolation: l.isGraphViolation }));

  return Array.from({ length: 60 }, (_, i): GraphSnapshot => {
    const minutesAgo = 60 - i; // index 0 = 60min ago, index 59 = 1min ago
    const attackStarted = minutesAgo <= 15; // attack visible in last 15 min

    const nodes = baseNodes.map(n => {
      if (n.id === 'inventory-svc' && attackStarted) {
        // Progressively degrade inventory-svc trust during attack window
        const decay = Math.min(0.83, (15 - minutesAgo) * 0.06);
        return { ...n, trustState: (minutesAgo <= 5 ? 'blocked' : 'flagged') as TrustState, trustScore: Math.max(0.12, n.trustScore - decay) };
      }
      return n;
    });

    const links = attackStarted
      ? baseLinks.map(l => l.id === 'inventory-svc->auth-svc' ? { ...l, verdict: 'BLOCK' as Verdict, isGraphViolation: true } : l)
      : baseLinks.map(l => l.id === 'inventory-svc->auth-svc' ? { ...l, verdict: 'ALLOW' as Verdict, isGraphViolation: false } : l);

    return { timestamp: now - minutesAgo * 60 * 1000, nodes, links };
  });
}

// ── Helpers ──
function nowISO() { return new Date().toISOString(); }
function futureISO(seconds: number) { return new Date(Date.now() + seconds * 1000).toISOString(); }
function pastISO(minutes: number)   { return new Date(Date.now() - minutes * 60 * 1000).toISOString(); }

function edge(
  source: string, target: string, verdict: Verdict,
  count: number, isGraphViolation = false
): TrafficEdge {
  return {
    id: `${source}->${target}`,
    source, target, verdict,
    requestCount: count,
    lastSeen: nowISO(),
    isGraphViolation,
  };
}

function eventAction(type?: string): string {
  const map: Record<string, string> = {
    ISSUANCE:       'New SVID issued; public key registered',
    ROTATION:       'Token rotated; new keypair registered',
    REVOCATION:     'Token revoked; blast-radius containment triggered',
    BREACH_ATTEMPT: 'Unauthorized identity-issuance attempt blocked',
    QUARANTINE:     'Service quarantined; all tokens invalidated',
  };
  return type ? (map[type] ?? 'Security Audit Event Recorded') : 'Security Audit Event Recorded';
}

function hashString(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h).toString(16).padStart(16, '0');
}
