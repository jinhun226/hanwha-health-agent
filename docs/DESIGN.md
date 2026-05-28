# DESIGN.md — UI/UX Design System

> Project: AI Healthcare & Blockchain Reward Platform  
> Version: v1.0 | Philosophy: Radical Minimalism

---

## 1. Design Philosophy

### Core Principle: "Remove Until It Breaks, Then Add One Thing Back"

Inspired by Tesla and X (formerly Twitter), this platform embraces **radical minimalism** — not as a trend, but as a functional philosophy. Every element on screen must earn its place. If it doesn't inform, guide, or reward the user, it doesn't exist.

> "Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away." — Antoine de Saint-Exupéry

### Three Pillars

| Pillar | Description |
|---|---|
| **Signal over Noise** | Show only what the user needs right now. Context-aware UI surfaces content progressively. |
| **Confidence through Clarity** | Bold typography, strong contrast. No ambiguous states. Every interaction has an unambiguous outcome. |
| **Motion with Purpose** | Animations communicate meaning — a score going up, a token being earned. Never decorative. |

---

## 2. Brand Identity

### Voice & Tone

| Context | Tone | Example |
|---|---|---|
| Onboarding | Direct, energizing | "Your health score starts today." |
| Achievement | Restrained, factual | "Score improved 12 points this week." |
| Error | Clear, non-apologetic | "Connection failed. Retry." |
| Empty State | Honest, motivating | "No activity yet. Start your first mission." |

**Rules:**
- No exclamation marks in system messages
- No filler words ("just", "simply", "easily")
- Always active voice
- Numbers beat adjectives ("Up 12 pts" > "Great improvement")

---

## 3. Color System

### Base Palette

```
--color-bg-primary:     #0A0A0A   /* Near black — main background */
--color-bg-secondary:   #111111   /* Card/surface background */
--color-bg-tertiary:    #1A1A1A   /* Elevated surface */
--color-bg-overlay:     #222222   /* Modal, drawer backgrounds */

--color-border:         #2A2A2A   /* Default border */
--color-border-subtle:  #1E1E1E   /* Divider lines */
--color-border-strong:  #3A3A3A   /* Active/hover border */
```

### Text Hierarchy

```
--color-text-primary:   #F5F5F5   /* Headlines, primary content */
--color-text-secondary: #A0A0A0   /* Supporting text, labels */
--color-text-tertiary:  #606060   /* Placeholder, disabled */
--color-text-inverse:   #0A0A0A   /* Text on light backgrounds */
```

### Accent System

```
--color-accent:         #E8E8E8   /* Primary CTA — near white on black */
--color-accent-hover:   #FFFFFF   /* Hover state */

--color-score-high:     #4AE68A   /* Health score 80–100 (green) */
--color-score-mid:      #F5C842   /* Health score 50–79 (amber) */
--color-score-low:      #E85454   /* Health score 0–49 (red) */

--color-token:          #7B61FF   /* Blockchain token accent (electric indigo) */
--color-token-glow:     rgba(123, 97, 255, 0.15)
```

> **Rule:** Color is used for **data and status only** — not decoration. The score ring, token badge, and status indicators are the only colored elements in most screens.

---

## 4. Typography

### Type Scale

| Role | Font | Weight | Size | Line Height |
|---|---|---|---|---|
| Display (Score, Hero) | `DM Mono` | 300 | 64px / 4rem | 1.0 |
| Heading 1 | `DM Sans` | 500 | 28px / 1.75rem | 1.2 |
| Heading 2 | `DM Sans` | 500 | 20px / 1.25rem | 1.3 |
| Body | `DM Sans` | 400 | 15px / 0.9375rem | 1.6 |
| Label / Caption | `DM Mono` | 400 | 12px / 0.75rem | 1.4 |
| Micro | `DM Mono` | 400 | 10px / 0.625rem | 1.4 |

### Typography Rules

- **Score and metrics always use monospace** (`DM Mono`) — numbers must not reflow
- **All caps only for status labels** (e.g., `ACTIVE`, `CLAIMED`, `EXPIRED`)
- **Letter spacing on caps:** `+0.12em`
- **No italics** — use weight contrast instead
- **Maximum body line length:** 60 characters (prevents reading fatigue)

---

## 5. Spacing & Layout

### Spacing Scale (base-8)

```
--space-1:   4px
--space-2:   8px
--space-3:  12px
--space-4:  16px
--space-5:  24px
--space-6:  32px
--space-7:  48px
--space-8:  64px
--space-9:  96px
--space-10: 128px
```

### Grid

