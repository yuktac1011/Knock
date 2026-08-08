// ── Knock Frontend — Type Definitions ──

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
  cluster?: string;
  namespace?: string;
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
  isQuarantined?: boolean;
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

export interface GraphSnapshot {
  timestamp: string;
  data: TrafficGraphData;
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
  anomalyScore: number;
  trustScoreBefore: number;
  trustScoreAfter: number;
  isGraphViolation: boolean;
  tokenId?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  status?: 'OPEN' | 'CONTAINED' | 'RESOLVED' | 'FALSE_POSITIVE';
  actionTaken?: string;
}

// ── Decisions (real-time feed) ──

export interface DecisionEvent {
  id: string;
  timestamp: string;
  sourceService: string;
  targetService: string;
  verdict: Verdict;
  reason: string;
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
  iat?: number;
  exp?: number;
  jti?: string;
  key_id?: string;
}

export interface ServiceIdentity {
  id: string;
  serviceId: string;
  serviceName: string;
  spiffeId: string;
  publicKeyHash: string;
  isRevoked: boolean;
  lastRotated?: string;
  issuedAt?: string;
  expiresAt?: string;
  rotationCount: number;
  currentToken?: TokenClaims;
}

// ── Audit Log ──

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  eventType?: 'ISSUANCE' | 'ROTATION' | 'REVOCATION' | 'BREACH_ATTEMPT' | 'QUARANTINE';
  serviceId?: string;
  serviceName?: string;
  spiffeId?: string;
  actor?: string;
  action: string;
  outcome?: string;
  target?: string;
  detail?: string;
  reason?: string;
  ip?: string;
  actorIp?: string;
  hash?: string;
  chainHash?: string;
}

// ── Policies ──

export type PolicyStatus = 'draft' | 'simulated' | 'active';

export interface PolicyFile {
  id: string;
  name: string;
  status?: PolicyStatus;
  conditions?: string[];
  regoSource?: string;
  rego?: string;
  version: number | string;
  createdAt: string;
  updatedAt?: string;
  activatedAt?: string;
  author?: string;
  signatureStatus?: 'valid' | 'unsigned' | 'tampered';
  signedBy?: string;
  isActive?: boolean;
  simulatedStats?: {
    totalRequests: number;
    blocks: number;
    falsePositiveRate: number;
  };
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
  | 'full_demo'
  | 'token_replay'
  | 'tampered_policy';

export interface AttackResult {
  attackType: AttackType;
  triggeredAt: string;
  detectedAt?: string;
  detectionTimeMs?: number;
  incidents: Incident[];
  decisions: DecisionEvent[];
  success: boolean;
  verdict?: Verdict;
  latencyMs?: number;
  reason?: string;
  trustScoreBefore?: number;
  trustScoreAfter?: number;
  isQuarantined?: boolean;
  mitreId?: string;
  details?: string;
}

// ── Backend Features API Payloads & Responses ──

export interface ServiceRegisterPayload {
  name: string;
  cluster?: string;
  namespace?: string;
  public_key?: string;
}

export interface EventIngestPayload {
  source_service_id: string;
  dest_service_id: string;
  geo_origin?: string;
  payload_size_bytes?: number;
  hour_of_day?: number;
  call_frequency?: number;
  payload_hash?: string;
}

export interface SignUtilityRequest {
  rego_source: string;
}

export interface SignUtilityResponse {
  rego_source: string;
  ed25519_signature: string;
  public_key_base64: string;
  verified: boolean;
}

// ── Flagship 1: Trust Momentum Engine ──

export interface TrustPhysicsStateResponse {
  service_id: string;
  trust_position: number;
  velocity: number;
  damping_factor: number;
  spring_constant: number;
  last_updated_at: string;
}

export interface ImpulseApplyPayload {
  anomaly_severity: number;
  delta_time?: number;
}

export interface PhysicsTickResponse {
  service_id: string;
  old_trust: number;
  new_trust: number;
  new_velocity: number;
  impulse_applied: number;
  recovery_force: number;
}

// ── Flagship 2: Cadence Fingerprinting ──

export interface CadenceRecordPayload {
  inter_arrival_time_ms: number;
}

export interface CadenceAnalysisResponse {
  service_id: string;
  kl_divergence: number;
  cadence_drift_anomaly: boolean;
  live_histogram: Record<string, number>;
  baseline_histogram: Record<string, number>;
  sample_count: number;
}

// ── Flagship 3: Payload Entropy Drift ──

export interface PayloadAnalysisRequest {
  payload_data: string;
}

export interface PayloadAnalysisResponse {
  service_id: string;
  current_entropy: number;
  rolling_avg_entropy: number;
  rolling_stddev: number;
  entropy_delta: number;
  is_anomaly: boolean;
}

// ── Flagship 4: AIS Negative Selection ──

export interface AISPayload {
  payload_data: string;
}

export interface AISResponse {
  service_id: string;
  is_non_self_anomaly: boolean;
  matched_detectors: string[];
  total_active_detectors: number;
}

// ── Graph Intelligence Engine ──

export interface GraphEdgeEvaluatePayload {
  source_service_id: string;
  dest_service_id: string;
}

export interface GraphEdgeEvaluateResponse {
  source_service_id: string;
  dest_service_id: string;
  is_novel_edge: boolean;
  is_graph_violation: boolean;
  call_count: number;
  verdict: 'ALLOW' | 'BLOCK';
  reason: string;
}

export interface MeshCallGraphResponse {
  edges: {
    source: string;
    dest: string;
    is_baseline_edge: boolean;
    call_count: number;
  }[];
}

export interface IncidentActionPayload {
  action: 'quarantine' | 'approve' | 'dismiss_false_positive';
}
