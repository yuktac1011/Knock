# Mercury-Inspired UI Theme — Detailed Design Specification

> **NullTrust Adaptation Note**
> This spec originated as a premium fintech theme (Mercury/Ramp style). It has been adapted for **NullTrust** — a zero-trust security enforcement platform for SOC engineers. Key overrides are marked with `[NullTrust]` tags throughout. The core Mercury principles around typography, spacing, information hierarchy, and restraint are preserved and apply across both surfaces. The biggest divergence is the **dashboard** (dark, urgent, operational) vs the **landing page** (light, editorial, Mercury-faithful).

---

## 1. Theme Overview

**Theme name:** Security Operations SaaS — Mercury-Inspired

**Core feeling:**
- **Landing page:** Calm, premium, intelligent, trustworthy, modern, minimal, editorial, product-first.
- **[NullTrust] Dashboard:** Urgent, operational, authoritative, precise, high-contrast, real-time. A SOC engineer is responding to an active attack — the UI must communicate severity instantly.

**Design goal:**
- Landing page: make the product feel real, credible, and production-ready to judges in under 30 seconds of scrolling.
- Dashboard: give a security engineer immediate situational awareness — what is blocked, what is at risk, what needs action right now.

### Core principles

1. **Clarity over decoration**
   - Every visual element should communicate something.
   - Avoid unnecessary gradients, shadows, borders, and ornamental UI.

2. **Large typography + generous whitespace**
   - Use typography as a major visual component.
   - Give sections room to breathe.

3. **Product-first storytelling**
   - Show the actual interface/product wherever possible.
   - Use UI visuals instead of generic stock illustrations.

4. **Neutral foundation**
   - Build most of the interface from warm whites, off-whites, black, and soft grays.
   - Use accent colors sparingly.

5. **Premium restraint**
   - Avoid excessive cards, badges, gradients, and visual noise.
   - Prefer subtle separation and hierarchy.

6. **Editorial composition**
   - Treat sections almost like a high-end editorial layout.
   - Combine short statements, strong headlines, whitespace, and product imagery.

---

# 2. Visual Personality

### Landing page personality

The landing page should communicate:

- Premium
- Modern
- Trustworthy
- Sophisticated
- Intelligent
- Efficient
- Product-first
- Security-serious (not alarming — authoritative)

### [NullTrust] Dashboard personality

The dashboard must additionally communicate:

- **Urgency** — something may be wrong right now
- **Operational precision** — every number matters
- **Real-time awareness** — the system is alive and watching
- **Actionable** — the engineer knows exactly what to do next
- **Trust through clarity** — confident, not cluttered

### Avoid (both surfaces)

- Generic enterprise admin UI
- Heavy glassmorphism (blur-heavy frosted glass walls)
- Excessive rounded cards that reduce information density
- Too many competing accent colors
- Overly technical jargon-heavy labels
- Stock security illustrations (shields, padlocks, abstract cyberscapes)

### [NullTrust] Do NOT avoid on the dashboard

The following Mercury "avoid" items are **permitted — and intentional** in the NullTrust dashboard:

- **Semantic color density** — TRUSTED/FLAGGED/BLOCKED states use full green/amber/red. This is not decoration, it is the core product output.
- **Animated status indicators** — pulsing live indicators communicate real-time data flow. Use purposefully, not decoratively.
- **Dark background** — the security SOC aesthetic is dark-first. Light surfaces are reserved for the landing page only.
- **Dense information panels** — a SOC console is intentionally data-rich. Mercury's "breathe" principle applies to whitespace *within* panels, not to reducing panel count.

### Desired impression

**Landing page:**
> "This is a serious security product. I understand the problem it solves and I trust this team built it well."

**[NullTrust] Dashboard:**
> "I can see exactly what is happening in my service mesh right now. I know what is blocked, what is at risk, and what to do next."

---

# 3. Color System

NullTrust uses a **split color strategy**: the landing page follows Mercury's restrained neutral palette; the dashboard uses a dark-first security palette with full semantic color visibility.

---

## 3A. Landing Page Colors (Mercury-faithful)

Use a restrained neutral palette.

