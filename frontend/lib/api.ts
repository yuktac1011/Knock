// ── Knock REST API Client ──

import {
  Service, TrustState, TrafficGraphData, Incident, AuditLogEntry,
  PolicyFile, PolicySimulationResult, ServiceIdentity,
  LatencyMetrics, MeshHealthMetrics, AttackType, AttackResult,
  ServiceRegisterPayload, EventIngestPayload, SignUtilityResponse,
  IncidentActionPayload, TrustPhysicsStateResponse, ImpulseApplyPayload,
  PhysicsTickResponse, CadenceRecordPayload, CadenceAnalysisResponse,
  PayloadAnalysisRequest, PayloadAnalysisResponse, AISPayload, AISResponse,
  GraphEdgeEvaluateResponse, MeshCallGraphResponse
} from './types';

import {
  DEMO_SERVICES, generateGraphData, generateIncidents, generateAuditLog,
  DEMO_POLICIES, generateIdentities, generateLatencyMetrics, generateMeshHealth,
} from './mock-data';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
const MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

async function get<T>(path: string): Promise<T> {
  if (MOCK) throw new Error('mock');
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
    return res.json() as Promise<T>;
  } catch (e: any) {
    if (e.message !== 'mock') {
      console.warn(`Backend GET ${path} failed, falling back to mock: ${e.message}`);
    }
    throw e;
  }
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  if (MOCK) throw new Error('mock');
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
    return res.json() as Promise<T>;
  } catch (e: any) {
    if (e.message !== 'mock') {
      console.warn(`Backend POST ${path} failed, falling back to mock: ${e.message}`);
    }
    throw e;
  }
}

// ── Services & Identity Registry (cert_evaluator) ──

export async function getServices(): Promise<Service[]> {
  return get<any[]>('/v1/services').then(list => {
    const backendServices = list.map(item => ({
      id: String(item.service_id || item.id || `svc-${item.name}`),
      name: item.name,
      spiffeId: item.spiffe_id || `spiffe://nulltrust/ns/${item.namespace || 'production'}/sa/${item.name}`,
      cluster: item.cluster || 'us-east-1a',
      namespace: item.namespace || 'production',
      trustScore: typeof item.trust_score === 'number' ? item.trust_score : 1.0,
      trustState: (item.status === 'QUARANTINED' || item.status === 'quarantined' ? 'quarantined' : (item.trust_score ?? 1.0) >= 0.8 ? 'trusted' : (item.trust_score ?? 1.0) >= 0.4 ? 'flagged' : 'blocked') as TrustState,
      tokenExpiry: new Date(Date.now() + 60000).toISOString(),
      lastSeen: item.created_at || new Date().toISOString(),
      anomalyScore: 0.08,
      isQuarantined: item.status === 'QUARANTINED' || item.status === 'quarantined',
      callCount: 1420,
      blockedCount: (item.status === 'QUARANTINED' || item.status === 'quarantined') ? 12 : 0,
    })) as Service[];

    // Merge DEMO_SERVICES with backend services so dummy graph never disappears
    const allServices = [...DEMO_SERVICES];
    for (const bs of backendServices) {
      const idx = allServices.findIndex(s => s.name === bs.name);
      if (idx === -1) {
        allServices.push(bs);
      } else {
        allServices[idx] = { ...allServices[idx], ...bs };
      }
    }
    return allServices;
  }).catch(() => DEMO_SERVICES);
}

