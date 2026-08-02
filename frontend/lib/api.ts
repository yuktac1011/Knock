// ── NullTrust REST API Client ──

import {
  Service, TrafficGraphData, Incident, AuditLogEntry,
  PolicyFile, PolicySimulationResult, ServiceIdentity,
  LatencyMetrics, MeshHealthMetrics, AttackType, AttackResult,
  ServiceRegisterPayload, EventIngestPayload, SignUtilityResponse,
  IncidentActionPayload
} from './types';

import {
  DEMO_SERVICES, generateGraphData, generateIncidents, generateAuditLog,
  DEMO_POLICIES, generateIdentities, generateLatencyMetrics, generateMeshHealth,
} from './mock-data';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
const MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

async function get<T>(path: string): Promise<T> {
  if (MOCK) throw new Error('mock mode enabled');
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
    return res.json() as Promise<T>;
  } catch (e) {
    console.warn(`Backend GET ${path} failed, falling back to mock:`, e);
    throw e;
  }
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  if (MOCK) throw new Error('mock mode enabled');
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
    return res.json() as Promise<T>;
  } catch (e) {
    console.warn(`Backend POST ${path} failed, falling back to mock:`, e);
    throw e;
  }
}

// ── Services & Identity Registry (cert_evaluator) ──

export async function getServices(): Promise<Service[]> {
  return get<Service[]>('/v1/services').catch(() => DEMO_SERVICES);
}

export async function registerService(payload: ServiceRegisterPayload): Promise<ServiceIdentity> {
  return post<ServiceIdentity>('/v1/services/register', {
    name: payload.name,
    cluster: payload.cluster ?? 'us-east-1',
    namespace: payload.namespace ?? 'production',
    public_key: payload.public_key,
  }).catch(() => {
    const newIdent: ServiceIdentity = {
      id: `svc-${Date.now()}`,
      serviceId: `sid-${payload.name}`,
      serviceName: payload.name,
      spiffeId: `spiffe://nulltrust/ns/${payload.namespace ?? 'production'}/sa/${payload.name}`,
      publicKeyHash: `ed25519:${Math.random().toString(36).substring(2, 12)}`,
      isRevoked: false,
      lastRotated: new Date().toISOString(),
      rotationCount: 1,
    };
    return newIdent;
  });
}

export async function quarantineService(serviceId: string): Promise<{ service_id: string; status: string }> {
  return post<{ service_id: string; status: string }>(`/v1/services/${serviceId}/quarantine`).catch(() => ({
    service_id: serviceId,
    status: 'quarantined',
  }));
}

export async function releaseService(serviceId: string): Promise<{ service_id: string; status: string }> {
  return post<{ service_id: string; status: string }>(`/v1/services/${serviceId}/release`).catch(() => ({
    service_id: serviceId,
    status: 'active',
  }));
}

export async function triggerBreachAttempt(): Promise<{ breach_detected: boolean; error: string; detail: string }> {
  return post<{ breach_detected: boolean; error: string; detail: string }>('/v1/demo/breach-attempt').catch(() => ({
    breach_detected: true,
    error: 'HTTP_403_FORBIDDEN',
    detail: 'Control plane rejected unauthorized identity forge attempt. Public key hash mismatch.',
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
  return get<Incident[]>(`/v1/incidents?limit=${limit}`).catch(() => generateIncidents(limit));
}

export async function takeIncidentAction(incidentId: string, action: IncidentActionPayload['action']): Promise<Record<string, unknown>> {
  return post<Record<string, unknown>>(`/v1/incidents/${incidentId}/action`, { action }).catch(() => ({
    incident_id: incidentId,
    status: action === 'quarantine' ? 'CONTAINED' : action === 'approve' ? 'RESOLVED' : 'FALSE_POSITIVE',
    actions_taken: [`Action taken: ${action}`],
  }));
}

export async function getMeshCallGraph(): Promise<{ edges: Array<{ source: string; dest: string; is_baseline_edge: boolean; call_count: number }> }> {
  return get<{ edges: Array<{ source: string; dest: string; is_baseline_edge: boolean; call_count: number }> }>('/v1/mesh/call-graph').catch(() => ({
    edges: [
      { source: 'order-svc', dest: 'payment-svc', is_baseline_edge: true, call_count: 1420 },
      { source: 'payment-svc', dest: 'auth-svc', is_baseline_edge: true, call_count: 980 },
      { source: 'inventory-svc', dest: 'auth-svc', is_baseline_edge: false, call_count: 3 },
    ],
  }));
}

// ── Traffic Graph ──
export async function getTrafficGraph(): Promise<TrafficGraphData> {
  return get<TrafficGraphData>('/v1/traffic-graph').catch(() => generateGraphData());
}

// ── Audit Log ──
export async function getAuditLog(limit = 100): Promise<AuditLogEntry[]> {
  return get<AuditLogEntry[]>(`/v1/audit-log?limit=${limit}`).catch(() => generateAuditLog(limit));
}

// ── Policies & Ed25519 Signing (policy_engine) ──

export async function getPolicies(): Promise<PolicyFile[]> {
  return get<PolicyFile[]>('/v1/policies').catch(() => DEMO_POLICIES);
}

export async function createPolicy(name: string, regoSource: string, conditions: string[] = ['time_window']): Promise<PolicyFile> {
  return post<PolicyFile>('/v1/policies', { name, rego_source: regoSource, conditions }).catch(() => ({
    id: `pol-${Date.now()}`,
    name,
    status: 'draft',
    conditions,
    regoSource,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    author: 'admin@nulltrust.io',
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
  return post<SignUtilityResponse>('/v1/policies/generate-keys-and-sign', { rego_source: regoSource }).catch(() => ({
    rego_source: regoSource,
    ed25519_signature: 'Ed25519Sig_8f94c12a73b190e4f5a6b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9',
    public_key_base64: 'MC4CAQAwBQYDK2VwBCIEIP8Y3aK9L0X1M2N3P4Q5R6S7T8U9V0W1X2Y3Z4A5B6C7',
    verified: true,
  }));
}

export async function activatePolicy(policyId: string, signature: string, publicKey: string): Promise<PolicyFile> {
  return post<PolicyFile>(`/v1/policies/${policyId}/activate?public_key=${encodeURIComponent(publicKey)}`, {
    ed25519_signature: signature,
  }).catch(() => ({
    id: policyId,
    name: 'Activated Policy',
    status: 'active',
    conditions: ['time_window', 'spiffe_intent'],
    regoSource: 'package nulltrust.allow\ndefault allow = false',
    version: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    author: 'sec-admin',
  }));
}

// ── Identity ──
export async function getIdentities(): Promise<ServiceIdentity[]> {
  return get<ServiceIdentity[]>('/v1/identities').catch(() => generateIdentities());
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