| Token | HEX | Purpose |
|---|---:|---|
| Ink / Primary | `#111827` | Primary text, icons, primary actions |
| White | `#FFFFFF` | Cards, panels, main page background |
| Soft Gray | `#F3F4F6` | Subtle section backgrounds |
| Border Gray | `#E5E7EB` | Borders, dividers |
| Muted Gray | `#6B7280` | Secondary text, captions |

### Landing accent colors

| Token | HEX | Purpose |
|---|---:|---|
| Brand Red | `#C41E3A` | Primary CTA, brand identity, blocked indicators |
| Brand Red Hover | `#9F1239` | Hover / pressed state |
| Brand Red Soft | `#FEE2E2` | Accent backgrounds, alert tints |
| Success | `#059669` | Trusted traffic, positive states |
| Success Soft | `#D1FAE5` | Positive background tint |
| Warning | `#D97706` | Flagged / medium risk |
| Warning Soft | `#FEF3C7` | Warning background tint |

### [NullTrust] Landing color rule

Use approximately:

- **70%** white and light gray surfaces
- **20%** `#111827` typography and structural elements
- **10%** `#C41E3A` brand red for CTAs, highlights, and blocked-state indicators

The landing page should remain readable and credible even with accent colors muted.

---

## 3B. [NullTrust] Dashboard Colors (Dark security palette)

The dashboard is a live SOC console. Full semantic color visibility is not optional — it is the core product output.

| Token | HEX | Purpose |
|---|---:|---|
| Page Background | `#0F1117` | Main dashboard background |
| Surface 1 | `#1A1D27` | Panels, cards |
| Surface 2 | `#252836` | Nested surfaces, table rows |
| Border | `#2D3148` | Panel borders, dividers |
| Text Primary | `#F9FAFB` | Headings, primary labels |
| Text Muted | `#9CA3AF` | Secondary labels, captions |
| Text Subtle | `#6B7280` | Tertiary text, timestamps |

### [NullTrust] Dashboard semantic colors

These are **primary information** — not decoration. Never reduce or hide these.

| Token | HEX | Meaning |
|---|---:|---|
| Trusted / Allow | `#059669` | Service operating normally |
| Flagged / Warn | `#D97706` | Anomaly detected, monitoring |
| Blocked / Danger | `#C41E3A` | Request blocked, active threat |
| Quarantined | `#7C3AED` | Service isolated, tokens revoked |
| Live indicator | `#059669` | Real-time connection active |
| Mock indicator | `#3B82F6` | Mock/demo mode active |

### [NullTrust] Dashboard color rule

- **60%** dark neutral surfaces
- **25%** text and structural elements
- **15%** semantic status colors — intentionally visible, never suppressed

Unlike Mercury's fintech palette, semantic colors on the dashboard must be **immediately readable from a distance**. A blocked service must be unmistakably red.

---

# 4. Typography

Typography is one of the most important parts of the theme.

## Recommended font families

### Primary options

- Inter
- Geist
- Suisse Intl
- Graphik
- SF Pro Display

### More editorial alternatives

- Instrument Sans
- Söhne
- Neue Haas Grotesk
- ABC Diatype

## Recommended hierarchy

| Style | Size | Weight | Line Height |
|---|---:|---:|---:|
| Display XL | 72–88px | 500–600 | 0.95–1.05 |
| Display | 56–72px | 500–600 | 1.0–1.05 |
| H1 | 48–56px | 500–600 | 1.05–1.1 |
| H2 | 40–48px | 500–600 | 1.1–1.15 |
| H3 | 28–32px | 500–600 | 1.15–1.2 |
| H4 | 22–24px | 500–600 | 1.2 |
| Body Large | 18px | 400 | 1.5 |
| Body | 16px | 400 | 1.45–1.6 |
| Body Small | 14px | 400–500 | 1.4–1.5 |
| Caption | 12–13px | 400–500 | 1.35 |

### Typography rules

- Use tight tracking for large headings.
- Keep headlines short.
- Avoid excessive bold text.
- Use weight changes rather than colors to create hierarchy.
- Keep body copy comfortable and readable.
- Do not use more than 2 font families.
- Prefer sentence case over all caps.

---

# 5. Spacing System

Use a consistent 4px/8px-based spacing system.

| Token | Value |
|---|---:|
| XS | 4px |
| SM | 8px |
| MD | 12px |
| LG | 16px |
| XL | 24px |
| 2XL | 32px |
| 3XL | 40px |
| 4XL | 48px |
| 5XL | 64px |
| 6XL | 80px |
| 7XL | 96px |
| 8XL | 128px |

