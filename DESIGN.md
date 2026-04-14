# Design System: Wasis

> AI-powered nutrition tracker for Indonesians. Scan food. Track macros. Flex progress.

---

## 1. Visual Theme & Atmosphere

**Density:** 6/10 — Daily App Balanced. Information-rich without feeling like a cockpit. Breathing room is earned, not defaulted.

**Variance:** 7/10 — Confident asymmetry. Cards offset, not grid-locked. Hierarchy through weight contrast, not rigid columns.

**Motion:** 5/10 — Fluid CSS transitions for state changes. Spring-physics for screen entries. Perpetual micro-pulse on the primary calorie ring. No theatrical choreography.

**Vibe:** A high-performance training tool that feels engineered, not designed by committee. The palette is night-mode by nature — deep charcoal canvas, a single electric lime accent that cuts through the dark like a gym LED strip. Think athlete dashboard, not wellness app. Precise, purposeful, slightly aggressive. Every gram counts.

---

## 2. Color Palette & Roles

| Descriptive Name | Hex | Role |
|---|---|---|
| **Electric Lime** | `#d2f000` | Primary accent — CTAs, active states, calorie ring, focus rings, key data points |
| **Lime Glow** | `rgba(210, 240, 0, 0.15)` | Diffused background glow behind primary elements — cards, buttons, active nav items |
| **Lime Glow Intense** | `rgba(210, 240, 0, 0.25)` | Elevated glow — pressed button states, active tab indicators |
| **Near-Black Canvas** | `#131313` | App background — root screen fill |
| **Elevated Surface** | `#1c1c1c` | Card backgrounds, sheet surfaces, bottom nav fill |
| **Raised Surface** | `#242424` | Input fields, chip backgrounds, secondary cards |
| **Structural Border** | `#2e2e2e` | 1px dividers, card borders, separator lines |
| **Muted Border** | `rgba(255,255,255,0.06)` | Whisper-thin borders on glass-effect elements |
| **Primary Text** | `#f5f5f5` | Headlines, numbers, labels — near-white, not pure white |
| **Secondary Text** | `#9a9a9a` | Descriptions, sublabels, metadata |
| **Tertiary Text** | `#5a5a5a` | Placeholder text, timestamps, disabled states |
| **Protein Green** | `#22c55e` | Protein macro — consistent semantic color |
| **Carb Amber** | `#f59e0b` | Carbohydrate macro — warm amber, not yellow |
| **Fat Orange** | `#f97316` | Fat macro — distinct from carb amber |
| **Danger Red** | `#ef4444` | Destructive actions, over-limit warnings |

**Banned colors:** Pure black `#000000`. Pure white `#ffffff`. Purple/violet in any form. Neon multi-color gradients. Warm grays mixed with cool grays.

---

## 3. Typography Rules

### Font Stack
```
Headlines / Display:  Plus Jakarta Sans — weights 700, 800
Body / UI:            Inter — weights 400, 500, 600
Mono / Data:          Inter — tabular-nums feature enabled
```

### Scale Hierarchy

| Role | Font | Weight | Size | Line Height | Letter Spacing |
|---|---|---|---|---|---|
| **Hero Display** | Plus Jakarta Sans | 800 | 56–72px / 3.5–4.5rem | 1.0 | -0.04em |
| **Screen Title** | Plus Jakarta Sans | 800 | 28–32px / 1.75–2rem | 1.1 | -0.02em |
| **Section Header** | Plus Jakarta Sans | 700 | 20–24px / 1.25–1.5rem | 1.2 | -0.01em |
| **Card Title** | Plus Jakarta Sans | 700 | 16–18px | 1.3 | 0 |
| **Body** | Inter | 400 | 14–16px | 1.6 | 0 |
| **Label / Caption** | Inter | 600 | 11–12px | 1.4 | +0.06em (uppercase) |
| **Data / Number** | Inter | 700–800 | context-dependent | 1.0 | -0.02em |
| **Micro Label** | Inter | 600 | 10px | 1.3 | +0.08em (uppercase) |

