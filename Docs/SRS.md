# Software Requirements Specification (SRS) — SentinelMesh

*(Structured per IEEE 830 conventions, condensed for hackathon scope)*

## 1. Introduction

### 1.1 Purpose
Specifies functional and technical requirements for SentinelMesh, a zero-trust access control system for decentralized microservice APIs.

### 1.2 Scope
SentinelMesh consists of: a proxy sidecar, a policy engine, a behavioral anomaly service, a control-plane API, a web dashboard, and a mobile companion app. It intercepts inter-service traffic, enforces cryptographic identity, evaluates contextual policy, and provides real-time visibility and response tooling.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Sidecar | Proxy process deployed alongside each microservice instance |
| SVID | SPIFFE Verifiable Identity Document — short-lived cryptographic identity |
| Blast radius | Scope of systems/services affected by a compromised identity |
| Lateral movement | Attacker pivoting from one compromised service to others internally |
| Policy-as-code | Access rules expressed declaratively (Rego) and version-controlled |

### 1.4 References
- SPIFFE/SPIRE specification (identity format inspiration)
- Open Policy Agent (OPA) / Rego documentation
- NIST SP 800-207: Zero Trust Architecture

## 2. Overall Description

### 2.1 Product Perspective
SentinelMesh is a new, standalone system, architecturally inspired by service mesh patterns (Istio/Linkerd) but scoped to be lighter-weight and faster to adopt.

### 2.2 Product Functions (summary)
- Identity issuance & verification
- Contextual + behavioral policy enforcement
- Real-time monitoring (web) and response (mobile)
- Audit logging & SIEM export

### 2.3 User Classes
- SOC/Security Engineer (primary, web + mobile)
- Platform/DevOps Engineer (deployment, policy authoring)
- CISO/Compliance (audit consumer, read-only)

### 2.4 Operating Environment
- Containerized environment (Docker / Kubernetes)
- Web dashboard: modern evergreen browsers
- Mobile: iOS 15+ / Android 10+

### 2.5 Design & Implementation Constraints
- Must add ≤15ms latency per proxied hop
- Must operate without a centralized single point of failure for the data plane (proxy must fail safe/closed, not open, if control plane is unreachable)
- No third-party identity provider dependency required for MVP (self-issued SVIDs)

## 3. Functional Requirements (detailed)

### 3.1 Identity & Authentication Module
- **REQ-3.1.1**: System shall issue a unique cryptographic identity (SVID-style) to every registered service.
- **REQ-3.1.2**: Identities shall expire and rotate on a configurable interval (default: 60 seconds).
- **REQ-3.1.3**: System shall reject any request presenting an expired, malformed, or replayed token.
- **REQ-3.1.4**: System shall support mTLS handshake between sidecars as the transport-layer identity check, with signed tokens as the application-layer identity check (defense in depth).
- **REQ-3.1.5**: The Identity Registry shall never store or transmit a service's private key. Each service shall generate its own keypair locally and register only the public key (de-privileged issuance, inspired by Mazu's Key Curator model).
- **REQ-3.1.6**: Every identity issuance and rotation event shall be written to an append-only, publicly viewable audit log (not just an internal system log).
- **REQ-3.1.7**: Every issued token shall carry intent-bound claims — `purpose`, `valid_time_window`, and `origin_service` — in addition to the bare service identity.

### 3.2 Policy Engine Module
- **REQ-3.2.1**: System shall evaluate every request against declarative policy rules before forwarding.
- **REQ-3.2.2**: Policy rules shall support conditions on: time-of-day, geographic origin (IP-derived), and payload shape/size.
- **REQ-3.2.3**: System shall support a "simulate" mode that evaluates a candidate policy against historical traffic without enforcing it.
- **REQ-3.2.4**: Policy changes shall be version-controlled and auditable.
- **REQ-3.2.5**: Every policy file shall carry a valid Ed25519 signature, generated with an app-owner-held private key, before it can be activated. The policy loader shall verify the signature against a published app-owner public key and reject any unsigned or tampered policy file (inspired by the Partial Trust service mesh control plane model, implemented with real asymmetric cryptography rather than a shared-secret shortcut).
- **REQ-3.2.6**: Policy activation authority shall be independent of infrastructure/cluster-admin access — holding deploy access shall not, by itself, be sufficient to activate a policy.