### Key principle

Use **more whitespace than you initially think you need**.

Large sections can comfortably use:

- 80–128px vertical padding on desktop
- 48–80px on tablet
- 40–64px on mobile

---

# 6. Grid System

## Desktop

Recommended:

- Max content width: `1200–1440px`
- Grid: 12 columns
- Gutter: `20–32px`
- Side padding: `32–64px`

## Tablet

- 8-column grid
- 24px gutters
- 24–40px side padding

## Mobile

- 4-column grid
- 16px gutters
- 16–20px side padding

### Layout rule

Do not force everything into cards.

Use:

- whitespace
- vertical rhythm
- dividers
- alignment
- typography
- subtle backgrounds

to create structure.

---

# 7. Border & Divider System

Borders should be extremely subtle.

### Default

```text
1px solid #E8E8E3
```

### Strong divider

```text
1px solid #DADAD4
```

### Dark surface divider

```text
1px solid rgba(255,255,255,0.12)
```

Avoid thick borders.

Avoid using borders around every component.

---

# 8. Border Radius

Recommended radius scale:

| Token | Radius |
|---|---:|
| XS | 4px |
| SM | 6px |
| MD | 8px |
| LG | 12px |
| XL | 16px |
| 2XL | 20px |
| 3XL | 24px |
| Pill | 999px |

### Usage

- Buttons: 8–12px
- Inputs: 8–12px
- Cards: 12–20px
- Large product panels: 20–24px
- Tags / badges: pill or 6–8px

Avoid making every element pill-shaped.

---

# 9. Shadows

The theme should use very subtle elevation.

### Small elevation

```text
0 1px 2px rgba(0,0,0,0.04)
```

### Medium elevation

```text
0 8px 24px rgba(0,0,0,0.06)
```

### Large elevation

```text
0 20px 50px rgba(0,0,0,0.08)
```

### Rule

Use shadows primarily for:

- Dropdowns
- Modals
- Floating panels
- Elevated product previews

Do not put large shadows on every card.

---

# 10. Surface System

Use a small number of surface levels. NullTrust defines separate surface stacks for the landing page and the dashboard.

## Landing page surfaces (Mercury-faithful)

| Level | Value | Usage |
|---|---|---|
| Level 0 — Page | `#FFFFFF` | Main page background |
| Level 1 — Section alt | `#F3F4F6` | Alternating section backgrounds |
| Level 2 — Card | `#FFFFFF` + 1px `#E5E7EB` border | Cards, feature panels |
| Level 3 — Dark feature | `#111827` | Footer, dark CTA sections |
| Level 4 — Accent | `#FEE2E2` | Red tint backgrounds, alert sections |

## [NullTrust] Dashboard surfaces (Dark security palette)

| Level | Value | Usage |
|---|---|---|
| Level 0 — Page | `#0F1117` | Full dashboard background |
| Level 1 — Panel | `#1A1D27` | Main cards, graph containers, feed panels |
| Level 2 — Nested | `#252836` | Table rows, sub-panels, stat tiles |
| Level 3 — Border | `#2D3148` | All panel borders and dividers |
| Level 4 — Hover | `#252836` / `#2D3148` | Interactive row hover states |
| Level 5 — Accent surface | Semantic color + `/20` alpha | Alert tints: red, amber, purple overlays |

This keeps each surface visually coherent within its context.

---

# 11. Navigation

## Marketing navigation

Recommended structure:

```text
LOGO

Products
Solutions
Resources
Pricing

        Sign in
        [ Get started ]
```

Characteristics:

- Minimal height
- Strong horizontal spacing
- Very little visual chrome
- Sticky navigation when appropriate
- Primary CTA visually distinct but restrained

## Application navigation

Recommended:

```text
LOGO

Overview
Transactions
Accounts
Cards
Payments
Invoices
Expenses
Team

----------------

Analytics
Reports

----------------

Settings
Help
```

### Sidebar characteristics

- Width: `220–260px`
- Background: same as app or slightly contrasting
- No heavy shadow
- Selected state uses subtle background
- Icons are secondary to labels
- Keep navigation calm and readable

---

# 12. Dashboard Architecture

A Mercury-inspired dashboard should feel like a financial workspace rather than a traditional admin panel.