export async function registerService(payload: ServiceRegisterPayload): Promise<ServiceIdentity> {
  return post<any>('/v1/services/register', {
    name: payload.name,
    cluster: payload.cluster ?? 'us-east-1a',
    namespace: payload.namespace ?? 'production',
    public_key: payload.public_key,
  }).then(item => ({
    id: String(item.service_id || item.id || `svc-${payload.name}`),
    serviceId: String(item.service_id || item.id || `sid-${payload.name}`),
    serviceName: item.name || payload.name,
    spiffeId: item.spiffe_id || `spiffe://nulltrust/ns/${payload.namespace ?? 'production'}/sa/${payload.name}`,
    publicKeyHash: item.public_key || item.public_key_hash || `ed25519:${Math.random().toString(36).substring(2, 12)}`,
    isRevoked: item.status === 'QUARANTINED',
    lastRotated: item.created_at || new Date().toISOString(),
    rotationCount: 1,
  })).catch(() => ({
    id: `svc-${Date.now()}`,
    serviceId: `sid-${payload.name}`,
    serviceName: payload.name,
    spiffeId: `spiffe://nulltrust/ns/${payload.namespace ?? 'production'}/sa/${payload.name}`,
    publicKeyHash: `ed25519:${Math.random().toString(36).substring(2, 12)}`,
    isRevoked: false,
    lastRotated: new Date().toISOString(),
    rotationCount: 1,
  }));
}

function toUUID(str: string): string {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (uuidRegex.test(str)) return str;

  const serviceUUIDMap: Record<string, string> = {
    'auth-svc': '00000000-0000-0000-0000-000000000001',
    'inventory-svc': '00000000-0000-0000-0000-000000000002',
    'payment-svc': '00000000-0000-0000-0000-000000000003',
    'order-svc': '00000000-0000-0000-0000-000000000004',
    'billing-service': '00000000-0000-0000-0000-000000000005',
    'user-svc': '00000000-0000-0000-0000-000000000006',
    'notification-service': '00000000-0000-0000-0000-000000000007',
  };

  return serviceUUIDMap[str] || '00000000-0000-0000-0000-000000000001';
}

export async function quarantineService(serviceId: string): Promise<{ service_id: string; status: string }> {
  const validUUID = toUUID(serviceId);
  return post<{ service_id: string; status: string }>(`/v1/services/${validUUID}/quarantine`).catch(() => ({
    service_id: serviceId,
    status: 'QUARANTINED',
  }));
}

export async function releaseService(serviceId: string): Promise<{ service_id: string; status: string }> {
  const validUUID = toUUID(serviceId);
  return post<{ service_id: string; status: string }>(`/v1/services/${validUUID}/release`).catch(() => ({
    service_id: serviceId,
    status: 'ACTIVE',
  }));
}

export async function triggerBreachAttempt(): Promise<{ breach_detected: boolean; error: string; detail: string }> {
  return post<{ breach_detected: boolean; error: string; detail: string }>('/v1/demo/breach-attempt').catch(() => ({
    breach_detected: true,
    error: 'Mock Breach Detected',
    detail: 'Lateral movement from edge-router to database successfully intercepted.',
  }));
}

// ── Events, Traffic Ingestion & Incidents (anomaly_detector) ──

export async function ingestTrafficEvent(payload: EventIngestPayload): Promise<Record<string, unknown>> {
  return post<Record<string, unknown>>('/v1/events/ingest', payload).catch(() => ({
    event_id: `evt-${Date.now()}`,
    timestamp: new Date().toISOString(),
    source_service_id: payload.source_service_id,
    dest_service_id: payload.dest_service_id,
    decision: payload.geo_origin === 'UNKNOWN' || (payload.payload_size_bytes ?? 0) > 10000 ? 'BLOCK' : 'ALLOW',
    reason: payload.geo_origin === 'UNKNOWN' ? 'BLOCKED: Structurally unreachable edge / lateral movement' : 'ALLOW: Normal RPC',
    anomaly_score: payload.geo_origin === 'UNKNOWN' ? 0.94 : 0.08,
    latency_ms: 2.1,
  }));
}

export async function getIncidents(limit = 50): Promise<Incident[]> {
  return get<any[]>(`/v1/incidents?limit=${limit}`)
    .then(list => {
      const backendIncidents = (list || []).map((item, index) => ({
        id: item.incident_id || `inc-backend-${index}`,
        timestamp: item.opened_at || new Date().toISOString(),
        severity: item.severity || 'high',
        sourceService: item.source_service || 'unknown-svc',
        targetService: item.target_service || 'unknown-svc',
        verdict: item.status === 'OPEN' ? 'FLAGGED' : 'BLOCK',
        reason: item.reason || 'Incident triggered by anomalous behavior',
        anomalyScore: item.anomaly_score || 0.95,
        trustScoreBefore: item.trust_score_before || 0.8,
        trustScoreAfter: item.trust_score_after || 0.2,
        isGraphViolation: item.is_graph_violation || false,
      } as Incident));

      const demo = generateIncidents(15);
      return [...backendIncidents, ...demo];
    })
    .catch(() => generateIncidents(limit));
}

