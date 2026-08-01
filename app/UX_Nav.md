# NullTrust Mobile App — UX & Navigation Specification (`UX_Nav.md`)

## 1. Overview & Navigation Paradigm

NullTrust Mobile is designed for SOC engineers, platform responders, and security leads who need instant visibility and rapid incident response capabilities from anywhere.

The app uses a **Persistent Cyber Command Navigation Bar** (4 primary tabs) paired with a **Contextual Action Sheet System** for high-privilege operations (such as biometric-gated service quarantining and policy activation).

---

## 2. Navigation Architecture

```mermaid
graph TD
    AppRoot[NullTrust Mobile Shell] --> MeshTab[1. Mesh Graph & Telemetry]
    AppRoot --> IncidentsTab[2. Incident & Breach Feed]
    AppRoot --> ServicesTab[3. Service Registry & Trust]
    AppRoot --> PolicyTab[4. Policy & Simulation]

    MeshTab --> NodeDetail[Node / Edge Telemetry Sheet]
    IncidentsTab --> IncidentDetail[Incident Triage & Root Cause Sheet]
    IncidentDetail --> BiometricModal[Biometric Verification Modal]
    BiometricModal --> QuarantineAction[Quarantine Service Trigger]

    ServicesTab --> TrustScoreDetail[Trust Decay History & SVID Claims]
    ServicesTab --> BreachDemoModal[Live Control-Plane Breach Simulator]

    PolicyTab --> PolicySimSheet[Historical Policy Simulator]
    PolicyTab --> SigVerifyModal[Ed25519 Signature Verification Sheet]
```

---

## 3. Detailed Screen Breakdown

### Screen 1: Live Mesh Topology & Command Center (`/mesh`)
- **Primary Goal:** Real-time visual monitoring of service-to-service calls, lateral movement detection, and P95 latency overhead.
- **Header:** System Trust Index (Overall Mesh Health %), Active Service Count, Proxy P95 Latency (e.g. `4.2 ms / ≤15ms target`).
- **Body Elements:**
  - **Interactive D3/Flutter Canvas Force Graph:** Nodes represent microservices (`payments-service`, `auth-service`, `user-db`, `frontend-gateway`).
  - Edge color indicates traffic state:
    - *Cyber Emerald:* Baseline validated mTLS traffic.
    - *Tactical Amber:* Elevated anomaly score or decaying trust edge.
    - *Crimson Red (Pulsing):* Structurally unreachable edge / lateral movement attack in progress.
  - **Live Event Ticker:** Bottom sliding ticker streaming real-time proxy decisions (allow/flag/block).
- **Interactions:**
  - Tap any Node: Opens **Service Telemetry Sheet** showing active connections, SVID expiration, and P95 latency.
  - Tap any Red Edge: Deep-links directly to the relevant **Incident Triage Sheet**.

### Screen 2: Incident Feed & Breach Triage (`/incidents`)
- **Primary Goal:** Instant triage and 1-tap containment of active breaches.
- **Header:** Active Threats Counter (e.g., `2 Open Incidents`), Severity Filter Tabs (`All`, `Critical`, `Blocked`, `Simulated`).
- **Body Elements:**
  - **Incident Cards:** High-contrast cards featuring:
    - Source $\rightarrow$ Destination Service pair
    - Anomaly Score (e.g. `0.94 - CRITICAL`)
    - Anomaly Reason Tag (e.g., `Structurally Unreachable Edge`, `Off-Hours Timestamp`, `Oversized Payload`)
    - Timestamp & Geo/IP origin
  - **Action Button Group:**
    - `Quarantine Source` (Crimson - requires Biometric)
    - `Approve Exception` (Slate)
    - `Dismiss (False Positive)` (Muted)
- **User Flow (Push Alert Deep-Link):**
  1. FCM/APNs push arrives: *"ALERT: Lateral movement detected from payments-service to shadow-db"*.
  2. Tap alert $\rightarrow$ App opens directly into **Incident Triage Sheet**.
  3. User taps `Quarantine` $\rightarrow$ System triggers device-native Biometric (FaceID / TouchID / Fingerprint).
  4. Upon biometric success $\rightarrow$ API issues token revocation for target service; node glows crimson/quarantined on Mesh Graph within 1s.

### Screen 3: Service Identities & Trust Score Registry (`/services`)
- **Primary Goal:** Audit short-lived SVIDs, monitor continuous trust-decay scores, and test control-plane breach resistance.
- **Header:** Total Registered SVIDs, Active Keypair Count, Public Audit Log Link.
- **Body Elements:**
  - **Service Identity List:**
    - Service Name & Namespace (`payments-service.prod`)
    - **Continuous Trust Score Gauge (0.0 to 1.0):** Visual decaying progress bar (drops sharply on anomaly, recovers gradually over clean requests).
    - Status Badge (`Active`, `Degraded`, `Quarantined`).
    - Intent Claims preview (`purpose: process_checkout`, `origin: frontend-gateway`).
  - **Control-Plane Breach Resistance Demo Button:**
    - `Test Unauthorized Issuance`: Triggers `/demo/breach-attempt` API to prove the Mazu de-privileged issuance model rejects unauthorized identity minting.
- **Interactions:**
  - Tap Service Card: Opens **Trust Decay History Chart** and **SVID Claims Inspector**.

### Screen 4: Policy Engine & Simulation (`/policies`)
- **Primary Goal:** Manage OPA Rego policies, verify Ed25519 signatures, and run policy dry-run simulations.
- **Header:** Active Rego Policies Count, Signature Verification Status indicator.
- **Body Elements:**
  - **Policy List Cards:**
    - Policy Name & Description (e.g., `business-hours-only-payments-access`)
    - Ed25519 Signature Status (Green check mark for verified app-owner signature, Red warning for unsigned).
    - Policy Mode Badge (`Enforcing`, `Simulating`, `Draft`).
  - **Simulation Panel:**
    - `Run Simulation` button: Replays policy rules against last 7 days of historical traffic without blocking live calls.
    - Simulation Results: `42 Would Block`, `118 Would Flag`, false-positive estimate.
  - **Activation Action:**
    - `Activate Policy`: Uploads app-owner Ed25519 signature payload to enforce policy live.

---

## 4. Key Interaction & Motion Guidelines

1. **Biometric Guarding:**
   - Any destructive action (`Quarantine Service`, `Revoke All SVIDs`, `Deactivate Policy`) must display a native OS Biometric prompt before dispatching the HTTP API payload.

2. **Real-Time Data Streaming:**
   - Websocket updates dynamically animate node colors and graph topology changes without full screen re-renders.
   - Micro-pulse animations highlight newly created nodes during service auto-onboarding.

3. **Haptic Feedback:**
   - Heavy impact haptic on active incident alert arrival.
   - Success notification haptic on successful service quarantine or policy activation.