| Screen | Columns | Gutter | Max Width |
|---|---|---|---|
| Mobile (< 390px) | 4 | 16px | — |
| Mobile (390–768px) | 4 | 20px | — |
| Tablet (768–1024px) | 8 | 24px | — |
| Desktop (> 1024px) | 12 | 32px | 1280px |

### Layout Rules

- **Breathing room is intentional.** Generous padding (min 24px on mobile) signals confidence.
- **Card padding:** 24px (mobile), 32px (desktop)
- **No full-bleed cards** on desktop — cards always float on the background with a visible gap
- **Content hierarchy through spacing**, not color blocks

---

## 6. Component Library

### 6.1 Health Score Ring

The primary visual signature of the product. A circular arc showing score 0–100.

```
Anatomy:
  - Track ring:      2px, --color-border
  - Progress arc:    4px, color varies by score range
  - Score number:    DM Mono 300, 64px, centered
  - Label:           DM Mono 400, 10px, "HEALTH SCORE" — 8px below number
  - Delta badge:     DM Mono, 12px, ±N pts — appears bottom-right of ring

States:
  - Loading:         Track ring only, pulse animation (opacity 0.3 → 1.0, 1.2s)
  - Active:          Full arc with score + delta
  - Locked:          Track ring, score hidden, lock icon center
```

---

### 6.2 Mission Card

```
Layout (vertical stack, 24px padding):
  1. Status chip          — top-right: ACTIVE / COMPLETED / EXPIRED
  2. Mission title        — DM Sans 500, 17px
  3. Description          — DM Sans 400, 14px, --color-text-secondary, max 2 lines
  4. Progress bar         — 4px height, full width, --color-border track
  5. Footer row           — left: "N / N steps" | right: "+N tokens" (--color-token)

Card border:
  - Default:    1px --color-border
  - Active:     1px --color-border-strong
  - Completed:  1px --color-border-subtle, opacity 0.5

Interaction:
  - Tap: brief scale(0.98) → scale(1.0) over 120ms
  - No shadow elevation changes (flat aesthetic)
```

---

### 6.3 Token Badge

```
Anatomy:
  - Background:  --color-token-glow (subtle indigo fill)
  - Border:      1px --color-token, opacity 0.4
  - Icon:        Hexagon mark, 14px, --color-token
  - Amount:      DM Mono 400, 14px, --color-text-primary
  - Label:       "TKN", DM Mono 400, 11px, --color-text-secondary

Sizes:
  - sm:   24px height — used inline in lists
  - md:   32px height — used in cards
  - lg:   48px height — used in reward detail screen

Animation (on earn):
  - Scale 0.8 → 1.1 → 1.0, 300ms cubic-bezier(0.34, 1.56, 0.64, 1)
  - Brief glow pulse: --color-token-glow expands and fades
```

---

### 6.4 Buttons

```
Primary Button:
  - Background:   --color-accent (#E8E8E8)
  - Text:         --color-text-inverse (#0A0A0A)
  - Font:         DM Sans 500, 15px
  - Height:       52px (mobile), 48px (desktop)
  - Border-radius: 4px
  - Hover:        background → #FFFFFF
  - Active:       scale(0.98)
  - Disabled:     opacity 0.25, no pointer

Secondary Button:
  - Background:   transparent
  - Border:       1px --color-border-strong
  - Text:         --color-text-primary
  - All other specs same as Primary

Destructive Button:
  - Same as Secondary, text color → --color-score-low

Ghost / Text Button:
  - No background, no border
  - Text:         --color-text-secondary
  - Hover:        text → --color-text-primary
  - Underline on hover: 1px, --color-text-primary

Icon Button:
  - 44×44px touch target (always, even if visual is smaller)
  - No background by default
```

---

### 6.5 Navigation

```
Mobile Bottom Nav:
  - Background:   --color-bg-secondary
  - Border-top:   1px --color-border
  - Height:       56px + safe area inset
  - Icons:        24×24px
  - Active state: icon fill + label color → --color-text-primary
  - Inactive:     --color-text-tertiary
  - No badges (notification dots) on nav items — use in-screen indicators

Desktop Side Nav:
  - Width:        240px (collapsed: 64px)
  - Background:   --color-bg-secondary
  - Border-right: 1px --color-border
  - Collapse:     icon-only mode, full label on hover
```

---

### 6.6 Data & Metrics Display