## Recommended structure

```text
┌──────────────────────────────────────────────────────┐
│ Sidebar                         Top navigation       │
│                                                      │
│ Overview                       Search / Profile      │
│ Transactions                                         │
│ Accounts                       Good morning, Alex    │
│ Cards                           ─────────────────    │
│ Payments                       $248,920.42           │
│ Invoices                        Total balance         │
│ Expenses                                             │
│ Team                           Cash flow              │
│                                ┌──────────────────┐  │
│                                │                  │  │
│                                │     CHART        │  │
│                                │                  │  │
│                                └──────────────────┘  │
│                                                      │
│                                Recent activity       │
│                                ───────────────────   │
│                                Stripe       -$2,400 │
│                                AWS          -$1,284 │
└──────────────────────────────────────────────────────┘
```

---

# 13. Dashboard Header

Example:

```text
Good morning, Alex

Here's what's happening with your business.
```

Then:

```text
[ Search ]          [ Date range ] [ Notifications ] [ Avatar ]
```

### Rules

- Keep header compact.
- Avoid giant dashboard headers.
- Use one strong primary heading.
- Put utilities to the right.
- Do not overload the first viewport.

---

# 14. Financial Summary Cards

Instead of many equal cards, prioritize one or two important metrics.

### Example

```text
Total balance

$248,920.42

+12.4% this month
```

Secondary metrics:

```text
Operating cash       $180,240
Pending              $24,820
Incoming             $43,860
```

### Design

- White surface
- 16–20px radius
- Very subtle border
- Large number
- Small supporting label
- Small semantic trend indicator

---

# 15. Charts

Charts should feel editorial and lightweight.

## Recommended chart types

- Line chart
- Area chart
- Bar chart
- Stacked bar
- Donut chart only when necessary
- Sparkline
- Comparison chart

### Chart style

- Minimal grid lines
- No unnecessary borders
- Clear tooltip
- Strong primary data series
- Muted secondary series
- Short axis labels
- Clear date range

Avoid rainbow charts.

Use color only to distinguish meaningful categories.

---

# 16. Transaction Table

Recommended columns:

```text
Transaction
Date
Category
Status
Amount
```

Example:

```text
Stripe
Jul 30
Software
Completed
-$2,400.00
```

### Table principles

- Spacious rows
- 14–16px text
- Subtle separators
- Right-align numeric values
- Strong primary transaction name
- Muted metadata
- Status shown with subtle semantic treatment
- Avoid excessive badges

---

# 17. Cards

Cards should group information rather than decorate the dashboard.

### Card structure

```text
Card title
Supporting description

Primary content

Optional action
```

### Example

```text
Cash flow
Your operating cash over the last 30 days

$84,200

[ Chart ]

View report →
```

### Card rule

If a card can be removed without reducing comprehension, consider removing it.

---

# 18. Buttons

## Landing page — Primary

Dark background (Mercury-faithful):

```text
Background: #111827
Text: #FFFFFF
Radius: 8–12px
Height: 40–48px
```

## Landing page — Brand red primary (NullTrust CTAs)

For main CTAs ("View Live Demo", "Open Dashboard"):

```text
Background: #C41E3A
Text: #FFFFFF
Radius: 8–12px
Height: 40–48px
Hover: #9F1239
```

## [NullTrust] Dashboard — Primary action

On the dark dashboard, `#111111` primary buttons become invisible. The dashboard primary button uses brand red:

```text
Background: #C41E3A
Text: #FFFFFF
Radius: 8px
Height: 36–40px
Hover: #9F1239
Focus ring: #C41E3A at 40% opacity, 2px offset
```

Use for: "Trigger Attack", "Run Full Demo", "Revoke Token", "Quarantine"

## [NullTrust] Dashboard — Danger action

For destructive high-risk actions (Quarantine, Force Revoke):

```text
Background: #991B1B
Text: #FFFFFF
Border: #C41E3A
Hover: #7F1D1D
```

## Secondary (both surfaces)

```text
Background: transparent
Border: current surface border color
Text: current surface text color
Hover: subtle background tint
```

## Ghost / tertiary

Text-only:

```text
View details →
Export CSV →
Back to overview →
```

### Button copy

Prefer on landing:

- View Live Demo
- Open Dashboard
- View on GitHub
- Get started

