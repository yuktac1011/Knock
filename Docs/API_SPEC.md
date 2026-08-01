# API Specification — SentinelMesh Control-Plane API

Base URL: `https://api.sentinelmesh.local/v1`
Auth: `Authorization: Bearer <JWT>` (human users — dashboard/mobile). Service-to-service auth uses separate SVID/mTLS, not this API.

---

## Identity & Services

### `GET /services`
List all registered service identities.
**Response 200**
```json
[
  {
    "service_id": "uuid",
    "name": "payments-service",
    "status": "active",
    "expires_at": "2026-08-01T12:00:00Z"
  }
]
```

### `POST /services/register`
Manually register a service (auto-onboarding covers most cases; this is the manual fallback).
**Body**
```json
{ "name": "string", "cluster": "string", "namespace": "string" }
```

### `POST /services/{service_id}/quarantine`
Immediately revoke active tokens for a service and mark it quarantined.
**Response 200**
```json
{ "service_id": "uuid", "status": "quarantined", "revoked_tokens": 3 }
```

### `POST /services/{service_id}/release`
Release a service from quarantine after review.

---

## Policies

### `GET /policies`
List all policies with status (draft/active/archived).

### `POST /policies`
Create a new policy.
**Body**
```json
{
  "name": "business-hours-only-payments-access",
  "rego_source": "package sentinelmesh...",
  "conditions": ["time_window", "geo_allowlist"]
}
```

### `POST /policies/{policy_id}/simulate`
Dry-run a policy against historical traffic without enforcing it.
**Response 200**
```json
{
  "would_block_count": 42,
  "would_flag_count": 118,
  "sample_blocked_events": ["event_id", "..."]
}
```

### `POST /policies/{policy_id}/activate`
Promote a simulated/draft policy to active enforcement.
**Body**
```json
{ "ed25519_signature": "string (base64, signed by app-owner private key)" }
```
**Response 403** (if signature missing/invalid)
```json
{ "error": { "code": "unsigned_policy", "message": "Policy must carry a valid Ed25519 signature from a registered app-owner key before activation." } }
```

---

## Events & Incidents

### `GET /events?service_id=&decision=&from=&to=`
Query request event log (audit trail), filterable.

### `GET /incidents?status=open`
List incidents by status.

### `POST /incidents/{incident_id}/action`
Take an action on an incident (used by both web and mobile).
**Body**
```json
{ "action": "quarantine | approve | dismiss_false_positive" }
```

---

## Real-Time (WebSocket)

### `WS /stream/mesh`
Streams live events for the dashboard graph.
**Message format**
```json
{
  "type": "request_event | incident_opened | incident_resolved",
  "payload": { "...": "..." }
}
```

---

## Trust & Graph

### `GET /services/{service_id}/trust-score`
Returns the live, continuously-decaying trust score for a service.
**Response 200**
```json
{ "service_id": "uuid", "current_score": 0.42, "last_updated_at": "timestamp", "decay_events": 3 }
```

### `GET /mesh/call-graph`
Returns the learned service-to-service call graph, used to power both the dashboard visualization and graph-based lateral-movement detection.
**Response 200**
```json
{
  "edges": [
    { "source": "uuid", "dest": "uuid", "is_baseline_edge": true, "call_count": 1204 }
  ]
}
```

### `POST /demo/breach-attempt`
Triggers the live "compromised control plane" demo scenario — attempts to forge an identity for an unregistered service against the Identity Registry and returns the (expected) rejection, for the on-stage proof described in ARCHITECTURE.md §4.1.
**Response 403**
```json
{ "status": "rejected", "reason": "Registry holds no private key material to sign a valid identity on the caller's behalf.", "logged_to_audit": true }
```

## Mobile-Specific

### `POST /devices/register`
Register a device token for push notifications.
**Body**
```json
{ "user_id": "uuid", "device_token": "string", "platform": "ios | android" }
```

### `POST /incidents/{incident_id}/mobile-action`
Same as `/incidents/{id}/action`, but requires an additional `biometric_verified: true` flag in the body for destructive actions (`quarantine`).

---

## Orchestration (n8n Integration)

### `POST /webhooks/n8n/incident`
Outbound webhook the Control-Plane API calls into n8n whenever an incident opens — n8n takes it from here to fan out notifications. Configured as an n8n Webhook Trigger node URL.
**Body**
```json
{ "incident_id": "uuid", "severity": "string", "source_service": "string", "dest_service": "string", "reason": "string" }
```

### `POST /demo/trigger-attack`
Called by the n8n "Run Attack Demo" workflow button to reproducibly kick off the lateral-movement simulation for live presentation.
**Response 200**
```json
{ "status": "simulation_started", "run_id": "uuid" }
```

## Metrics

### `GET /metrics/latency`
Returns P50/P95/P99 proxy overhead per service, for the latency dashboard widget.

### `GET /metrics/detection-rate`
Returns rolling detection-rate and false-positive-rate stats — used to validate against the evaluation rubric (≤15ms latency, high detection rate).

---

## Error Format (all endpoints)
```json
{ "error": { "code": "string", "message": "human-readable", "request_id": "uuid" } }
```

## Rate Limits
- Human-user endpoints: 60 req/min per user
- WebSocket: 1 connection per session, server-side fan-out (no client polling)
