---
name: "My Fitness — Design System"
description: "High-contrast dark athletic design system pairing deep charcoal surfaces with electric lime accents and geometric display typography."
---

## Overview

My Fitness is a refined, high-contrast commercial gym and athletic club design system. It balances the raw energy of strength training with the calm clarity of a modern wellness studio: deep charcoal canvases eliminate visual noise, electric lime (`#B8F82E`) directs attention strictly to primary actions and featured programs, and bold geometric typography anchors each section with editorial authority.

- **Style:** High-Contrast Dark Minimalism
- **Audience:** Discerning commercial gym members, strength athletes, and wellness-focused professionals
- **Polarity:** Dark mode primary (`#141414` ground, `#F3F0EF` primary ink)

## Colors

The palette uses an electric lime primary (`#B8F82E`) for primary calls to action, active states, and featured program cards, paired with deep charcoal tonal surfaces derived from `#141414` so photography and typography stand out without pure-black halation.

- **Primary:** Electric lime (`#B8F82E`) paired with deep olive-black (`#131F00`) text for maximum legibility.
- **Surfaces:** Layered charcoal steps (`#141414` → `#1C1B1B` → `#262525` → `#313030`) separate sections and cards without heavy drop shadows.
- **Text & Outlines:** Crisp off-white (`#F3F0EF`) for headlines and primary copy, muted warm gray (`#ADABAA`) for supporting descriptions, and subtle `#313030` hairlines for structural dividers.

```yaml
colors:
  primary: "#B8F82E"
  on-primary: "#131F00"
  primary-container: "#364E00"
  on-primary-container: "#D6FF89"
  surface: "#141414"
  surface-container: "#1C1B1B"
  surface-container-high: "#262525"
  surface-container-highest: "#313030"
  on-surface: "#F3F0EF"
  on-surface-variant: "#ADABAA"
  outline: "#5F5E5E"
  outline-variant: "#313030"
  error: "#FF5449"
  on-error: "#141414"
```

## Typography

**Red Hat Display** drives all display, section, and card headings with tight tracking and strong geometric weight. **Radio Canada Big** handles body copy, navigation links, and action labels for clean legibility at small sizes. **Source Code Pro** is reserved for tabular metrics and stat counters.

```yaml
typography:
  display-xl:
    fontFamily: "Red Hat Display"
    fontSize: 88px
    fontWeight: 900
    lineHeight: 92px
    letterSpacing: -2px
  display-xl-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 32px
    fontWeight: 900
    lineHeight: 36px
    letterSpacing: -0.5px
  display-lg:
    fontFamily: "Red Hat Display"
    fontSize: 52px
    fontWeight: 800
    lineHeight: 58px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Red Hat Display"
    fontSize: 38px
    fontWeight: 800
    lineHeight: 44px
    letterSpacing: -0.75px
  headline-lg-mobile:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Red Hat Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Red Hat Display"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.5px
  label-md:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.8px
  label-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 1.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a centered **12-column grid** (`max-width: 1200px`) with generous horizontal breathing room and an **8px spacing scale** (4px half-step for tight icon-label pairs). Sections alternate between full-bleed dark hero/ticker bands and structured split or 3-column grids.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-md: 64px
  section-lg: 96px
  page-margin: 24px
```

## Elevation & Depth

Depth is conveyed through **tonal surface stepping** (`surface` → `surface-container` → `surface-container-high`) and **crisp hairline dividers** (`outline-variant`) rather than drop shadows. Featured elements (such as the center service card) invert to solid `primary` (`#B8F82E`) fill with `on-primary` (`#131F00`) ink.

## Shapes

The shape language is crisp and athletic, favoring clean rectangular geometry with subtle corner softening (`2px`–`4px`) on buttons and cards, and `full` (`9999px`) reserved for circular play-button icons and pagination indicators.

```yaml
rounded:
  sm: 2px
  DEFAULT: 4px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are crisp and immediate. Button hovers and card link transitions resolve within `150ms` using `ease-out`, animating only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Confident, direct, and welcoming—never aggressive or cliché.
- **Capitalisation:** Title Case for major display headlines and navigation; uppercase with wide tracking for small eyebrows, ticker items, and `SEE DETAILS` links.
- **Action Labels:** Clear verb-first phrases (`Make Appointment`, `Watch Video Profile`, `See All Services`, `Book a Tour`).
- **Metrics:** Tabular numerals (`tabular-nums`) for all experience years, member counts, and training skill percentages.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