export async function takeIncidentAction(incidentId: string, action: IncidentActionPayload['action']): Promise<Record<string, unknown>> {
  return post<Record<string, unknown>>(`/v1/incidents/${incidentId}/action`, { action }).catch(() => ({
    incident_id: incidentId,
    status: action === 'quarantine' ? 'CONTAINED' : action === 'approve' ? 'RESOLVED' : 'FALSE_POSITIVE',
    actions_taken: [`Action taken: ${action}`],
  }));
}

export async function getMeshCallGraph(): Promise<{ edges: Array<{ source: string; dest: string; is_baseline_edge: boolean; call_count: number }> }> {
  const dummyEdges = generateGraphData().links.map(l => ({
    source: l.source,
    dest: l.target,
    is_baseline_edge: !l.isGraphViolation,
    call_count: l.requestCount
  }));

  return get<{ edges: Array<{ source: string; dest: string; is_baseline_edge: boolean; call_count: number }> }>('/v1/mesh/call-graph').then(res => {
    return { edges: [...dummyEdges, ...(res.edges || [])] };
  }).catch(() => ({
    edges: dummyEdges
  }));
}

// ── Traffic Graph ──
export async function getTrafficGraph(): Promise<TrafficGraphData> {
  try {
    const [services, graph] = await Promise.all([
      getServices(),
      getMeshCallGraph()
    ]);
    
    return {
      nodes: services.map(s => ({
        id: s.id,
        name: s.name,
        trustScore: s.trustScore,
        trustState: s.trustState
      })),
      links: graph.edges.map(e => ({
        id: `edge-${e.source}-${e.dest}`,
        source: e.source,
        target: e.dest,
        verdict: e.is_baseline_edge ? 'ALLOW' : 'BLOCK',
        requestCount: e.call_count,
        lastSeen: new Date().toISOString(),
        isGraphViolation: !e.is_baseline_edge
      }))
    };
  } catch (err) {
    console.error('getTrafficGraph failed:', err);
    return { nodes: [], links: [] };
  }
}

// ── Audit Log ──
export async function getAuditLog(limit = 100): Promise<AuditLogEntry[]> {
  return get<AuditLogEntry[]>(`/v1/audit-log?limit=${limit}`)
    .then(list => (list && list.length > 0 ? list : generateAuditLog(limit)))
    .catch(() => generateAuditLog(limit));
}

// ── Policies & Ed25519 Signing (policy_engine) ──

export async function getPolicies(): Promise<PolicyFile[]> {
  return get<any[]>('/v1/policies').then(list => {
    const backendPolicies = list.map(p => ({
      id: String(p.policy_id || p.id),
      name: p.name,
      regoSource: p.rego_source || p.regoSource,
      conditions: p.conditions || [],
      status: p.status || 'draft',
      version: p.version || 1,
      createdAt: p.created_at || p.createdAt || new Date().toISOString(),
      signatureStatus: p.signature_verified ? 'valid' : 'unsigned',
    } as PolicyFile));

    const allPolicies = [...DEMO_POLICIES];
    for (const bp of backendPolicies) {
      const idx = allPolicies.findIndex(p => p.name === bp.name);
      if (idx === -1) {
        allPolicies.push(bp);
      } else {
        allPolicies[idx] = { ...allPolicies[idx], ...bp };
      }
    }
    return allPolicies;
  }).catch(() => DEMO_POLICIES);
}