[NullTrust] Prefer on dashboard:

- Trigger
- Run Full Demo
- Quarantine Service
- Revoke Token
- Export CSV / JSON
- Run Simulation
- Resume Feed

Avoid:

- Click here
- Submit
- Learn more (everywhere)

---

# 19. Inputs

Inputs should be simple and calm.

```text
┌─────────────────────────────────────┐
│ Search transactions...              │
└─────────────────────────────────────┘
```

### Default

- Height: 40–48px
- Border: `#E8E8E3`
- Radius: 8–12px
- Background: `#FFFFFF`
- Focus: dark or accent outline
- Placeholder: muted gray

Avoid excessive colored input states.

---

# 20. Status Badges

## Landing page badges

Use semantic colors sparingly on the landing page — badges support the content, they do not lead it.

| State | Style |
|---|---|
| Success / Valid | Soft green background, green text |
| Warning / Unsigned | Soft amber background, amber text |
| Error / Tampered | Soft red background, red text |
| Neutral | Soft gray background, gray text |

## [NullTrust] Dashboard badges — PRIMARY information

> **Critical override from Mercury defaults.**
> On the NullTrust dashboard, status badges are **not secondary** — they ARE the primary information output of the system. Every allow/flag/block decision is surfaced as a badge. They must be immediately readable, visually distinct, and never visually suppressed.

| State | Badge style | Meaning |
|---|---|---|
| TRUSTED | Green bg `#059669/20` + green text + green border | Service operating normally |
| FLAGGED | Amber bg `#D97706/20` + amber text + amber border | Anomaly detected, under watch |
| BLOCKED | Red bg `#C41E3A/20` + red text + red border | Request actively blocked |
| QUARANTINED | Purple bg `#7C3AED/20` + purple text + purple border | Service isolated |
| ALLOW | Green — same as TRUSTED | Individual decision: allowed |
| FLAGGED | Amber — same as FLAGGED | Individual decision: flagged |
| BLOCK | Red — same as BLOCKED | Individual decision: blocked |

### [NullTrust] Badge rules for the dashboard

- Badges **lead** the row — they appear first, left-aligned
- Every decision feed entry must show a badge
- Color must be fully saturated — no `opacity: 0.5` reductions
- Pair every badge with a pulsing dot for live/active states
- Badge text is CAPS (ALLOW, BLOCK, FLAGGED) — uppercase communicates machine-generated precision
- Minimum width ensures consistent column alignment in feed/tables
- Never replace a badge with just a colored dot — the text label is required for accessibility

---

# 21. Empty States

Do not use huge illustrations.

Use:

```text
No transactions yet

Once you make your first transaction,
it will appear here.

[ Make a payment ]
```

Keep empty states:

- centered
- simple
- useful
- action-oriented

---

# 22. Modals & Drawers

Use modals for focused actions:

- Add account
- Send payment
- Create invoice
- Edit card
- Confirm transaction

### Modal design

- White background
- 16–24px radius
- Soft shadow
- 24–32px padding
- Clear title
- Short description
- Strong action
- Secondary cancel action

Avoid giant modal dialogs.

---

# 23. Microinteractions

Interactions should feel smooth and understated.

## Recommended motion

- 150–200ms for hover
- 200–300ms for menus
- 300–450ms for drawers
- 400–600ms for major page transitions

### Easing

Use:

```text
cubic-bezier(0.2, 0.8, 0.2, 1)
```

### Examples

- Button slightly darkens on hover
- Cards subtly lift
- Sidebar selection transitions smoothly
- Dropdown fades + translates 4–8px
- Charts animate when first loaded
- Numbers count up when appropriate

Avoid excessive bouncing or dramatic animations.

---

# 24. Marketing Page Structure

For a Mercury-inspired marketing site:

```text
NAVIGATION

HERO
Large headline
Short supporting copy
Primary CTA
Product visual

TRUST / LOGOS

PRODUCT STORY
Short statement
Product screenshot

FEATURE

Large visual
Short explanation

FEATURE GRID

Capability
Capability
Capability

PRODUCT DEEP DIVE

Dashboard / workflow visual

SOCIAL PROOF

Customer / metric / testimonial

FINAL CTA

FOOTER
```

---

# 25. Hero Pattern

Use a short, powerful headline.

Example:

```text
Everything your business
needs to move money.
```

