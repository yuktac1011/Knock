// ── NullTrust REST API Client ──

import {
  Service, TrafficGraphData, Incident, AuditLogEntry,
  PolicyFile, PolicySimulationResult, ServiceIdentity,
  LatencyMetrics, MeshHealthMetrics, AttackType, AttackResult,
} from './types';

import {
  DEMO_SERVICES, generateGraphData, generateIncidents, generateAuditLog,
  DEMO_POLICIES, generateIdentities, generateLatencyMetrics, generateMeshHealth,
} from './mock-data';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
const MOCK = process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

async function get<T>(path: string): Promise<T> {
  if (MOCK) throw new Error('mock');
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  if (MOCK) throw new Error('mock');
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

// ── Services ──
export async function getServices(): Promise<Service[]> {
  if (MOCK) return Promise.resolve(DEMO_SERVICES);
  return get<Service[]>('/api/v1/services');
}

// ── Traffic Graph ──
export async function getTrafficGraph(): Promise<TrafficGraphData> {
  if (MOCK) return Promise.resolve(generateGraphData());
  return get<TrafficGraphData>('/api/v1/traffic-graph');
}

// ── Incidents ──
export async function getIncidents(limit = 50): Promise<Incident[]> {
  if (MOCK) return Promise.resolve(generateIncidents(limit));
  return get<Incident[]>(`/api/v1/incidents?limit=${limit}`);
}

// ── Audit Log ──
export async function getAuditLog(limit = 100): Promise<AuditLogEntry[]> {
  if (MOCK) return Promise.resolve(generateAuditLog(limit));
  return get<AuditLogEntry[]>(`/api/v1/audit-log?limit=${limit}`);
}

// ── Policies ──
export async function getPolicies(): Promise<PolicyFile[]> {
  if (MOCK) return Promise.resolve(DEMO_POLICIES);
  return get<PolicyFile[]>('/api/v1/policies');
}

export async function simulatePolicy(
  policyId: string
): Promise<PolicySimulationResult> {
  if (MOCK) {
    return Promise.resolve({
      policyId,
      requestsEvaluated: 8420,
      allows: 7890,
      blocks: 430,
      flags: 100,
      falsePositiveEstimate: 0.031,
      sampleBlocks: [
        { source: 'inventory-svc', target: 'auth-svc', reason: 'Graph-unreachable edge detected' },
        { source: 'payment-svc',   target: 'auth-svc', reason: 'Off-hours request (02:14 UTC)' },
      ],
    });
  }
  return post<PolicySimulationResult>(`/api/v1/policies/${policyId}/simulate`);
}

// ── Identity ──
export async function getIdentities(): Promise<ServiceIdentity[]> {
  if (MOCK) return Promise.resolve(generateIdentities());
  return get<ServiceIdentity[]>('/api/v1/identities');
}

export async function revokeToken(tokenJti: string): Promise<void> {
  if (MOCK) { console.log('[mock] revokeToken', tokenJti); return; }
  await post(`/api/v1/tokens/${tokenJti}/revoke`);
}

// ── Metrics ──
export async function getLatencyMetrics(): Promise<LatencyMetrics> {
  if (MOCK) return Promise.resolve(generateLatencyMetrics());
  return get<LatencyMetrics>('/api/v1/metrics/latency');
}

export async function getMeshHealth(): Promise<MeshHealthMetrics> {
  if (MOCK) return Promise.resolve(generateMeshHealth());
  return get<MeshHealthMetrics>('/api/v1/metrics/health');
}

// ── Attack Playground ──
export async function triggerAttack(type: AttackType): Promise<AttackResult> {
  if (MOCK) {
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
  }
  return post<AttackResult>('/api/v1/attack/simulate', { type });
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