### Typography Rules
- **Macro numbers** (calorie count, gram values): Plus Jakarta Sans 800, Electric Lime `#d2f000` for primary metric, white for secondary
- **All uppercase labels** must use Inter 600 with `letter-spacing: 0.06–0.1em` — never uppercase Plus Jakarta Sans
- **Body text** max-width equivalent to ~65 characters per line
- **Hierarchy through weight contrast** — a 700→400 weight drop communicates subordination without size changes
- Numbers that update live must use `font-variant-numeric: tabular-nums` to prevent layout shift

---

## 4. Component Stylings

### Buttons

**Primary (Electric Lime)**
- Background: `#d2f000`, Text: `#131313` (near-black on lime)
- Shape: Pill — `border-radius: 999px`
- Padding: `14px 28px` — generous horizontal breathing room
- Font: Inter 700, 15–16px
- Glow: `box-shadow: 0 0 20px rgba(210, 240, 0, 0.3), 0 4px 12px rgba(210, 240, 0, 0.15)` at rest
- Active state: Glow intensifies to `0 0 30px rgba(210, 240, 0, 0.5)`, `translateY(1px)` tactile push
- Disabled: `opacity: 0.35`, glow removed

**Secondary (Ghost)**
- Background: `#1c1c1c`, Border: `1px solid #2e2e2e`
- Text: `#f5f5f5`, Shape: Pill `border-radius: 999px`
- Active: border shifts to `#d2f000`, faint lime glow `rgba(210,240,0,0.1)`

**Destructive**
- Background: `rgba(239, 68, 68, 0.1)`, Border: `1px solid rgba(239,68,68,0.4)`
- Text: `#f87171`

**Banned:** Rectangular buttons. Gradient buttons. Shadow-only buttons without background. Multiple buttons of equal visual weight on same screen.

---

### Cards & Containers

**Standard Card**
- Background: `#1c1c1c`
- Border: `1px solid #2e2e2e`
- Corner radius: `20px` — generously rounded, not pill
- Shadow: none by default — depth conveyed by background contrast, not shadow
- Active/selected state: border shifts to `rgba(210, 240, 0, 0.4)`, inner background shifts to `rgba(210, 240, 0, 0.05)`

**Feature Card (Calorie / Progress)**
- Background: `#1c1c1c`
- Border: `1px solid rgba(210, 240, 0, 0.2)` — permanent lime-tinted border
- Glow: `box-shadow: 0 0 40px rgba(210, 240, 0, 0.08)` — ambient bloom behind card
- Corner radius: `24px`

**Stat / Macro Card (small)**
- Background: `#1c1c1c`, Border: `1px solid #2e2e2e`
- Corner radius: `16px`
- Compact padding: `12–14px`

**Banned:** Pure flat-colored cards without border or contrast distinction. Cards with heavy drop shadows. Overlapping card elements.

---

### Inputs & Forms

- Background: `#1c1c1c`, Border: `1px solid #2e2e2e`
- Corner radius: `14px`
- Padding: `14px 16px`
- Font: Inter 400, `#f5f5f5`
- Placeholder: Inter 400, `#5a5a5a`
- Focus state: border shifts to `rgba(210, 240, 0, 0.5)`, faint lime background wash `rgba(210,240,0,0.03)`
- Label: Inter 600, 11px, uppercase, `letter-spacing: 0.06em`, color `#9a9a9a`, positioned **above** input
- Error: Inter 400, 12px, `#f87171`, positioned below input
- **Banned:** Floating labels. Full-width borders with no border-radius. Input shadows.

---

### Selection Chips

- Background: `#1c1c1c`, Border: `1px solid #2e2e2e`
- Shape: Pill `border-radius: 999px`
- Padding: `8px 16px`
- Font: Inter 500, 14px, `#9a9a9a`
- Selected: background `rgba(210,240,0,0.08)`, border `rgba(210,240,0,0.5)`, text `#d2f000`
- Glow on selected: `box-shadow: 0 0 12px rgba(210, 240, 0, 0.15)`

---

### Goal / Option Cards (Onboarding)

