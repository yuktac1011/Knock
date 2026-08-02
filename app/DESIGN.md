---
name: Knock Command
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

## 3. Quiet Interface

Large empty spaces improve focus.

Prefer

* generous spacing
* restrained shadows
* subtle borders
* minimal animations

Avoid

* neon effects
* excessive blur
* glowing borders
* oversized icons

---

## 4. Consistent Layout

Use predictable layouts across the application.

Typical structure

```
Top Navigation

Left Sidebar

────────────────────────────

Page Header

Summary Metrics

Filters

Main Content

Supporting Panel

Footer (optional)
```

---

# Color Palette

## Background

| Token      | Value                  | Usage                  |
| ---------- | ---------------------- | ---------------------- |
| Background | #0D1117                | Application background |
| Surface    | #161B22                | Cards                  |
| Elevated   | #1F2937                | Dialogs                |
| Border     | #30363D                | Dividers               |
| Overlay    | rgba(255,255,255,0.04) | Hover                  |

---

## Semantic Colors

### Primary

```
#00B8D9
```

Used for

* Selected navigation
* Active filters
* Focus states
* Links

---

### Success

```
#2DA44E
```

Used for

* Healthy services
* Verified identities
* Successful operations

---

### Warning

```
#D29922
```

Used for

* Trust degradation
* Configuration warnings
* Pending review

---

### Danger

```
#F85149
```

Used for

* Active incidents
* Quarantined workloads
* Blocked requests

---

## Text

| Token     | Color   |
| --------- | ------- |
| Primary   | #F0F6FC |
| Secondary | #C9D1D9 |
| Muted     | #8B949E |
| Disabled  | #6E7681 |

---

# Typography

## Display

**Space Grotesk**

Used only for

* Dashboard titles
* Empty states
* Marketing pages

Weight

* 600
* 700

---

## Interface

**Inter**

Use everywhere else.

Weights

* 400
* 500
* 600

---

## Technical Data

**JetBrains Mono**

Reserved for

* UUIDs
* IP addresses
* Hashes
* Tokens
* Latency
* Log streams
* CLI output

---

# Spacing Scale

| Token | Value |
| ----- | ----- |
| xs    | 4px   |
| sm    | 8px   |
| md    | 16px  |
| lg    | 24px  |
| xl    | 32px  |
| 2xl   | 48px  |

Maintain consistent spacing throughout the product.

---

# Border Radius

| Token  | Value |
| ------ | ----- |
| Small  | 6px   |
| Medium | 12px  |
| Large  | 16px  |

Avoid overly rounded interfaces.

---

# Elevation

Use depth sparingly.

Level 0

No shadow

Level 1

```
0 1px 2px rgba(0,0,0,.24)
```

Level 2

```
0 8px 24px rgba(0,0,0,.32)
```

Avoid heavy glassmorphism.

---

# Components

## Cards

* Flat surface
* Thin border
* Comfortable padding
* Clear title
* Optional status badge

Cards should emphasize content rather than decoration.

---

## Tables

Primary interface for operational data.

Requirements

* Sticky headers
* Zebra hover only
* Sortable columns
* Bulk selection
* Inline filtering
* Responsive overflow

---

## Status Badge

States

* Active
* Healthy
* Warning
* Critical
* Offline

Use filled backgrounds with soft contrast.

Avoid glowing pills.

---

## Buttons

Primary

Solid accent color.

Secondary

Neutral surface.

Danger

Reserved only for destructive actions.

Critical actions should require confirmation.

---

## Forms

Always include

* Labels
* Helper text
* Validation
* Keyboard navigation
* Accessible focus indicators

---

## Navigation

Sidebar

Contains

* Dashboard
* Incidents
* Policies
* Assets
* Identities
* Reports
* Settings

Selected items use a subtle background and left accent indicator.

---

## Charts

Prefer

* Line charts
* Area charts
* Heatmaps
* Timeline views
* Event frequency charts

Avoid

* 3D charts
* Excessive gradients
* Decorative animations

---

# Motion

Animation should communicate change.

Duration

* Fast: 120ms
* Normal: 200ms
* Slow: 300ms

Use easing that feels responsive.

Avoid looping animations unless indicating ongoing activity.

---

# Accessibility

Meet WCAG AA standards.

Requirements

* Minimum 4.5:1 contrast ratio
* Keyboard accessibility
* Screen reader support
* Visible focus states
* Reduced motion support

---

# Dashboard Experience

The primary dashboard should answer these questions immediately:

1. Is the system healthy?
2. What needs attention?
3. Where is the risk?
4. What changed recently?
5. What action should I take next?

Everything else is secondary.

---

# Overall Design Direction

The interface should feel inspired by modern developer tools rather than fictional hacker consoles.

References

* GitHub
* Linear
* Vercel
* Cloudflare Dashboard
* Datadog
* Grafana
* Stripe Dashboard
* Arc Browser
* Raycast

The final experience should communicate confidence, speed, and operational clarity through excellent typography, thoughtful spacing, restrained color, and purposeful interaction design—not through excessive visual effects.
