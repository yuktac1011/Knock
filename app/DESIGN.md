---
name: NullTrust Command
colors:
  primary: "#0D1117"
  secondary: "#161B22"
  tertiary: "#00E5FF"
  accent-danger: "#FF3B30"
  accent-warning: "#FF9F0A"
  accent-success: "#30D158"
  neutral: "#8B949E"
  neutral-light: "#F0F6FC"
typography:
  h1:
    fontFamily: Space Grotesk
    fontSize: 2.25rem
  body-md:
    fontFamily: Inter
    fontSize: 1rem
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 0.75rem
rounded:
  sm: 6px
  md: 12px
  lg: 20px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
---

## Overview

High-Tech Cyber Command & Zero-Trust Incident Response. The UI evokes a modern SOC command center — dark obsidian glassmorphism, precise telemetry readouts, neon cyan/amber/crimson status accents, crisp monospace data fields, and biometric-gated action controls.

## Colors

The palette is rooted in deep cyber dark tones with high-visibility alert accents.

- **Primary (#0D1117):** Deep obsidian night foundation for high-contrast SOC monitoring.
- **Secondary (#161B22):** Elevated dark slate for cards, surface panels, top bars, and navigation containers.
- **Tertiary (#00E5FF):** Electric Cyan — primary accent for active mesh nodes, cryptographic tokens, and verified connections.
- **Accent Danger (#FF3B30):** Crimson Red for active lateral movement breaches, quarantine alerts, and blocked traffic.
- **Accent Warning (#FF9F0A):** Tactical Amber for decaying trust scores, policy warnings, and dry-run simulation anomalies.
- **Accent Success (#30D158):** Cyber Emerald for normal baseline traffic, healthy microservices, and valid SVID identities.
- **Neutral (#8B949E):** Cool Muted Slate for secondary captions, metadata, and structural dividers.
- **Neutral Light (#F0F6FC):** Crisp light silver for high-readability headers and primary data metrics.

## Typography & Hierarchy

- **Space Grotesk (Headers/Display):** Expresses modern cryptographic precision for high-level dashboards and title cards.
- **Inter (Body/UI Text):** Clean, highly legible sans-serif for descriptions, form controls, and multi-line logs.
- **JetBrains Mono (Telemetry/Labels/Tokens):** Monospace font for SVID tokens, IP/port pairings, Ed25519 signatures, anomaly scores, and latency metrics.

## Component Specifications

- **Cards & Containers:** Dark glassmorphic panels (`#161B22`) with 1px subtle slate borders (`#30363D`) and 12px rounded corners (`md`).
- **Status Pills & Badges:** Compact capsule badges with glowing semi-transparent backgrounds corresponding to state (Cyan = Active, Emerald = Verified, Amber = Degraded, Red = Quarantined).
- **Interactive Action Buttons:** High-contrast buttons with haptic feedback. Destructive actions (Quarantine, Revoke) require hold-to-confirm or biometric authentication.
