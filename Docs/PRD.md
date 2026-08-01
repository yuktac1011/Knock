# Product Requirements Document (PRD) — SentinelMesh

## 1. Purpose
Define what SentinelMesh must do, for whom, and why — as the single source of truth for scope during the hackathon build and beyond.

## 2. Problem Statement
Enterprises running distributed microservices across multi-cloud environments have no reliable way to prevent lateral movement once an edge service is compromised. Perimeter security stops at the edge; internal API traffic is implicitly trusted. Attackers exploit this gap to move freely and exfiltrate data from backend systems.

## 3. Goals
- **G1:** Enforce cryptographic identity on every service-to-service request, with zero implicit trust.
- **G2:** Detect and block lateral movement using contextual + behavioral signals, not just static allow-lists.
- **G3:** Keep proxy-added latency at or under 15ms per hop.
- **G4:** Make zero-trust adoption frictionless (auto-onboarding) — the #1 real-world blocker to zero-trust rollouts.
- **G5:** Give security engineers actionable, explainable visibility (web + mobile) into mesh trust state in real time.

## 4. Non-Goals (explicitly out of scope for this build)
- Full replacement of enterprise IAM/SSO systems
- Cross-cluster/cross-region federation (single-cluster demo scope only)
- Compliance certification (SOC2/ISO) — audit log format is compliance-*ready*, not certified
- Support for non-HTTP protocols (gRPC support is a stretch goal, not core)

## 5. Target Users / Personas

| Persona | Need |
|---|---|
| **SOC / Security Engineer** | Real-time visibility into lateral movement attempts; fast incident response from any device |
| **Platform / DevOps Engineer** | Drop-in deployment with no manual certificate management per service |
| **CISO / Security Lead** | Auditable, explainable decisions for compliance and postmortems |
| **On-call responder (mobile)** | Ability to approve/deny/quarantine from a phone during an active incident |

## 6. User Stories

1. *As a platform engineer*, I want new microservices to be auto-discovered and issued identities so I don't have to manually configure certs for every deploy.
2. *As a SOC engineer*, I want to see a live graph of service-to-service traffic so I can spot anomalies visually, not just in logs.
3. *As a SOC engineer*, I want every blocked request to explain *why* it was blocked so I don't waste time investigating false positives.
4. *As an on-call responder*, I want a push notification and one-tap quarantine action on my phone so I can respond to an active breach without opening a laptop.
5. *As a CISO*, I want an exportable audit trail of every access decision for compliance reviews.
6. *As a security lead*, I want to simulate a new policy against last week's real traffic before enforcing it live, so I don't accidentally break production.

## 7. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-1 | System issues short-lived cryptographic identity (mTLS + signed token) per service | P0 |
| FR-2 | System re-authenticates every request dynamically; no persistent trust window | P0 |
| FR-3 | System evaluates contextual policy (time, geo, payload anomaly) before allowing a request | P0 |
| FR-4 | System logs every allow/block decision with a human-readable reason | P0 |
| FR-5 | System exposes a live web dashboard with service graph + incident timeline | P0 |
| FR-6 | System sends real-time push alerts to a mobile app on anomaly detection | P0 |
| FR-7 | Mobile app supports one-tap approve/deny/quarantine action | P0 |
| FR-8 | System auto-discovers and provisions identity for new services joining the mesh | P1 |
| FR-9 | System supports policy simulation against historical traffic before going live | P1 |
| FR-10 | System auto-revokes tokens for a flagged service (blast-radius containment) | P1 |
| FR-11 | System exports structured events to an external SIEM/webhook | P2 |
| FR-12 | Behavioral baselining model learns per-service normal traffic pattern | P1 |
| FR-13 | Identity Registry stores only public keys; services generate keypairs locally (de-privileged issuance) | P1 |
| FR-14 | Every identity issuance/rotation event is written to a public, append-only audit log visible on the dashboard | P1 |
| FR-15 | Policy files must carry a valid Ed25519 signature (app-owner keypair) before activation; unsigned/tampered policies are rejected | P1 |
| FR-16 | Issued tokens carry intent-bound claims (`purpose`, `valid_time_window`, `origin_service`), not just bare identity | P1 |
| FR-17 | Incident events are consumed by an n8n workflow for notification fan-out (push, chat, SIEM export) — n8n never sits inline with proxied traffic | P2 |
| FR-18 | A one-click n8n-triggered workflow reproducibly simulates the lateral-movement attack scenario for demo purposes | P2 |
| FR-19 | System shall model the learned service call graph and flag/block requests that introduce a structurally unreachable edge from the source service's normal graph position, in addition to per-request anomaly scoring | P1 |
| FR-20 | Every service shall carry a continuously decaying trust score (not a binary trust state); score decays sharply on anomalous behavior and recovers gradually with sustained normal behavior, and policy enforcement thresholds shall reference this score | P1 |
| FR-21 | System shall support a demo scenario in which an unauthorized identity-issuance attempt against the Identity Registry is made and visibly rejected, proving the de-privileged issuance model live | P1 |
| FR-22 | System shall support adversarial load testing (increasing RPS) producing a latency-vs-load report, with cache-hit and cache-miss latency reported separately | P2 |