export async function createPolicy(name: string, regoSource: string, conditions: string[] = ['time_window']): Promise<PolicyFile> {
  return post<any>('/v1/policies', { name, rego_source: regoSource, conditions }).then(p => ({
    id: String(p.policy_id || p.id),
    name: p.name,
    regoSource: p.rego_source || p.regoSource,
    conditions: p.conditions || [],
    status: p.status || 'draft',
    version: p.version || 1,
    createdAt: p.created_at || p.createdAt || new Date().toISOString(),
    signatureStatus: p.signature_verified ? 'valid' : 'unsigned',
  } as PolicyFile)).catch(() => ({
    id: `pol-${Date.now()}`,
    name,
    status: 'draft',
    conditions,
    regoSource,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    author: 'admin@knock.io',
  }));
}

export async function simulatePolicy(policyId: string): Promise<PolicySimulationResult> {
  return post<PolicySimulationResult>(`/v1/policies/${policyId}/simulate`).catch(() => ({
    policyId,
    requestsEvaluated: 8420,
    allows: 7890,
    blocks: 430,
    flags: 100,
    falsePositiveEstimate: 0.031,
    sampleBlocks: [
      { source: 'inventory-svc', target: 'auth-svc', reason: 'Graph-unreachable edge detected' },
      { source: 'payment-svc', target: 'auth-svc', reason: 'Off-hours request (02:14 UTC)' },
    ],
  }));
}

export async function generatePolicyKeysAndSign(regoSource: string): Promise<SignUtilityResponse> {
  return post<any>('/v1/policies/generate-keys-and-sign', { rego_source: regoSource })
    .then(res => ({
      rego_source: regoSource,
      ed25519_signature: res.ed25519_signature,
      public_key_base64: res.app_owner_public_key,
      verified: true
    }))
    .catch(() => ({
    rego_source: regoSource,
    ed25519_signature: 'Ed25519Sig_8f94c12a73b190e4f5a6b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9',
    public_key_base64: 'MC4CAQAwBQYDK2VwBCIEIP8Y3aK9L0X1M2N3P4Q5R6S7T8U9V0W1X2Y3Z4A5B6C7',
    verified: true,
  }));
}

export async function activatePolicy(policyId: string, signature: string, publicKey?: string): Promise<PolicyFile> {
  const pk = publicKey || 'MC4CAQAwBQYDK2VwBCIEIP8Y3aK9L0X1M2N3P4Q5R6S7T8U9V0W1X2Y3Z4A5B6C7';
  return post<any>(`/v1/policies/${policyId}/activate?public_key=${encodeURIComponent(pk)}`, {
    ed25519_signature: signature,
  }).then(p => ({
    id: String(p.policy_id || p.id),
    name: p.name,
    regoSource: p.rego_source || p.regoSource,
    conditions: p.conditions || [],
    status: p.status || 'draft',
    version: p.version || 1,
    createdAt: p.created_at || p.createdAt || new Date().toISOString(),
    signatureStatus: p.signature_verified ? 'valid' : 'unsigned',
  } as PolicyFile)).catch(() => ({
    id: policyId,
    name: 'Activated Policy',
    status: 'active',
    conditions: ['time_window', 'spiffe_intent'],
    regoSource: 'package knock.allow\ndefault allow = false',
    version: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    author: 'sec-admin',
  }));
}

// ── Identity ──
export async function getIdentities(): Promise<ServiceIdentity[]> {
  return get<any[]>('/v1/services').then(list => list.map(item => ({
    id: String(item.service_id || item.id || `svc-${item.name}`),
    serviceId: String(item.service_id || item.id || `sid-${item.name}`),
    serviceName: item.name,
    spiffeId: item.spiffe_id || `spiffe://knock/ns/${item.namespace || 'production'}/sa/${item.name}`,
    publicKeyHash: item.public_key || `ed25519:${Math.random().toString(36).substring(2, 12)}`,
    isRevoked: item.status === 'QUARANTINED' || item.status === 'quarantined',
    lastRotated: item.created_at || item.registered_at || new Date().toISOString(),
    expiresAt: item.expires_at || new Date(Date.now() + 60000).toISOString(),
    rotationCount: 1,
  })));
}

