# SentinelMesh — Zero-Trust Access Control for Decentralized APIs

> A lightweight, context-aware, dynamically re-authenticating service mesh proxy that stops lateral movement in multi-cloud microservice environments — deployable in minutes, not weeks.

[![Status](https://img.shields.io/badge/status-hackathon--build-orange)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

---

## 1. The Problem

Modern enterprise systems run as distributed microservices across multi-cloud environments. Traditional perimeter firewalls only guard the edge. Once an attacker compromises **one** vulnerable edge microservice, nothing stops them from moving laterally across the internal network, scraping backend databases through unsecured internal APIs. Internal traffic is implicitly trusted — that's the vulnerability.

## 2. The Solution

SentinelMesh is a **sidecar/proxy-based zero-trust layer** that sits in front of every microservice. Every single request — including internal, service-to-service traffic — must present a cryptographic identity and pass a contextual policy check (time, geography, payload shape) before it's allowed through. No implicit trust, anywhere, ever.

Unlike heavyweight enterprise mesh solutions (Istio, Linkerd, SPIFFE/SPIRE), SentinelMesh is built to be:
- **Lightweight** — single binary/container, no control-plane sprawl
- **Fast to deploy** — drop-in sidecar, auto-discovers new services
- **Context-aware out of the box** — behavioral baselining, not just static allow/deny rules
- **Explainable** — every block/allow decision comes with a human-readable reason

> **The gap we're closing:** Production zero-trust meshes trust their control plane completely — if it's compromised, the attacker owns identity issuance. SentinelMesh is built so the control plane physically cannot forge an identity, because it never holds a private key (see §6.1). Trust also isn't binary here — every service carries a continuously decaying trust score, not a single allow/block flag.

## 3. Core Features (as per problem statement)

| # | Feature | Description |
|---|---|---|
| 1 | Dynamic service mesh proxy | Lightweight reverse-proxy/sidecar sitting in front of every microservice |
| 2 | Cryptographic identity enforcement | mTLS + short-lived signed tokens (JWT/SPIFFE-style SVID) per request |
| 3 | Contextual policy engine | Time-of-day, geo-IP, payload-shape/size anomaly rules |
| 4 | Dynamic re-authentication | Tokens expire and rotate continuously; no long-lived trust |
| 5 | Latency budget | ≤ 15ms added overhead per hop |
| 6 | Lateral movement detection | Flags/blocks anomalous service-to-service call patterns |

## 4. Web Dashboard Features

- **Live service graph** — force-directed, real-time visualization of every service-to-service call, color-coded by trust state (trusted / flagged / blocked)
- **Policy builder (Policy-as-Code)** — visual + YAML editor for contextual rules, with a "simulate against last week's traffic" dry-run mode
- **Incident timeline** — chronological feed of blocked/flagged requests with explainable-denial reasoning
- **Latency & health dashboard** — per-service proxy overhead, request volume, token rotation stats
- **Identity registry** — list of all registered service identities, certificate/token status, onboarding queue
- **Audit export** — SOC2/compliance-ready logs, exportable as CSV/JSON, optional SIEM webhook

## 5. Mobile App Features

- **Push alerts** — real-time notification the moment a lateral-movement anomaly is detected
- **One-tap approve/deny** — for services flagged as "needs re-authentication," a security engineer can approve or kill the session from their phone
- **Quarantine control** — manually isolate a compromised service's identity on the spot
- **At-a-glance mesh health** — simplified traffic-light view (green/yellow/red) of overall mesh trust state
- **Biometric-gated critical actions** — Face/Touch ID required to approve high-risk re-auth requests

## 6. Extreme / Winning-Worthy Features

- **Behavioral baselining engine (UEBA for services, not users)** — learns each microservice's "normal" call pattern, payload shape, and frequency; flags statistical deviation instead of relying purely on static rules
- **Auto blast-radius containment** — on detecting compromise, automatically revokes just the affected service's identity/tokens (not a global lockdown), isolating the incident in milliseconds
- **Live attack-path visualization** — real-time graph highlighting the exact path an attacker is taking through the mesh, mid-attack, on stage
- **Zero-config onboarding** — new services joining the mesh are auto-discovered and cryptographically provisioned with no manual certificate wrangling — removes the #1 real-world adoption blocker for zero-trust systems
- **Explainable denial engine** — every 403 comes with a plain-English reason ("blocked: request originated from unrecognized geo-region + payload 3.2σ outside baseline"), not a generic error code
- **SOC/SIEM export hook** — structured event stream any SIEM (or an internal SOC copilot) can ingest directly
- **Token replay & re-auth heatmap** — visual surface of which services are re-authenticated most often, surfacing weak spots before they're exploited
- **Policy simulation / time-travel mode** — "what would this policy have blocked last week?" run against historical traffic before going live
- **Graph-based lateral movement detection** — models the entire learned service call graph rather than scoring individual requests in isolation; flags a call as anomalous when it introduces an edge that's structurally unreachable from the source service's normal graph position, not just when a single request "looks weird." A stronger, rarer signal than per-request outlier scoring alone.
- **Continuous trust decay model** — every service carries a live trust score instead of a binary allow/block state. The score decays sharply on anomalous behavior and recovers slowly with sustained normal behavior; policy thresholds react to the current score, not a single point-in-time event. Displayed as a live, ticking number per service on the dashboard.
- **Live "compromised control plane" demo** — the Identity Registry is deliberately attacked on stage (an admin-level call attempts to forge a new identity for an unregistered service) and visibly rejects it, because the registry never holds a private key it could use to forge one — the de-privileged issuance model (§6.1) proven live, not just described in docs.

### 6.1 Research-Inspired Novelty Features (self-built, not vendor tools)

These are lightweight, self-implemented versions of ideas from published zero-trust/service-mesh research — chosen deliberately over deploying the real production tools (SPIRE, Istio Ambient, Cosign) to stay demoable, latency-safe, and fully owned by the team within a 48h build.

| Feature | Inspired by | Our implementation |
|---|---|---|
| **De-privileged identity issuance** | Mazu (EuroSec 2025) — Key Curator / RBE model | Our Identity Registry never stores private keys — services generate their own keypair locally and only register the *public* half. No single component can silently impersonate a service. |
| **Publicly auditable identity registry** | Mazu (EuroSec 2025) | Every identity issuance/rotation event is written to an append-only log, visible live in the web dashboard's Identity Registry view — issuance can't happen silently. |
| **Signed policy enforcement** | Partial Trust Service Mesh Control Plane (2022) | Rego policy files are signed with a real Ed25519 keypair by an "app owner" role before activation; the policy loader verifies the signature and rejects any unsigned or tampered policy — a compromised control plane can't push a rogue rule. |
| **Reduced trust in the platform/admin role** | Partial Trust Service Mesh Control Plane (2022) | Policy activation requires the signed-policy check above, independent of whoever has cluster/infra access — separates "who can deploy" from "who can authorize access rules." |
| **Intent-bound, scoped tokens** | Identity Control Plane (2025) | Every issued token carries contextual claims — `purpose`, `valid_time_window`, `origin_service` — not just a bare identity, so a stolen token is useless outside its intended context. |
| **Policy simulation / dry-run** | Identity Control Plane (2025) | Already core to our Policy Builder (see §4) — evaluate a candidate policy against historical traffic before enforcing it live. |

*Explicitly out of scope:* real Registration-Based Encryption cryptography, real Cosign signing pipeline, real SPIRE/Istio Ambient deployment, and cross-cluster SPIFFE trust-bundle federation — all cited as inspiration in the pitch, none implemented as production tooling, to keep the build controllable and the latency budget safe.

## 7. Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Proxy core | **Go** (net/http, or Envoy-style filter in Rust) | Low-latency, small binary, easy to containerize — the only place raw speed is non-negotiable |
| Identity | mTLS + short-lived JWT (SPIFFE-style SVID format) | Industry-standard, no vendor lock-in |
| Policy engine | OPA (Open Policy Agent) / Rego, called from the Python control-plane | Declarative policy-as-code, well-adopted standard |
| Anomaly/behavioral model | **Python** (scikit-learn / Isolation Forest, reusing baselining logic) | Fast to prototype, good enough accuracy for demo |
| Message/event bus | Redis Streams (lightweight) or Kafka (if scaling matters more) | Decouples proxy from policy engine and dashboard |
| Web dashboard | React + Tailwind, WebSocket live feed, D3/force-graph for the mesh view | Real-time visuals, fast to build |
| Mobile app | React Native (Expo) or Flutter | Single codebase, push notifications, biometric APIs |
| Control-Plane API | **Python (FastAPI)** | Async-native, native WebSocket support — one backend language across API, identity registry, policy wrapper, and ML, instead of splitting across Node/Go |
| Identity Registry service | **Python (FastAPI)**, `cryptography` / `pyjwt` | Keypair generation + signature verification well-supported natively; same language as rest of backend |
| Data store | PostgreSQL (policies, identities, audit log) + Redis (hot state/session tokens) | Durable + fast |
| Deployment | Docker Compose (demo) → Kubernetes sidecar injection (real-world path) | Deployable in minutes for hackathon, credible scale path |
| Observability | Prometheus + Grafana (optional, for the latency metric story) | Concrete numbers for the ≤15ms claim |
| Orchestration/notifications | **n8n Cloud (Pro license)** | Sits off the hot request path, consumes events from Redis Streams — fans out incident notifications (mobile push, Slack/Discord, email), drives the SIEM/webhook export worker, and powers a one-click, reliably repeatable attack-simulation trigger for the live demo. **Never routes actual proxy traffic** — kept out of the data plane entirely to protect the ≤15ms latency budget. |
| Policy signing | **Ed25519** asymmetric signing (real public/private app-owner keypair), verified in Python | Genuine cryptographic property, not a shortcut — policies are independently verifiable by anyone holding the public key, not just a shared-secret check |

**Backend language split, explicitly:** Go is used in exactly one place — the proxy/sidecar — because that's the only component where every millisecond counts. Everything else (Control-Plane API, Identity Registry, Policy wrapper, Anomaly model) is Python, so the team writes and debugs in a single backend language outside the proxy.

**Latency-safety pattern:** the Go proxy never makes a synchronous per-request call into Python on the hot path. It reads from a short-TTL local decision cache, populated asynchronously by the Python policy/anomaly services; only cache-misses trigger a live round-trip. This is what keeps Python in the stack without risking the ≤15ms budget.

## 8. System Architecture

```
                         ┌─────────────────────────┐
                         │      Web Dashboard        │
                         │  (React + WebSocket feed) │
                         └────────────┬───────────────┘
                                      │ REST/WS
                         ┌────────────▼───────────────┐
                         │      Control Plane API       │
                         │ (Python/FastAPI — policy CRUD, │
                         │  identity registry, alerts)  │
                         └──┬───────────┬───────────┬────┘
                            │           │           │
                 ┌──────────▼───┐ ┌─────▼─────┐ ┌───▼──────────┐
                 │ Policy Engine │ │  Identity  │ │  Behavioral   │
                 │ (OPA + Rego)  │ │  Registry  │ │  Baselining   │
                 │               │ │ (Postgres) │ │ (Anomaly svc) │
                 └──────┬────────┘ └─────┬──────┘ └───────┬───────┘
                        │                │                │
                        └────────┬───────┴────────┬───────┘
                                 │  gRPC/HTTP calls  │
                        ┌────────▼────────────────────▼────────┐
                        │        SentinelMesh Proxy Sidecar       │
                        │  (deployed next to every microservice)  │
                        │  - mTLS handshake                       │
                        │  - token issue/verify/rotate            │
                        │  - policy check (allow/flag/block)      │
                        │  - telemetry emit                       │
                        └───┬───────────────┬───────────────┬────┘
                            │                │               │
                     ┌──────▼──┐      ┌──────▼──┐     ┌──────▼──┐
                     │Service A│◄────►│Service B│◄───►│Service C│
                     └─────────┘      └─────────┘     └─────────┘

                        Event stream (Redis/Kafka)
                                 │
                    ┌────────────▼─────────────┐
                    │  Alert & Mobile Push Svc   │
                    │  (WebSocket + FCM/APNs)    │
                    └────────────────────────────┘
```

## 9. Request Flow (Happy Path + Attack Path)

**Normal request (Service A → Service B):**
1. Service A's sidecar intercepts the outbound call
2. Sidecar requests a short-lived signed token from the Identity Registry (mTLS handshake)
3. Request forwarded to Service B's sidecar with token + context metadata (time, origin, payload hash/shape)
4. Service B's sidecar calls the Policy Engine: is this identity, time, geo, and payload shape within policy?
5. Policy Engine checks static rules (OPA/Rego) + queries Behavioral Baselining service for anomaly score
6. If allowed → request passes through, telemetry emitted to event stream, dashboard updates live
7. Token expires in seconds; next request repeats the full re-auth cycle (no persistent trust)

**Attack path (compromised Service A tries lateral movement to Service D, which it's never called before):**
1. Sidecar intercepts, requests token — issued (identity itself isn't compromised yet, just behavior is off)
2. Policy Engine + Behavioral Baselining flag: "Service A has never called Service D. Payload shape 4.1σ outside norm."
3. Request blocked with explainable reason
4. Alert emitted → dashboard live graph highlights the edge in red → mobile push sent to on-call engineer
5. Auto blast-radius containment optionally revokes Service A's active tokens pending manual review
6. Engineer reviews on mobile, approves quarantine or dismisses as false positive with one tap

## 9.1 n8n Orchestration Layer (Notifications, Export, Demo Automation)

n8n subscribes to the event bus (Redis Streams) as a consumer — it never sits inline with proxy traffic.

```
[Redis Streams: incident events] ──► [n8n Webhook Trigger Node]
                                            │
                        ┌───────────────────┼───────────────────┐
                        ▼                   ▼                   ▼
                [Push Notification]   [Slack/Discord Alert]  [SIEM/Webhook Export]
                 (FCM/APNs node)         (chat ops node)      (HTTP Request node)
                        │
                        ▼
                [Google Sheet log]  ← optional, for judge-visible audit trail
```

**Separate workflow — one-click attack simulation for the live demo:**
```
[n8n Manual/Webhook Trigger: "Run Attack Demo"]
        │
        ▼
[HTTP Request: compromised Service A calls unseen Service D]
        │
        ▼
[Wait 1s] → [HTTP Request: repeat with off-hours timestamp header]
        │
        ▼
[Slack notification: "Attack simulation complete — check dashboard"]
```
This gives a single reliable button to press on stage instead of live-typing terminal commands during the demo.

## 10. Repository Structure

```
sentinelmesh/
├── proxy/                # Go sidecar proxy source
├── policy-engine/         # OPA/Rego policies + wrapper service
├── anomaly-service/        # Python behavioral baselining model
├── control-plane-api/       # Python/FastAPI backend for dashboard + mobile
├── web-dashboard/            # React app
├── mobile-app/                 # React Native app
├── infra/                       # Docker Compose + K8s manifests
├── docs/
│   ├── PRD.md
│   ├── SRS.md
│   ├── DRD.md
│   ├── ARCHITECTURE.md
│   └── API_SPEC.md
└── README.md
```

## 11. Getting Started (Demo)

```bash
git clone <repo>
cd sentinelmesh
docker-compose up --build
# Web dashboard: http://localhost:3000
# Sample microservices A/B/C spun up automatically behind the mesh
# Run: ./scripts/simulate_attack.sh   → triggers a lateral-movement demo
# Run: ./scripts/simulate_control_plane_breach.sh → attempts to forge an identity, shows it fail
```

## 11.1 Performance Validation (Adversarial Benchmarking)

To back the ≤15ms latency claim with evidence rather than a single screenshot:

```bash
# Load test at increasing RPS, plot latency distribution
./scripts/benchmark_latency.sh --tool wrk --rps 50,100,250,500,1000

# Reports separately:
#  - cache-hit path latency (proxy reads local decision cache)
#  - cache-miss path latency (proxy round-trips to Python policy/anomaly services)
```
Output is a latency-vs-load graph (P50/P95/P99), plus the cache-hit vs cache-miss split, published in the dashboard's Metrics view and included in the pitch deck — demonstrating the Go/Python latency-firewall design (§7) actually holds under load, not just in a best-case demo run.

## 12. Team

Built for [Hackathon Name] — Cybersecurity Track.

## 13. License

MIT