## 8. Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-1 | Proxy overhead ≤ 15ms per hop (P95) |
| NFR-2 | Dashboard updates reflect new events within 1s (WebSocket push) |
| NFR-3 | Mobile push delivered within 3s of detection |
| NFR-4 | System must run fully self-contained via Docker Compose for demo |
| NFR-5 | No plaintext credentials/tokens ever logged |
| NFR-6 | Horizontal scalability: proxy sidecars scale 1:1 with services, stateless by design |

## 9. Success Metrics (tie to evaluation rubric)

| Metric | Target |
|---|---|
| Proxy overhead latency | ≤ 15ms (P95), validated under adversarial load (50-1000 RPS) |
| Lateral-movement detection rate | > 90% on simulated attack scenarios |
| Graph-based detection contribution | Detects structurally-unreachable-edge attacks that per-request scoring alone misses (demonstrated via a dedicated test case) |
| False positive rate | < 5% on baseline traffic |
| Token validation robustness | 100% rejection of expired/replayed tokens |
| Time-to-onboard new service | < 10 seconds (auto-discovery) |
| Control-plane breach resistance | 100% rejection of unauthorized identity-issuance attempts (live-demoed) |
| Trust score responsiveness | Visible, measurable decay within one request of an anomaly, gradual recovery over defined window |

## 10. Assumptions & Constraints
- Demo runs in a single Docker/Kubernetes cluster (no real multi-cloud for the hackathon)
- Behavioral baselining trained on synthetic + short-window traffic (limited by 48h build time, not a design limitation)
- Mobile app targets a single platform first (iOS or Android) for speed, with cross-platform framework enabling both later

## 10.1 Research-Grounded Scope Decisions

Several features are inspired by published zero-trust/service-mesh research but are **deliberately implemented as lightweight, self-built equivalents rather than the real production tools** the papers describe, to keep the build controllable within the hackathon window and protect the latency budget:

| Research idea | Real-world tool it maps to | What we build instead |
|---|---|---|
| De-privileged CA (Mazu, EuroSec 2025) | Registration-Based Encryption | Local keypair generation + public-key-only registry |
| Signed control-plane policy (Partial Trust paper) | Cosign / Sigstore | Real Ed25519 asymmetric signature, verified against a published app-owner public key |
| Unified identity + intent context (Identity Control Plane) | Full SPIFFE/SPIRE deployment | Self-issued JWTs formatted like SPIFFE SVIDs, with added intent claims |
| Cross-cluster trust bundles | SPIFFE Federation | **Out of scope** — not attempted even in simplified form |
| Lateral movement detection | Typically per-request anomaly scoring in industry tools | Graph-based detection — evaluated against the learned service call graph topology, not just individual request features (original extension beyond the cited papers) |
| Trust model | Binary allow/block in most zero-trust literature and tooling | Continuous trust-decay score per service (original extension beyond the cited papers) |

## 11. Milestones (build order, not calendar-bound)
1. Proxy core + mTLS identity issuance
2. Static policy engine (OPA/Rego)
3. Behavioral anomaly scorer (baseline model)
4. Control-plane API + event bus wiring
5. Web dashboard (live graph + incident feed)
6. Mobile app (alerts + quarantine action)
7. Attack simulation script + end-to-end demo polish