Supporting copy:

```text
Manage accounts, payments, cards,
and financial operations from one place.
```

CTA:

```text
[ Get started ]
```

Then show the product.

### Hero rules

- H1: 56–88px desktop
- Maximum text width: approximately 700–850px
- Very generous vertical spacing
- One primary CTA
- Avoid paragraphs longer than 2–3 lines

---

# 26. Product Visualization

Product visuals are a major part of this direction.

Use:

- Real dashboard screenshots
- Browser frames
- Device frames
- Floating UI panels
- Cropped interface sections
- Large product mockups

Avoid generic stock illustrations.

### Advanced visual pattern

```text
Large product interface

        ┌───────────────────────┐
        │ Dashboard             │
        │                       │
        │     Chart             │
        │                       │
        └───────────────────────┘

     Small floating UI panel
           ┌──────────────┐
           │ Payment sent │
           └──────────────┘
```

---

# 27. 3D / Motion Direction

3D can be added, but it should not destroy the restrained aesthetic.

### Suitable 3D elements

- Abstract financial objects
- Floating cards
- Coins
- Geometric forms
- Data blocks
- Soft glass objects
- Product device models

### Avoid

- Overly glossy crypto imagery
- Neon cyberpunk
- Excessive particles
- Giant spinning objects
- 3D used without meaning

### Best approach

Use 3D as a **hero accent**, not as the entire interface language.

---

# 28. Iconography

Use simple line icons.

Recommended visual properties:

- 1.5–2px stroke
- Rounded joins
- 16–20px standard size
- 20–24px feature size

Suitable icon libraries:

- Lucide
- Phosphor
- Radix Icons
- Heroicons

Icons should support the text rather than compete with it.

---

# 29. Data Visualization Theme

### Primary data

Use a strong neutral or primary color.

### Secondary data

Use muted gray.

### Positive

Use green.

### Negative

Use red.

### Highlight

Use one accent.

Example:

```text
Revenue        ███████████████
Expenses       █████████
Profit         █████████████████
```

Keep charts visually quiet so the actual numbers remain the focus.

---

# 30. Responsive Behavior

## Desktop

- Large whitespace
- Full sidebar
- Multi-column layouts
- Large charts
- Expanded tables

## Tablet

- Reduced navigation
- 2-column layouts
- Collapsible sidebar
- Smaller typography

## Mobile

- Bottom navigation or compact menu
- Single-column content
- Horizontal scrolling for complex tables
- Stacked summary metrics
- Full-width actions

### Mobile principle

Do not simply shrink the desktop design.

Recompose the information hierarchy.

---

# 31. Accessibility

The premium visual style should still be accessible.

### Requirements

- Body text should have strong contrast.
- Interactive controls need visible focus states.
- Do not rely only on color to communicate status.
- Provide text labels alongside icons where necessary.
- Maintain minimum comfortable touch targets around 44px.
- Support keyboard navigation.
- Respect reduced-motion preferences.

---

# 32. Design Tokens

Recommended token structure:

```text
color/
  background
  surface
  surface-elevated
  text-primary
  text-secondary
  text-muted
  border
  accent
  success
  warning
  error
  info

spacing/
  1 = 4px
  2 = 8px
  3 = 12px
  4 = 16px
  5 = 24px
  6 = 32px
  7 = 40px
  8 = 48px
  9 = 64px
  10 = 80px
  11 = 96px
  12 = 128px

radius/
  sm = 6px
  md = 8px
  lg = 12px
  xl = 16px
  2xl = 20px
  3xl = 24px
  pill = 999px

shadow/
  sm
  md
  lg

typography/
  display
  h1
  h2
  h3
  body-lg
  body
  body-sm
  caption
```

---

# 33. Figma Organization

Recommended Figma file structure:

```text
00 — Cover
01 — Foundations
    Colors
    Typography
    Spacing
    Grid
    Radius
    Shadows

02 — Components
    Buttons
    Inputs
    Selects
    Tables
    Cards
    Badges
    Navigation
    Modals
    Dropdowns

03 — Data Visualization
    Line charts
    Bar charts
    Area charts
    Sparklines
    Tooltips

04 — Dashboard
    Overview
    Transactions
    Accounts
    Cards
    Payments
    Invoices
    Analytics
    Settings

05 — Marketing
    Homepage
    Product pages
    Pricing
    About
    CTA sections

06 — Prototypes
    Core user flows
    Navigation
    Payment flow
    Account flow
```