```
Metric Block:
  - Value:        DM Mono 300, large (32–48px depending on context)
  - Unit/Label:   DM Mono 400, 11px, ALL CAPS, --color-text-secondary
  - Delta:        DM Mono 400, 12px, colored (green/red), prefixed ▲/▼

Trend Sparkline:
  - Height:       32px
  - Line:         1.5px stroke, --color-score-high or --color-score-low
  - No axes, no labels (use tooltips only on tap/hover)
  - Background:   none

Table / List:
  - Row height:   52px
  - Divider:      1px --color-border-subtle (horizontal only)
  - No zebra striping
  - Active row:   background → --color-bg-tertiary
```

---

## 7. Iconography

### System

- **Library:** Lucide Icons (line style only)
- **Default size:** 20×20px (touch targets always 44×44px)
- **Stroke width:** 1.5px — never fill icons
- **Color:** inherits text color (no standalone icon colors)

### Custom Icons

Three custom icons specific to this platform:

| Icon | Description | Usage |
|---|---|---|
| `health-ring` | Arc circle (open at bottom) | Score displays |
| `token-hex` | Simple hexagon outline | Token amounts |
| `mission-check` | Minimal checkmark in circle | Completed missions |

---

## 8. Motion & Animation

### Easing Tokens

```
--ease-default:    cubic-bezier(0.4, 0, 0.2, 1)     /* Material standard */
--ease-out:        cubic-bezier(0, 0, 0.2, 1)         /* Decelerate */
--ease-spring:     cubic-bezier(0.34, 1.56, 0.64, 1)  /* Overshoot — use sparingly */
--ease-linear:     linear                              /* Progress bars only */
```

### Duration Tokens

```
--duration-instant:  80ms    /* State changes (active press) */
--duration-fast:    150ms    /* Hover effects, micro-interactions */
--duration-normal:  250ms    /* Most transitions */
--duration-slow:    400ms    /* Page transitions, score reveals */
--duration-score:   800ms    /* Score ring animation on load */
```

### Animation Rules

1. **Score ring reveal:** Arc draws from 0 to value over 800ms, `--ease-out`. Score number counts up simultaneously.
2. **Token earn:** Badge spring-scales up (300ms, `--ease-spring`). No confetti, no particles.
3. **Screen transitions:** Horizontal slide (mobile), fade-up (desktop). 250ms, `--ease-out`.
4. **Loading states:** Opacity pulse only — no spinners except for critical async actions.
5. **No looping animations** in idle state — motion stops when the user stops interacting.

---

## 9. Server-Driven UI (SDUI) Contract

The platform uses SDUI to allow real-time UI changes without app updates.

### Supported Component Types

```json
{
  "component": "mission_card" | "score_widget" | "token_badge" |
               "content_banner" | "metric_block" | "cta_button",
  "variant":  "default" | "compact" | "featured",
  "props":    { ... component-specific props ... },
  "visible":  true | false,
  "order":    0
}
```

### SDUI Rules

- **Layout is server-controlled.** Component order, visibility, and variant are driven by API.
- **Styles are client-controlled.** Colors, typography, spacing live in the app's design tokens — server cannot override them.
- **No custom CSS from server.** Prevents brand inconsistency across deployments.
- **Component fallback:** If unknown component type is received, render nothing (no crash, no error UI).

---

## 10. Accessibility

| Standard | Requirement |
|---|---|
| Color contrast | WCAG AA minimum (4.5:1 for body text, 3:1 for large text) |
| Touch targets | 44×44px minimum on all interactive elements |
| Focus indicators | 2px outline, --color-accent, offset 2px |
| Screen reader | All interactive elements have `aria-label` |
| Motion | Respect `prefers-reduced-motion` — disable all transitions |
| Font size | Minimum 12px rendered (no sub-12 labels) |

---

## 11. Dark Mode

This product is **dark-first**. There is no light mode in v1.

> Rationale: Aligns with Tesla and X's dark-native aesthetic. Reduces eye strain during health tracking (morning/evening usage). Emphasizes the score ring and token accent colors with maximum contrast.

Light mode may be considered post-PoC based on user research.

---

## 12. Design Patterns to Avoid

| Anti-pattern | Why |
|---|---|
| Gradient backgrounds | Adds noise, dilutes focus on data |
| Celebration animations (confetti, fireworks) | Inconsistent with the brand's restrained confidence |
| Full-screen modals for simple confirmations | Use bottom sheets (mobile) or inline confirmation |
| Empty states with illustrations | Use minimal text + single action CTA |
| Skeleton loaders with complex shapes | Use opacity pulse only |
| Numeric labels on every chart axis | Show on tap/hover only |
| Progress expressed as percentage text | Always use a visual bar/arc first |

---

## Change Log

| Version | Date | Notes |
|---|---|---|
| v1.0 | 2026.01 | Initial design system |
