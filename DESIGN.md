# Design Brief — Aura Neumorphic Dashboard

## Aesthetic
Soft UI / Neumorphic — tactile, embossed depth, light grey (#E8ECF0) base. Every interactive element feels physical with dual-shadow depth system.

## Tone
Premium, intentional, tactile. Anti-flat. Users feel the weight and materiality of each button, card, and control.

## Color Palette

| Token | OKLCH | Hex | Purpose |
|-------|-------|-----|---------|
| Background | 0.945 0.004 210 | #E8ECF0 | Page base, neumorphic canvas |
| Foreground | 0.20 0.015 265 | #2A3E4D | Text, readable on background |
| Card | 0.96 0.002 210 | #F0F3F7 | Raised surfaces, soft emboss |
| Primary | 0.50 0.12 250 | #3B5A8F | UI controls, interactive states |
| Secondary (Active) | 0.75 0.08 220 | #7EB6E8 | Active tabs, highlights |
| Accent (Green) | 0.65 0.15 130 | #4CAF50 | Positive actions, streaks, badges |
| Border | 0.92 0.002 210 | #D4DAE0 | Soft dividers, neumorphic edges |
| Muted | 0.93 0.003 210 | #E2E7ED | Disabled, secondary surfaces |

## Typography
- **Display:** Nunito, 600–700 weight, rounded terminals, 24–32px
- **Body:** Nunito, 400–500 weight, 14–16px
- **UI labels:** Nunito, 600 weight, 12–14px, all pill/button text

## Structural Zones

| Zone | Treatment | Details |
|------|-----------|---------|
| Top App Bar | Neumorphic raised | Aura logo (left), notification bell (right), PWA checkmark. Shadow: light highlight + dark shadow. |
| Navigation Tabs | Pill-shaped, active=light-blue | Three prominent tabs. Active tab glows with secondary color. Dual shadows. |
| Main Content | Card grid, neumorphic | My Goals, Streaks Calendar, Method Trackers, Mental Diet Tally as raised cards. |
| Bottom Nav | Polished acrylic, sticky | Four icons: Dashboard (active glow), Journal, Vision Board, Profile. Strong raised effect. |
| Background | Solid light grey | #E8ECF0, no gradients. Abstract glass overlays float as decorative depth. |

## Elevation & Depth
- **Raised surface:** `-3px -3px 8px rgba(255,255,255,0.8), 4px 4px 12px rgba(163,177,198,0.6)`
- **Pressed (inset):** `inset -2px -2px 6px rgba(255,255,255,0.8), inset 2px 2px 4px rgba(163,177,198,0.6)`
- **Large circle:** `-4px -4px 12px rgba(255,255,255,0.8), 6px 6px 16px rgba(163,177,198,0.6)`

## Corner Radii
- Base cards: 24px
- Pill nav/buttons: 9999px
- Large circle (plus button): 50%
- Subtle dividers: 4px

## Spacing & Rhythm
- Card gaps: 16–24px
- Button padding: 12–16px
- Tab spacing: 8–12px
- Icon size: 20–28px

## Component Patterns
1. **Neumorphic Card (.aura-card):** Raised by default, pressed on interaction. Background: card OKLCH, border: 1px border OKLCH.
2. **Pill Button (.btn-pill):** Rounded 9999px, dual shadows, 600 weight text. Active: inset pressed state.
3. **Active Tab (.tab-active):** Light blue background (#7EB6E8), prominent raised shadow.
4. **Large Circle (.btn-circle-lg):** 72×72px green (#4CAF50), center-aligned icon, aggressive raised shadow, pressed on tap.
5. **Glass Overlay (.glass-overlay):** `backdrop-filter: blur(10px), background: rgba(255,255,255,0.1)`, 1.5rem radius, floating abstract.

## Motion
- All interactive: cubic-bezier(0.4, 0, 0.2, 1), 200ms
- Press/release: immediate shadow swap (raised ↔ pressed)
- Breathe animation: existing, preserved for guided sessions

## Constraints
- No raw hex values, all OKLCH tokens
- No harsh shadows or glows
- Dual shadows ALWAYS (light highlight + dark shadow)
- Button text always 600+ weight
- Card corners always ≥24px

## Signature Detail
Dual-shadow neumorphic system: light highlight (white, 80%) + dark shadow (grey, 60%) at ~15% opacity creates tactile, tangible depth. Every press/release is immediate and satisfying.

