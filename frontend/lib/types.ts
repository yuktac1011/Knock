// ── NullTrust Frontend — Type Definitions ──

export type TrustState = 'trusted' | 'flagged' | 'blocked' | 'quarantined';
export type Verdict = 'ALLOW' | 'FLAGGED' | 'BLOCK';
export type EventType =
  | 'GRAPH_UPDATE'
  | 'INCIDENT'
  | 'DECISION'
  | 'TRUST_SCORE_UPDATE'
  | 'ALERT'
  | 'METRICS'
  | 'AUDIT_EVENT'
  | 'IDENTITY_UPDATE';

// ── Services & Graph ──

export interface Service {
  id: string;
  name: string;
  spiffeId: string;           // e.g. spiffe://nulltrust/ns/default/sa/order-svc
  trustScore: number;         // 0.0 – 1.0
  trustState: TrustState;
  tokenExpiry: string;        // ISO 8601
  lastSeen: string;
  anomalyScore: number;       // last computed anomaly score
  isQuarantined: boolean;
  callCount: number;
  blockedCount: number;
}

export interface TrafficNode {
  id: string;
  name: string;
  trustState: TrustState;
  trustScore: number;
  x?: number;
  y?: number;
}

export interface TrafficEdge {
  id: string;
  source: string;             // service id
  target: string;             // service id
  verdict: Verdict;
  requestCount: number;
  lastSeen: string;
  isGraphViolation: boolean;  // structurally unreachable edge
}

export interface TrafficGraphData {
  nodes: TrafficNode[];
  links: TrafficEdge[];
}

// ── Incidents ──

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface Incident {
  id: string;
  timestamp: string;
  severity: IncidentSeverity;
  sourceService: string;
  targetService: string;
  verdict: Verdict;
  reason: string;
  cisoReason?: string;       // plain-English CISO-mode explanation
  anomalyScore: number;
  trustScoreBefore: number;
  trustScoreAfter: number;
  isGraphViolation: boolean;
  tokenId?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  // Attack path for cinematic replay (ordered node IDs)
  attackPath?: string[];
}

// ── Decisions (real-time feed) ──

export interface DecisionEvent {
  id: string;
  timestamp: string;
  sourceService: string;
  targetService: string;
  verdict: Verdict;
  reason: string;
  cisoReason?: string;       // plain-English CISO-mode explanation
  latencyMs: number;
  cacheHit: boolean;
  anomalyScore: number;
  trustScore: number;
}

// ── Identity & Tokens ──

export interface TokenClaims {
  sub: string;               // SPIFFE ID
  purpose: string;           // intent claim
  valid_time_window: string; // e.g. "2026-08-01T10:00:00Z/2026-08-01T10:01:00Z"
  origin_service: string;
  iat: number;
  exp: number;
  jti: string;               // unique token ID for replay prevention
}

export interface ServiceIdentity {
  id: string;
  serviceId: string;
  serviceName: string;
  spiffeId: string;
  publicKeyHash: string;     // SHA-256 of public key (registry never stores private key)
  issuedAt: string;
  expiresAt: string;
  rotationCount: number;
  isRevoked: boolean;
  currentToken?: TokenClaims;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  eventType: 'ISSUANCE' | 'ROTATION' | 'REVOCATION' | 'BREACH_ATTEMPT' | 'QUARANTINE';
  serviceId?: string;
  serviceName?: string;
  spiffeId?: string;
  action: string;
  outcome: 'SUCCESS' | 'REJECTED';
  reason?: string;
  actorIp?: string;
  chainHash: string;         // hash of previous entry + this entry content
}

// ── Policies ──

export type PolicySignatureStatus = 'valid' | 'unsigned' | 'tampered' | 'expired';

export interface PolicyFile {
  id: string;
  name: string;
  rego: string;
  version: string;
  createdAt: string;
  activatedAt?: string;
  signatureStatus: PolicySignatureStatus;
  signedBy?: string;         // app-owner key fingerprint
  isActive: boolean;
}

export interface PolicySimulationResult {
  policyId: string;
  requestsEvaluated: number;
  allows: number;
  blocks: number;
  flags: number;
  falsePositiveEstimate: number;
  sampleBlocks: Array<{ source: string; target: string; reason: string }>;
}

// ── Metrics ──

export interface LatencyMetrics {
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  cacheHitMs: number;
  cacheMissMs: number;
  cacheHitRate: number;       // 0–1
  rps: number;
  timestamp: string;
}

export interface MeshHealthMetrics {
  totalServices: number;
  trustedCount: number;
  flaggedCount: number;
  blockedCount: number;
  quarantinedCount: number;
  detectionRate: number;       // 0–1
  totalDecisions: number;
  totalBlocks: number;
  falsePositiveRate: number;   // 0–1
  overallHealth: 'green' | 'yellow' | 'red';
}

// ── WebSocket Events ──

export type WSEvent =
  | { type: 'GRAPH_UPDATE'; payload: TrafficGraphData }
  | { type: 'DECISION'; payload: DecisionEvent }
  | { type: 'INCIDENT'; payload: Incident }
  | { type: 'TRUST_SCORE_UPDATE'; payload: { serviceId: string; score: number; state: TrustState } }
  | { type: 'METRICS'; payload: LatencyMetrics }
  | { type: 'ALERT'; payload: { message: string; severity: IncidentSeverity } }
  | { type: 'AUDIT_EVENT'; payload: AuditLogEntry }
  | { type: 'IDENTITY_UPDATE'; payload: ServiceIdentity };

// ── Attack Playground ──

export type AttackType =
  | 'lateral_movement'
  | 'payload_anomaly'
  | 'time_context'
  | 'force_reauth'
  | 'full_demo';

export interface AttackResult {
  attackType: AttackType;
  triggeredAt: string;
  detectedAt?: string;
  detectionTimeMs?: number;
  incidents: Incident[];
  decisions: DecisionEvent[];
  success: boolean;
}

// ── Time-Travel Scrubber ──

export interface GraphSnapshot {
  timestamp: number;         // Unix ms when snapshot was taken
  nodes: Array<{ id: string; trustState: TrustState; trustScore: number }>;
  links: Array<{ id: string; verdict: Verdict; isGraphViolation: boolean }>;
}