### 3.3 Behavioral Baselining Module
- **REQ-3.3.1**: System shall learn a per-service baseline of normal call patterns (frequency, destination services, payload shape) over an observation window.
- **REQ-3.3.2**: System shall compute an anomaly score for each request relative to the learned baseline.
- **REQ-3.3.3**: System shall flag requests exceeding a configurable anomaly threshold for policy engine review.
- **REQ-3.3.4**: System shall additionally maintain a learned graph model of service-to-service call topology (which services normally call which). A request introducing an edge that is structurally unreachable from the source service's normal graph position shall be flagged/blocked independently of the per-request anomaly score, since such edges may score as "normal" on payload/frequency features alone.
- **REQ-3.3.5**: System shall maintain a continuous trust score per service, in the range [0,1]. The score shall decrease sharply on a confirmed anomaly/block event and increase gradually during sustained periods of policy-compliant behavior. Enforcement thresholds (e.g., "require re-authentication," "auto-quarantine") shall be configurable against this score rather than only against single-event triggers.

### 3.4 Enforcement Module
- **REQ-3.4.1**: System shall allow, flag, or block each request based on combined policy + anomaly evaluation.
- **REQ-3.4.2**: Every block/flag decision shall include a machine- and human-readable reason.
- **REQ-3.4.3**: System shall support automatic token revocation for a specific service identity (blast-radius containment) upon confirmed compromise signal.

### 3.5 Web Dashboard Module
- **REQ-3.5.1**: System shall display a live, auto-updating graph of service-to-service traffic.
- **REQ-3.5.2**: System shall visually distinguish trusted, flagged, and blocked traffic edges.
- **REQ-3.5.3**: System shall provide a chronological incident timeline with filter/search.
- **REQ-3.5.4**: System shall provide a policy authoring UI (visual + raw Rego).
- **REQ-3.5.5**: System shall provide latency and health metrics per service.
- **REQ-3.5.6**: System shall support exporting audit logs (CSV/JSON).

### 3.6 Mobile App Module
- **REQ-3.6.1**: App shall receive push notifications within 3 seconds of a detected anomaly.
- **REQ-3.6.2**: App shall allow one-tap approve/deny/quarantine actions on flagged services.
- **REQ-3.6.3**: App shall require biometric confirmation for quarantine/high-risk actions.
- **REQ-3.6.4**: App shall display a simplified mesh health indicator (green/yellow/red).

### 3.7 Onboarding Module
- **REQ-3.7.1**: System shall auto-detect a new service joining the mesh (via sidecar heartbeat/registration call).
- **REQ-3.7.2**: System shall auto-provision a cryptographic identity for the new service without manual operator steps.

### 3.8 Orchestration & Notification Module (n8n)
- **REQ-3.8.1**: An n8n workflow shall consume incident events from the event bus (Redis Streams) as a subscriber only — n8n shall never be positioned inline with proxied service-to-service traffic.
- **REQ-3.8.2**: On incident event receipt, n8n shall fan out notifications to: mobile push (FCM/APNs), a chat-ops channel (Slack/Discord), and the SIEM/webhook export target.
- **REQ-3.8.3**: A separate, manually triggerable n8n workflow shall reproduce the lateral-movement attack simulation on demand, for reliable live demonstration.

### 3.9 Breach-Resistance & Performance Validation Module
- **REQ-3.9.1**: System shall provide a scripted scenario in which an unauthorized actor attempts to issue a new identity for an unregistered service directly against the Identity Registry, without going through the standard local-keypair registration flow. The registry shall reject the attempt and log it, demonstrating that it cannot forge identities since it never holds a private key.
- **REQ-3.9.2**: System shall provide a load-testing script capable of driving the proxy at configurable request rates (minimum range: 50-1000 RPS) and reporting P50/P95/P99 latency.
- **REQ-3.9.3**: The load-testing report shall separately report latency for cache-hit requests (served from the proxy's local decision cache) versus cache-miss requests (requiring a round-trip to the Python policy/anomaly services), to validate the latency-firewall design.

## 4. External Interface Requirements

- **API**: REST + WebSocket, JSON payloads, documented in `API_SPEC.md`
- **Auth to dashboard/mobile**: OAuth2 / JWT session tokens for human users (separate from service-to-service SVIDs)
- **SIEM export**: Webhook (configurable URL) + optional Kafka topic

## 5. Performance Requirements
- Proxy overhead: ≤15ms P95 per hop
- Dashboard event latency: ≤1s from event to UI update
- Mobile push latency: ≤3s from detection to notification delivery
- System shall handle at least 500 requests/sec per proxy instance in demo load test

## 6. Security Requirements
- No plaintext secrets in logs
- All inter-service traffic encrypted (mTLS)
- Tokens signed with rotating keys; key compromise limited by short token TTL
- Mobile app: biometric gate on destructive actions; session tokens expire on app backgrounding beyond a threshold

## 7. Other Requirements
- System shall be deployable via a single `docker-compose up` for demo purposes
- System architecture shall not preclude a future Kubernetes sidecar-injection deployment model