export async function revokeToken(tokenJti: string): Promise<void> {
  await post(`/v1/tokens/${tokenJti}/revoke`).catch(() => console.log('[mock] revokeToken', tokenJti));
}

// ── Metrics ──
export async function getLatencyMetrics(): Promise<LatencyMetrics> {
  return get<LatencyMetrics>('/v1/metrics/latency').catch(() => generateLatencyMetrics());
}

export async function getDetectionRateMetrics(): Promise<{ total_requests: number; blocked_requests: number; flagged_requests: number; detection_rate_pct: number; false_positive_rate_pct: number }> {
  return get<{ total_requests: number; blocked_requests: number; flagged_requests: number; detection_rate_pct: number; false_positive_rate_pct: number }>('/v1/metrics/detection-rate').catch(() => ({
    total_requests: 14280,
    blocked_requests: 842,
    flagged_requests: 120,
    detection_rate_pct: 98.4,
    false_positive_rate_pct: 1.1,
  }));
}

export async function getMeshHealth(): Promise<MeshHealthMetrics> {
  return get<MeshHealthMetrics>('/v1/metrics/health').catch(() => generateMeshHealth());
}

// ── Attack Playground ──
export async function triggerAttack(type: AttackType): Promise<AttackResult> {
  return post<AttackResult>('/v1/attack/simulate', { type }).catch(async () => {
    await new Promise(r => setTimeout(r, 800));
    return {
      attackType: type,
      triggeredAt: new Date().toISOString(),
      detectedAt: new Date(Date.now() + 420).toISOString(),
      detectionTimeMs: 420,
      incidents: generateIncidents(2),
      decisions: [],
      success: true,
    };
  });
}

// ── Flagship 1: Trust Momentum Engine ──
export async function getTrustPhysicsState(serviceId: string): Promise<TrustPhysicsStateResponse> {
  return get<TrustPhysicsStateResponse>(`/v1/trust-momentum/${serviceId}`).catch(() => ({
    service_id: serviceId,
    trust_position: 0.92,
    velocity: -0.04,
    damping_factor: 0.85,
    spring_constant: 0.12,
    last_updated_at: new Date().toISOString(),
  }));
}

export async function applyTrustImpulse(serviceId: string, anomalySeverity: number, deltaTime = 1.0): Promise<PhysicsTickResponse> {
  return post<PhysicsTickResponse>(`/v1/trust-momentum/${serviceId}/impulse`, {
    anomaly_severity: anomalySeverity,
    delta_time: deltaTime,
  }).catch(() => ({
    service_id: serviceId,
    old_trust: 0.92,
    new_trust: Math.max(0.0, 0.92 - anomalySeverity * 0.4),
    new_velocity: -anomalySeverity * 0.5,
    impulse_applied: roundVal(-anomalySeverity * 0.5, 4),
    recovery_force: 0.08,
  }));
}

// ── Flagship 2: Cadence Fingerprinting ──
export async function getCadenceFingerprint(serviceId: string): Promise<CadenceAnalysisResponse> {
  return get<CadenceAnalysisResponse>(`/v1/cadence/${serviceId}`).catch(() => ({
    service_id: serviceId,
    kl_divergence: 0.28,
    cadence_drift_anomaly: false,
    live_histogram: { '0-10ms': 0.1, '10-50ms': 0.7, '50-200ms': 0.15, '200-1000ms': 0.04, '>1000ms': 0.01 },
    baseline_histogram: { '0-10ms': 0.08, '10-50ms': 0.72, '50-200ms': 0.14, '200-1000ms': 0.05, '>1000ms': 0.01 },
    sample_count: 1480,
  }));
}