---

# 34. Component Naming

Use a consistent naming system.

```text
Button/Primary
Button/Secondary
Button/Ghost

Input/Default
Input/Error
Input/Disabled

Card/Balance
Card/Metric
Card/Activity

Table/Transaction
Table/Invoice

Badge/Success
Badge/Pending
Badge/Error

Navigation/Sidebar
Navigation/Topbar

Modal/Payment
Modal/Confirmation
```

---

# 35. Dashboard UX Patterns to Prioritize

The most valuable patterns to study and implement are:

1. Global search
2. Command menu
3. Quick actions
4. Persistent account context
5. Clear balance hierarchy
6. Time-range filters
7. Drill-down charts
8. Transaction filtering
9. Sortable tables
10. Inline actions
11. Empty states
12. Contextual notifications
13. Activity timeline
14. Saved views
15. Responsive navigation
16. Keyboard shortcuts
17. Progressive disclosure
18. Confirmation states
19. Undo where appropriate
20. Clear success/error feedback

---

# 36. What NOT to Copy

## On the landing page

Avoid generic SaaS dashboard clichés:

```text
Hero with abstract shapes
↓
"Trusted by 500+ companies" logos
↓
3 identical feature cards
↓
Another feature section
↓
Testimonials
↓
Footer
```

Instead, use product-first storytelling:

```text
Problem (what goes wrong without this)
↓
Solution (how NullTrust solves it)
↓
How it works (the mechanism, not just features)
↓
Proof (metrics, architecture, real numbers)
↓
Product preview (the actual dashboard)
↓
Call to action (go try it live)
```

## [NullTrust] On the dashboard

Avoid turning the security console into a generic admin panel:

```text
Sidebar
↓
4 equal metric cards with no hierarchy
↓
3 decorative charts
↓
Huge table with 12 columns
↓
More cards
```

Instead, establish a clear operational hierarchy:

```text
What is the overall mesh state right now? (KPI row)
↓
Where is the threat? (Live traffic graph)
↓
How severe is it? (Latency gauge + trust scores)
↓
What exactly happened? (Decision feed — real-time, human-readable)
↓
What do I do about it? (Attack playground / quarantine actions)
↓
Where is the full history? (Incident timeline / audit log)
```

The dashboard hierarchy must answer:

1. **What is blocked right now?** (visible within 2 seconds of opening)
2. **Which service is compromised?** (graph node color + trust score)
3. **Why was it blocked?** (decision feed human-readable reason)
4. **What is the blast radius?** (quarantine action, token revocation)
5. **Where can I investigate further?** (incidents, identity inspector, audit log)

---

# 37. Overall Design Formula

Use this as the master direction:

```text
Premium fintech
+
Editorial typography
+
Neutral color palette
+
Generous whitespace
+
Real product visuals
+
Subtle borders
+
Minimal shadows
+
Strong information hierarchy
+
Restrained motion
+
Purposeful data visualization
=
Mercury-inspired product experience
```

## Final Art Direction

The final UI should feel:

**“Premium financial software designed by a product team that cares about every pixel.”**

It should be visually sophisticated without looking flashy, information-dense without feeling cluttered, and powerful without feeling complicated.

---

# 38. Quick Reference

### Colors
- Background: `#F7F7F4`
- Surface: `#FFFFFF`
- Primary text: `#111111`
- Secondary text: `#6F6F6A`
- Border: `#E8E8E3`
- Accent: `#E5484D`

### Typography
- Primary: Inter / Geist / Suisse Intl
- Display: 56–88px
- Body: 16–18px
- Caption: 12–14px

### Layout
- Max width: 1200–1440px
- Grid: 12 columns desktop
- Gutter: 20–32px
- Section spacing: 80–128px

### Components
- Radius: 8–20px
- Border: 1px
- Shadows: subtle
- Buttons: 40–48px
- Inputs: 40–48px

### UX
- Minimal chrome
- Clear hierarchy
- Real product visuals
- Progressive disclosure
- Fast interactions
- Accessible states

### Visual keywords

`premium` `fintech` `editorial` `minimal` `calm` `modern` `clean` `trustworthy` `product-first` `data-driven` `spacious` `sophisticated`