- Full-width tappable card
- Background: `#1c1c1c`, Border: `1px solid #2e2e2e`
- Corner radius: `18px`, Padding: `18–20px`
- Selected: background `rgba(210,240,0,0.06)`, border `1px solid rgba(210,240,0,0.45)`
- Title: Plus Jakarta Sans 700, `#f5f5f5` → shifts to `#d2f000` when selected
- Description: Inter 400, 13px, `#9a9a9a`
- Tag pill: Inter 600, 11px — background shifts to `rgba(210,240,0,0.1)`, text `#d2f000` when selected

---

### Progress Ring (Calorie Tracker)

- Track color: `#242424` — recessed, raised surface
- Progress stroke: `#d2f000` — Electric Lime
- Glow on stroke: `filter: drop-shadow(0 0 8px rgba(210, 240, 0, 0.6))`
- Stroke cap: `round`
- Animation: Spring-eased fill on mount, perpetual slow pulse `(scale 1.0 → 1.02 → 1.0)` when at 100%
- Center label: Plus Jakarta Sans 800, `#f5f5f5` for number, Inter 400 11px `#9a9a9a` for sublabel

---

### Macro Progress Bars

- Track: `#242424`, Height: `6px`, corner radius: `999px`
- Protein fill: `#22c55e`
- Carb fill: `#f59e0b`
- Fat fill: `#f97316`
- Animation: width transition `0.4s cubic-bezier(0.4, 0, 0.2, 1)` on mount
- Label: Inter 600, 12px uppercase — left side. Value: Inter 600, right side with current/target format

---

### Meal Cards

- Background: `#1c1c1c`, Border: `1px solid #2e2e2e`, corner radius: `16px`
- Food image/icon: `64×64px`, `border-radius: 12px`
- Food name: Plus Jakarta Sans 700, 15px, `#f5f5f5`
- Meta (meal type · portion): Inter 400, 13px, `#9a9a9a`
- Calorie value: Inter 700, 16px, `#d2f000` — Electric Lime, always
- Macro dot indicators: `8×8px` pill, filled with macro color, followed by Inter 400 12px label

---

### Loading / Skeleton States

- Skeleton fill: `#242424`
- Shimmer: diagonal gradient sweep `#242424 → #2e2e2e → #242424`, 1.5s infinite
- Match exact layout dimensions of the content they replace
- **Banned:** Generic circular spinners. Full-screen loading overlays. `ActivityIndicator` in primary UI.

---

### Empty States

- Container: centered, padding `32px`
- Icon: large contextual emoji or simple SVG illustration — no generic "no data" boxes
- Title: Plus Jakarta Sans 700, 15px, `#f5f5f5`
- Subtitle: Inter 400, 13px, `#9a9a9a`, centered, max 200px width
- CTA: optional ghost button below

---

## 5. Bottom Navigation — Floating Pill

The tab bar is a **floating pill**, detached from screen edges, centered horizontally.

**Geometry:**
- Shape: `border-radius: 999px` — full pill
- Width: `auto` (content-hugging) or max `340px`
- Height: `64px`
- Bottom offset: `24px` from safe area bottom
- Horizontal: centered (`alignSelf: center`)

**Surfaces:**
- Background: `rgba(28, 28, 28, 0.92)` — semi-transparent elevated surface
- Backdrop blur: `blur(20px)` — glassmorphism depth
- Border: `1px solid rgba(255, 255, 255, 0.06)` — whisper border
- Shadow: `0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 0.5px rgba(255,255,255,0.04)` — floating depth

**Tab Items:**
- Inactive icon: `#5a5a5a` — near-invisible, recessed
- Inactive label: hidden (icon-only for inactive states)
- Active icon: `#d2f000` — Electric Lime
- Active label: Inter 600, 11px, `#d2f000` (visible only for active tab)
- Active background: pill within pill — `rgba(210, 240, 0, 0.1)`, `border-radius: 999px`, `padding: 8px 16px`
- Active glow: `box-shadow: 0 0 16px rgba(210, 240, 0, 0.2)` on active pill

