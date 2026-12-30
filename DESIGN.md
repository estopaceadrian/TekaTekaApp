---
version: alpha
name: TekaTeka
description: Location-first Philippines map with a Maps.me split of header, left panel, and map.
colors:
  primary: "#4a6f9c"
  primary-hover: "#3d5f87"
  primary-ink: "#314f6e"
  primary-soft: "#edf2f7"
  brand: "#2a7a4b"
  success: "#146c3a"
  success-soft: "#e7f6ec"
  xp: "#8a6500"
  xp-soft: "#fff4cc"
  danger: "#8b3650"
  danger-soft: "#faf4f6"
  danger-border: "#e8d2d9"
  text: "#3d4654"
  text-strong: "#171b22"
  muted: "#5c6573"
  muted-soft: "#6a7382"
  bg: "#f4f6f8"
  surface: "#ffffff"
  surface-muted: "#f7f8fb"
  surface-raised: "#f3f4f7"
  border: "#e6e8ee"
  border-strong: "#cfd5e2"
  on-primary: "#ffffff"
typography:
  display:
    fontFamily: "Source Sans 3, Segoe UI, sans-serif"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: -0.04em
  headline:
    fontFamily: "Source Sans 3, Segoe UI, sans-serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.03em
  title:
    fontFamily: "Source Sans 3, Segoe UI, sans-serif"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.03em
  body:
    fontFamily: "Source Sans 3, Segoe UI, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Source Sans 3, Segoe UI, sans-serif"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.3
  meta:
    fontFamily: "Source Sans 3, Segoe UI, sans-serif"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.35
rounded:
  sm: 10px
  md: 12px
  lg: 16px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: 10px 16px
    height: 48px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: 10px 16px
    height: 48px
  button-primary-compact:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: 8px 14px
    height: 44px
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-strong}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: 8px 14px
    height: 44px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 10px 12px
    height: 44px
  input-border:
    backgroundColor: "{colors.border-strong}"
    textColor: "{colors.text-strong}"
    height: 1px
  section-nav-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: 6px 12px
    height: 36px
  player-hud:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-strong}"
    rounded: "{rounded.pill}"
    padding: 4px 10px 4px 12px
    height: 44px
  xp-pill:
    backgroundColor: "{colors.xp-soft}"
    textColor: "{colors.xp}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: 3px 8px
  page:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-strong}"
  meta:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
    typography: "{typography.meta}"
  badge-earned:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    rounded: "{rounded.md}"
    padding: 12px
  form-error:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    typography: "{typography.meta}"
  brand-mark:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.pill}"
    size: 28px
  badge-count:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.text-strong}"
    rounded: "{rounded.pill}"
    padding: 3px 8px
  next-step-panel:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text-strong}"
    rounded: "{rounded.lg}"
    padding: 12px
  hairline:
    backgroundColor: "{colors.border}"
    textColor: "{colors.text-strong}"
    height: 1px
  helper:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted-soft}"
    typography: "{typography.meta}"
---

# Design System: TekaTeka

## Overview

**Creative North Star: "The Local Street Map"**

TekaTeka is a practical Philippines map for someone standing in a place and checking what is nearby. The home surface is a Maps.me split: a short header, a left location panel, and a large street map. After login, the header also switches **Map**, **This week**, and **Rewards**. The side panel stays about the visitor’s current area.

The visual system is cool, quiet, and dense enough to scan. White panels sit on a pale gray page. One slate-blue action color carries primary buttons, the next confirm step, and the current section. Map green is reserved for the TekaTeka mark. Amber marks EXP. Copy stays factual and short.

**Key Characteristics:**
- Maps.me split: header, left panel, map
- One primary action color, used for the next useful step
- Chunky press buttons with a hard ledge
- Source Sans 3 throughout
- Location, pins, and changelog stay in the side panel; weekly rank and badges are separate sections

## Colors

The palette is cool paper, ink text, and one slate-blue action color, with map green, confirm green, and EXP amber used only for their jobs.

### Primary
- **Harbor Blue** (`{colors.primary}`): Primary buttons, next-step confirm row, focus rings, and the current map control.
- **Harbor Blue Deep** (`{colors.primary-hover}`): Primary button hover.
- **Harbor Ink** (`{colors.primary-ink}`): Active section label and text buttons.
- **Harbor Wash** (`{colors.primary-soft}`): Active section pill and selected-row wash.

### Secondary
- **Map Green** (`{colors.brand}`): TekaTeka pin mark only.
- **Confirm Green** (`{colors.success}`): Confirmed and success states.
- **EXP Amber** (`{colors.xp}`): EXP count in the header pill.

### Tertiary
- **Vote Rose** (`{colors.danger}`): Errors, downvote-on, and destructive notes.

### Neutral
- **Ink** (`{colors.text-strong}`): Headings and strong labels.
- **Body Slate** (`{colors.text}`): Body copy.
- **Muted Slate** (`{colors.muted}`): Meta, distance, and helper lines.
- **Cool Paper** (`{colors.bg}`): Page background.
- **White Surface** (`{colors.surface}`): Header, panel, cards, and forms.
- **Hairline** (`{colors.border}`): Panel edges, inputs, and quiet dividers.

**The One Action Rule.** Harbor Blue marks the next useful action. It does not paint the map, the panel background, or decorative chrome.

**The EXP Rule.** Amber belongs to EXP and weekly score. It is not a second primary button color.

## Typography

**Display Font:** Source Sans 3 (with Segoe UI, sans-serif)
**Body Font:** Source Sans 3 (with Segoe UI, sans-serif)

**Character:** One practical sans. Weight and size do the hierarchy. No display face, no all-caps labels.