export async function recordCadenceInterval(serviceId: string, interArrivalTimeMs: number): Promise<CadenceAnalysisResponse> {
  return post<CadenceAnalysisResponse>(`/v1/cadence/${serviceId}/record`, {
    inter_arrival_time_ms: interArrivalTimeMs,
  }).catch(() => ({
    service_id: serviceId,
    kl_divergence: interArrivalTimeMs < 5 || interArrivalTimeMs > 500 ? 1.84 : 0.32,
    cadence_drift_anomaly: interArrivalTimeMs < 5 || interArrivalTimeMs > 500,
    live_histogram: { '0-10ms': interArrivalTimeMs < 10 ? 0.6 : 0.05, '10-50ms': 0.3, '50-200ms': 0.1, '200-1000ms': 0.03, '>1000ms': 0.02 },
    baseline_histogram: { '0-10ms': 0.08, '10-50ms': 0.72, '50-200ms': 0.14, '200-1000ms': 0.05, '>1000ms': 0.01 },
    sample_count: 1481,
  }));
}

// ── Flagship 3: Payload Entropy Drift ──
export async function analyzePayloadEntropy(serviceId: string, payloadData: string): Promise<PayloadAnalysisResponse> {
  return post<PayloadAnalysisResponse>(`/v1/payload-entropy/${serviceId}/analyze`, {
    payload_data: payloadData,
  }).catch(() => {
    const curr = computeMockEntropy(payloadData);
    const avg = 3.2;
    const stddev = 0.4;
    const delta = Math.abs(curr - avg);
    return {
      service_id: serviceId,
      current_entropy: roundVal(curr, 4),
      rolling_avg_entropy: avg,
      rolling_stddev: stddev,
      entropy_delta: roundVal(delta, 4),
      is_anomaly: delta > 3 * stddev,
    };
  });
}

// ── Flagship 4: AIS Negative Selection ──
export async function evaluateImmuneResponse(serviceId: string, payloadData: string): Promise<AISResponse> {
  return post<AISResponse>(`/v1/immune-system/${serviceId}/evaluate`, {
    payload_data: payloadData,
  }).catch(() => {
    const isAnomaly = payloadData.includes('UNION SELECT') || payloadData.includes('../..') || payloadData.includes('exec') || payloadData.includes('system(');
    return {
      service_id: serviceId,
      is_non_self_anomaly: isAnomaly,
      matched_detectors: isAnomaly ? ['non_self_sqli_pattern_v2', 'non_self_path_traversal_v1'] : [],
      total_active_detectors: 256,
    };
  });
}

// ── Graph Intelligence Engine ──
export async function evaluateGraphEdge(sourceServiceId: string, destServiceId: string): Promise<GraphEdgeEvaluateResponse> {
  return post<GraphEdgeEvaluateResponse>('/v1/mesh/evaluate-edge', {
    source_service_id: sourceServiceId,
    dest_service_id: destServiceId,
  }).catch(() => {
    const isNovel = sourceServiceId === 'inventory-svc' && destServiceId === 'auth-svc';
    return {
      source_service_id: sourceServiceId,
      dest_service_id: destServiceId,
      is_novel_edge: isNovel,
      is_graph_violation: isNovel,
      call_count: isNovel ? 1 : 450,
      verdict: isNovel ? 'BLOCK' : 'ALLOW',
      reason: isNovel
        ? 'Graph-unreachable edge violation: inventory-svc has no historical topology path to auth-svc'
        : 'Valid baseline topology call graph edge.',
    };
  });
}

// ── Internal Helpers ──
function roundVal(n: number, decimals = 2): number {
  return Number(n.toFixed(decimals));
}

function computeMockEntropy(str: string): number {
  if (!str) return 0;
  const freq: Record<string, number> = {};
  for (const char of str) freq[char] = (freq[char] || 0) + 1;
  let entropy = 0;
  for (const char in freq) {
    const p = freq[char] / str.length;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

// ── Export helpers ──
export function exportAsCSV(data: Record<string, unknown>[], filename: string) {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const rows = data.map(r =>
    headers.map(h => JSON.stringify(r[h] ?? '')).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  download(csv, `${filename}.csv`, 'text/csv');
}

export function exportAsJSON(data: unknown, filename: string) {
  download(JSON.stringify(data, null, 2), `${filename}.json`, 'application/json');
}

function download(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