**Scan Tab (Center):**
- Elevated treatment — larger icon container `48×48px`
- Background: `#d2f000`, icon color: `#131313`
- Glow: `box-shadow: 0 0 24px rgba(210, 240, 0, 0.4), 0 4px 12px rgba(210, 240, 0, 0.2)`
- Slightly elevated: `translateY(-4px)` — floats above the nav pill
- Spring-physics press: `scale(0.92)` on tap, returns with spring overshoot

**Transition:**
- Tab switch: active pill slides horizontally with spring physics `stiffness: 200, damping: 22`
- Icon color transition: `0.2s ease`

---

## 6. Layout Principles

**Screen Padding:** `20–24px` horizontal, consistent across all screens.

**Safe Areas:** All content respects `SafeAreaView` — never render behind notch or home indicator.

**Vertical Rhythm:** `8px` base unit. Sections spaced in `16px`, `24px`, `32px` increments. Never arbitrary pixel values.

**Card Spacing:** `12px` gap between cards in lists. `16px` between sections.

**Onboarding Screens:**
- Left-aligned title blocks — never centered headers
- Step indicator: horizontal pill row, active step wider (`40px`) vs inactive (`24px`), `4px` height
- Single scrollable region with keyboard-avoiding behavior
- Fixed footer CTA, separated by `1px border-top`

**Dashboard Layout:**
- Header: greeting left, avatar button right — never centered
- Calorie ring + info row: horizontal split — ring left, stats right
- Macro bars: contained in a single card, not floating independently
- Meal list: full-width cards, no grid

**Diary Layout:**
- Date navigator: centered with chevron controls, sticky at top
- Meal sections: grouped with bold section headers, not tabs
- Summary card: horizontal row of 4 stats

**Floating FAB (Scan shortcut on Home):**
- Centered, `bottom: 90px` (above nav pill)
- Pill shape, `#d2f000` background, `#131313` text
- Glow: `box-shadow: 0 0 24px rgba(210, 240, 0, 0.35), 0 4px 16px rgba(210, 240, 0, 0.2)`
- Spring-physics: scale press feedback

---

## 7. Glow System

Glows are the primary depth mechanic in the dark canvas environment. They replace shadows.

| Element | Glow Value |
|---|---|
| Primary button (rest) | `0 0 20px rgba(210,240,0,0.3), 0 4px 12px rgba(210,240,0,0.15)` |
| Primary button (pressed) | `0 0 32px rgba(210,240,0,0.5)` |
| Active nav tab | `0 0 16px rgba(210,240,0,0.2)` |
| Scan nav button | `0 0 24px rgba(210,240,0,0.4), 0 4px 12px rgba(210,240,0,0.2)` |
| Feature card border | `0 0 40px rgba(210,240,0,0.08)` |
| Progress ring stroke | `drop-shadow(0 0 8px rgba(210,240,0,0.6))` |
| FAB scan button | `0 0 24px rgba(210,240,0,0.35), 0 4px 16px rgba(210,240,0,0.2)` |
| Selected chip | `0 0 12px rgba(210,240,0,0.15)` |
| Calorie result card | `0 0 60px rgba(210,240,0,0.06)` — ambient bloom |

**Rules:**
- Glow is exclusive to `#d2f000`-accented elements only
- Macro colors (green, amber, orange) do NOT glow
- Error red does NOT glow
- No stacked glows — one element, one glow level
- Glow transitions: `transition: box-shadow 0.2s ease`

---

## 8. Motion & Interaction

**Spring Physics Defaults:**
```
stiffness: 120
damping: 18
mass: 1
```

**Screen Transitions:**
- Stack push/pop: `fade` (current Expo setting) — keep as-is, minimal is correct
- Onboarding steps: horizontal slide between screens

**Mount Animations:**
- Screen content: `opacity 0→1` + `translateY 20→0`, `duration: 400ms`, `easing: cubic-bezier(0.4,0,0.2,1)`
- Staggered lists: cascade `50ms` delay per item, max 5 items staggered then simultaneous
- Calorie ring: stroke animates from 0 to value on mount, `duration: 800ms`, spring-eased