### Hierarchy
- **Display** (700, 40px, 1, -0.04em): Landing wordmark.
- **Headline** (700, 28px, 1.15, -0.03em): Location gate, This week, Rewards.
- **Title** (700, 18px, 1.2, -0.03em): Header brand and panel city name.
- **Body** (400, 16px, 1.45): Forms, pin details, gate copy. Keep helper lines near 42ch.
- **Label** (700, 14px, 1.3): Buttons, section nav, list titles.
- **Meta** (600, 12px, 1.35): Distance, time, score, changelog lines.

**The Short Copy Rule.** Labels name the action: **Add pin**, **Find city**, **Still accurate**, **It changed**. No slogans.

## Layout

The signed-in map is a full-height column: header, then a two-pane workspace. Desktop panel stays open at about 400px or 44vw. The map fills the rest. Phone breakpoint is 860px: the panel starts as a 52px rail and expands over the map.

Header has two rows after login and location: brand plus EXP on the first row, then **Map**, **This week**, **Rewards**. This week and Rewards replace the workspace with a single centered page, about 560–640px wide.

The side panel order is current city, **Add pin** and **Find city**, **Pins to confirm**, city pins, changelog. Spacing rhythm is 8 / 12 / 16px. Touch targets stay at least 44px.

**The Location First Rule.** The map stays closed until the current area is known. Pins, confirm, and detail updates stay inside 20 km.

**The Split Sections Rule.** The side panel does not hold the weekly EXP board. Rank lives on **This week**. Badges live on **Rewards**.

## Elevation & Depth

Surfaces are mostly flat, separated by hairline borders and tonal paper. Soft shadows appear on dialogs, the expanded phone panel, and the pin card. Primary and secondary buttons use a hard 3–4px ledge instead of a blur.

### Shadow Vocabulary
- **Panel lift** (`box-shadow: 0 8px 24px rgba(23, 27, 34, 0.1)`): Dialogs and the pin card.
- **Soft edge** (`box-shadow: 0 1px 4px rgba(23, 27, 34, 0.12)`): Quiet raised chips.
- **Primary ledge** (`box-shadow: 0 4px 0 #314f6e`): Primary button rest state. Pressed state drops the ledge and moves down 4px.
- **Secondary ledge** (`box-shadow: 0 3px 0 #e6e8ee`): Secondary button rest state.

**The Press Rule.** Buttons feel physical. Hover darkens or raises the fill. Active press collapses the ledge.

## Shapes

Corners are gently rounded. Buttons use 16px. Inputs use 10px. Cards and the map use 16–18px. Pills are fully rounded: section nav, EXP, badge count, earn chips.

Borders are 1px hairlines, or 2px on secondary buttons and the EXP HUD. Icons are simple filled or stroked SVGs in the same weight as the UI.

## Components

### Buttons
- **Shape:** Soft rectangle, 16px corners, 800 weight.
- **Primary:** Harbor Blue fill, white label, 48px height, 4px Harbor Ink ledge. Compact primary is 44px and 14px type.
- **Hover / Focus:** Hover uses Harbor Blue Deep. Focus is a 2px Harbor Ink outline, 3px offset. Active translates down and drops the ledge.
- **Secondary:** White fill, 2px hairline, 3px hairline ledge. Used for **Find city**, **Log out**, **Cancel add pin**.
- **Text:** Harbor Ink, no fill. Quiet text uses muted slate.

### Chips
- **EXP pill:** Amber wash, amber type, tabular numbers.
- **Badge count:** Muted surface, hairline, 12px type.
- **Earn chips:** **+10 EXP pin**, **+5 EXP photo**, **+2 EXP confirm**.
- **Category:** Small badge on the pin card: Market, Food, Parking, Repair, Other.

### Cards / Containers
- **Pin card:** White, 16–18px corners, panel-lift shadow, sits on the map. Phone card is a bottom sheet with a grab handle.
- **Next step:** Pale raised block. The first nearby pin is a full-width Harbor Blue row: title, distance, **Still accurate · +2 EXP**.
- **Rewards tiles:** Two-column badge grid. Locked tiles stay muted; earned tiles use confirm-green wash.

### Inputs / Fields
- **Style:** White, 1px strong hairline, 10px corners, 44px height.
- **Focus:** Harbor Blue border and 3px Harbor Wash ring.
- **Error:** Vote Rose text under the field.

### Navigation
- **Header:** White bar, hairline bottom. Brand left, EXP HUD and **Log out** right.
- **Section nav:** Pill buttons. Current section uses Harbor Wash and Harbor Ink. Inactive is plain text.
- **Phone rail:** Vertical city name and pin count. No weekly rank on the rail.

### Player HUD
Pill control with username, EXP, badge count, next badge, and a thin progress meter. Tap opens **Rewards**. Phone keeps the EXP pill and hides the name and next-badge copy.

### Pin votes
One row: upvote, score, downvote. Selected upvote uses Harbor Blue. Selected downvote uses Vote Rose.

## Do's and Don'ts

### Do:
- **Do** keep the Maps.me split on Map: header, left panel, map.
- **Do** keep **Add pin** and **Find city** together as compact primary and secondary buttons.
- **Do** show loading, empty, error, and phone states in the same type and spacing.
- **Do** keep EXP in the header on every signed-in section.
- **Do** use real place names and short distances, such as Dagupan City and 1.2 km away.

### Don't:
- **Don't** open a country-wide map before location is known.
- **Don't** put **This week** or the EXP board in the side panel or phone rail.
- **Don't** open Rewards as a dialog over the map. Rewards is its own section.
- **Don't** use marketing slogans, streaks, mascots, or a lesson path.
- **Don't** invent a second primary color for ordinary buttons.
