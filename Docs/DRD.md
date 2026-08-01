# Design & Data Requirements Document (DRD) — SentinelMesh

## 1. Purpose
Defines the data model, storage design, and UI/UX design requirements underpinning SentinelMesh — bridges the PRD/SRS ("what/why") to the implementation ("how the data and interfaces are shaped").

## 2. Data Model

### 2.1 Core Entities

**Service Identity**
```
{
  "service_id": "uuid",
  "name": "string",
  "public_key": "string (registered by the service itself — no private key ever stored)",
  "svid": "string (cert/token reference)",
  "issued_at": "timestamp",
  "expires_at": "timestamp",
  "status": "enum(active, flagged, quarantined, revoked)",
  "registered_at": "timestamp",
  "metadata": { "cluster": "string", "namespace": "string" }
}
```

**Identity Audit Log Entry** *(append-only, publicly viewable — de-privileged issuance model)*
```
{
  "log_id": "uuid",
  "service_id": "uuid",
  "event_type": "enum(issued, rotated, revoked, quarantined)",
  "timestamp": "timestamp",
  "actor": "string (system | user_id)"
}
```

**Token Claims** *(intent-bound, embedded in issued JWT/SVID)*
```
{
  "sub": "service_id",
  "purpose": "string (e.g. read-payments, write-orders)",
  "valid_time_window": { "from": "HH:MM", "to": "HH:MM" },
  "origin_service": "service_id",
  "iat": "timestamp",
  "exp": "timestamp"
}
```

**Policy**
```
{
  "policy_id": "uuid",
  "name": "string",
  "rego_source": "text",
  "conditions": ["time_window", "geo_allowlist", "payload_anomaly_threshold"],
  "version": "int",
  "created_by": "user_id",
  "created_at": "timestamp",
  "status": "enum(draft, simulated, active, archived)",
  "ed25519_signature": "string (base64, signed by app-owner private key; required before status can become 'active')",
  "signed_by": "user_id",
  "app_owner_public_key": "string (published; used by policy loader to verify signature)",
  "signature_verified": "boolean"
}
```

**Request Event (audit log)**
```
{
  "event_id": "uuid",
  "timestamp": "timestamp",
  "source_service_id": "uuid",
  "dest_service_id": "uuid",
  "decision": "enum(allow, flag, block)",
  "reason": "string (human-readable)",
  "anomaly_score": "float",
  "geo_origin": "string",
  "payload_hash": "string",
  "payload_shape_vector": "float[]",
  "graph_edge_novel": "boolean (true if this source-dest pair is structurally unreachable per the learned call graph)",
  "trust_score_at_decision": "float (source service's trust score at the moment of this decision)",
  "latency_ms": "float"
}
```

**Baseline Profile (per service)**
```
{
  "service_id": "uuid",
  "avg_calls_per_min": "float",
  "typical_destinations": ["service_id"],
  "payload_shape_centroid": "float[]",
  "typical_hours": ["int"],
  "typical_geo_origins": ["string"],
  "last_trained_at": "timestamp"
}
```

**Call Graph Edge** *(learned service-to-service topology, powers graph-based lateral movement detection)*
```
{
  "source_service_id": "uuid",
  "dest_service_id": "uuid",
  "first_seen_at": "timestamp",
  "call_count": "int",
  "is_baseline_edge": "boolean (true once observed consistently over the training window)"
}
```

**Trust Score Record** *(continuous trust-decay model, one live record per service)*
```
{
  "service_id": "uuid",
  "current_score": "float (0.0-1.0)",
  "last_updated_at": "timestamp",
  "decay_events": "int (count of anomaly-triggered drops)",
  "recovery_rate": "float (score gained per interval of clean behavior)"
}
```

**Incident**
```
{
  "incident_id": "uuid",
  "triggering_event_ids": ["uuid"],
  "status": "enum(open, acknowledged, contained, resolved, false_positive)",
  "assigned_to": "user_id",
  "opened_at": "timestamp",
  "resolved_at": "timestamp",
  "actions_taken": ["string"]
}
```

**User (dashboard/mobile)**
```
{
  "user_id": "uuid",
  "role": "enum(soc_engineer, platform_engineer, ciso_readonly)",
  "email": "string",
  "device_tokens": ["string (for push)"],
  "biometric_enabled": "boolean"
}
```

### 2.2 Storage Design
- **PostgreSQL**: Service Identity, Policy, Incident, User (relational, durable, needs joins/audit queries)
- **Redis**: active session tokens, rate-limit counters, hot baseline cache (fast read for proxy hot path)
- **Time-series store (or Postgres partitioned table for demo)**: Request Event log — high write volume, append-only
- **Event bus (Redis Streams/Kafka)**: transient pub/sub between proxy → policy engine → dashboard/mobile, not persisted long-term

### 2.3 Data Retention
- Request events: 30-day hot retention, archived/exportable beyond that (compliance-ready posture)
- Baseline profiles: continuously updated, rolling 7-day training window by default

## 3. UI/UX Design Requirements

### 3.1 Web Dashboard

**Design principles:**
- Security-operator-first: dense information, dark-mode default (SOC environments), high contrast for alert states
- Live-first: nothing requires a manual refresh; WebSocket-driven
- Explainability over raw data: every red/flagged element has a one-line reason on hover, no need to dig into logs for the common case

**Key screens:**
1. **Live Mesh Graph** (primary/landing view) — force-directed graph, nodes = services, edges = traffic, color = trust state (green/amber/red), edge thickness = volume
2. **Incident Timeline** — reverse-chronological feed, filterable by service/severity/status
3. **Policy Builder** — split view: visual rule builder (left) + raw Rego editor (right), with "Simulate" button running against last 7 days of traffic
4. **Identity Registry** — table of all services, status, token TTL countdown, onboarding queue
5. **Metrics** — latency P50/P95/P99 per service, request volume, detection rate charts, live trust-score gauge per service (ticking value, not a static badge), and adversarial load-test results (latency-vs-RPS graph, cache-hit vs cache-miss split)

### 3.2 Mobile App

**Design principles:**
- Alert-first: push notification is the primary entry point, not app-browsing
- One-handed operability: critical actions (approve/deny/quarantine) reachable with a single thumb tap from the notification itself where OS allows
- Biometric gate on anything destructive (quarantine, token revocation)

**Key screens:**
1. **Alert feed** — chronological list of pushes, tap to expand detail
2. **Incident detail** — what happened, why it was flagged, one-tap action row (Approve / Investigate / Quarantine)
3. **Mesh health glance** — single traffic-light indicator + service count summary
4. **Settings** — notification preferences, biometric toggle, device registration

### 3.3 Accessibility & Responsiveness
- Web dashboard: keyboard-navigable, WCAG AA contrast minimum on alert states
- Mobile: supports both iOS and Android via cross-platform framework (React Native/Flutter), dynamic type support

## 4. Non-Functional Design Constraints
- Dashboard graph must remain legible/performant up to ~200 simultaneous service nodes (demo scale) without redesign
- All timestamps stored and transmitted in UTC; displayed in user's local timezone client-side
- No sensitive payload content (only shape/hash) ever persisted, to avoid the audit log itself becoming a data-leak surface

## 5. Design Artifacts To Produce
- Wireframes: mesh graph view, policy builder, mobile alert flow (Figma or hand-sketched acceptable for hackathon)
- Rego policy schema examples (3-5 sample policies covering time/geo/payload conditions)
- ER diagram derived from Section 2.1 entities