**Micro-Interactions:**
- Calorie ring at 100%: perpetual slow pulse `scale(1.0→1.02→1.0)`, `duration: 2s`, `easing: ease-in-out`, `infinite`
- Progress bars: fill animates on mount, `duration: 400ms`
- Button press: `scale(0.97)` active, spring return

**Scan result loading:**
- Skeleton shimmer on placeholder cards
- AI badge fades in after analysis complete — no abrupt appear

**Animate only:**
- `transform` (translate, scale, rotate)
- `opacity`
- Never animate `top`, `left`, `width`, `height`, `padding`

---

## 9. Onboarding Flow Design

**Step Indicator:**
- Horizontal row of 3 pill segments
- Active: `#d2f000`, `width: 40px`, `height: 4px`, `border-radius: 2px`
- Inactive: `#242424`, `width: 24px`
- Transition: width spring-animates on step change

**Step Label:** Inter 600, 11px, `#5a5a5a`, uppercase, `letter-spacing: 0.06em`

**Title:** Plus Jakarta Sans 800, 30–32px, `#f5f5f5`, left-aligned, `line-height: 1.15`, `letter-spacing: -0.02em`

**Subtitle:** Inter 400, 15px, `#9a9a9a`, `line-height: 1.5`

**Result Screen:**
- Calorie number: Plus Jakarta Sans 800, 64px, `#d2f000`, with ambient card glow
- Animated entry: `Animated.parallel` fade + slide up on mount
- Macro cards: 3-column equal split (acceptable for 3 items in isolation)

---

## 10. Anti-Patterns (Banned)

### Visual
- No pure black `#000000` backgrounds — use `#131313`
- No pure white `#ffffff` text — use `#f5f5f5`
- No neon purple, violet, or blue glow effects
- No multi-color gradients on text or backgrounds
- No stock-photo style food imagery placeholders
- No heavy drop shadows (`elevation: 10+` style) — use glow system instead
- No colored gradients on cards or backgrounds
- No warm/cool gray mixing — stay in neutral zinc territory

### Typography
- No centered titles on data/utility screens (diary, dashboard, profile) — left-align always
- No oversized hero numbers without context labels
- No all-caps Plus Jakarta Sans (reserve uppercase for Inter micro-labels only)
- No mixing font weights arbitrarily — follow the scale

### Layout
- No 3-equal-column grid for feature rows — use 3-item horizontal compact cards only for macros in isolation
- No content overlapping other content
- No horizontal scroll on primary screens
- No absolute-positioned elements stacking over each other
- No full-screen loading overlays blocking content

### Interaction
- No generic `ActivityIndicator` (circular spinner) in primary UI
- No abrupt content appear without transition
- No animation of layout properties (`width`, `height`, `top`, `left`)
- No simultaneous bulk list mounts — always stagger

### Copy & Content
- No AI wellness clichés: "Elevate", "Seamless", "Unlock", "Transform", "Journey" as product copy
- No fake statistics or placeholder metrics
- No "Scroll to explore" / "Swipe up" UI text
- No generic names ("User", "John Doe") — use actual user's name from store

---

## 11. Dark Theme Variables Reference

```typescript
// lib/constants.ts — updated token map
export const colors = {
  primary: '#d2f000',
  primaryGlow: 'rgba(210, 240, 0, 0.15)',
  primaryGlowIntense: 'rgba(210, 240, 0, 0.25)',
  background: '#131313',
  surface: '#1c1c1c',
  surfaceLight: '#242424',
  border: '#2e2e2e',
  borderMuted: 'rgba(255, 255, 255, 0.06)',
  textPrimary: '#f5f5f5',
  textSecondary: '#9a9a9a',
  textTertiary: '#5a5a5a',
  protein: '#22c55e',
  carbs: '#f59e0b',
  fat: '#f97316',
  danger: '#ef4444',
};
```

---

*Generated for Wasis v1.0 — React Native / Expo / NativeWind stack. Adapted from Stitch Design System methodology.*
