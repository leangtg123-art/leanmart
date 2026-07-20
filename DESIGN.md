---
name: Leanmart
description: High-tech cybernetic inventory manager with neon accents and tactile feedbacks
colors:
  primary: "#FA5D19"
  neutral-bg: "#0A0A0B"
  neutral-surface: "#121214"
  neutral-card: "#18181C"
  border: "#24242A"
typography:
  display:
    fontFamily: "Outfit, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "0.05em"
  body:
    fontFamily: "Plus Jakarta Sans, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
rounded:
  sm: "6px"
  md: "12px"
spacing:
  sm: "8px"
  md: "16px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "10px 20px"
  card:
    backgroundColor: "{colors.neutral-card}"
    rounded: "{rounded.md}"
    padding: "14px 16px"
---

# Design System: Leanmart

## 1. Overview

**Creative North Star: "The Neon Command Center"**

Leanmart is designed as a high-density, precise inventory tool with a dark cybernetic backdrop and glowing interactive accents. The interface mirrors a control dashboard, built specifically for convenience store operators who require split-second scanning feedback and clear shelf-life status visibility. 

This system rejects boring, flat-white ERP layouts and standard corporate SaaS templates in favor of a commanding, low-light workspace where colors carry strict utility.

**Key Characteristics:**
- Dark cybernetic backdrop with high contrast typography.
- Utility-first status coloring (red for expiration, orange for warnings, green for safety).
- Smooth momentum scrolling and tactile haptic/audio responses.

## 2. Colors

The color palette is built on deep dark neutral bases with neon accent colors serving as functional signals.

### Primary
- **Lean Orange** (#FA5D19): Used for active branding highlights, primary buttons, and target scanning laser.

### Neutral
- **Deep Space Background** (#0A0A0B): The primary dark screen background.
- **Surface Dark** (#121214): Used for container surfaces and app wrapper shells.
- **Card Dark** (#18181C): The background color for dashboard stats cards and list items.
- **Cyber Border** (#24242A): Used for structural boundaries and element dividers.

**The Accent Rarity Rule.** The primary Lean Orange accent is used on ≤10% of any given screen area. Its scarcity ensures that interactive focal points stand out immediately.

## 3. Typography

**Display Font:** Outfit (with geometric sans-serif fallbacks)
**Body Font:** Plus Jakarta Sans (with system sans-serif fallbacks)

**Character:** Outfit provides sharp, high-tech geometric headers, while Plus Jakarta Sans offers highly legible, slightly wider body copy optimized for small screens.

### Hierarchy
- **Display** (Bold 900, 18px, 1.2): Used for the app header branding and slide headings.
- **Headline** (Bold 700, 14px, 1.3): Used for page/form titles and section headers.
- **Title** (Bold 700, 13px, 1.4): Used for product titles on list cards.
- **Body** (Regular 400, 11px, 1.5): Used for product details (price, stock, descriptions) and input labels. Max line length is 65ch.
- **Label** (Semi-bold 600, 10px, uppercase): Used for filter tags and metadata labels.

## 4. Elevation

The system is flat by default with subtle glows as state responses (structural and precise). Depth is conveyed through subtle color layering rather than heavy ambient shadows.

**The Flat-By-Default Rule.** Surfaces are flat at rest with thin border dividers. Glowing shadows appear only as a response to state shifts (e.g. hover, focused inputs, or active alerts).

## 5. Components

Components are styled to feel tactile and confident, utilizing definite borders and audio-haptic feedback.

### Buttons
- **Shape:** Rounded-sm (6px radius)
- **Primary:** Background Lean Orange (#FA5D19), color White (#FFFFFF), with internal padding (10px 20px).
- **Secondary:** Background Card Dark (#18181C), border Cyber Border (#24242A), color White.

### Cards / Containers
- **Corner Style:** Rounded-md (12px radius)
- **Background:** Card Dark (#18181C)
- **Border:** Thin solid stroke (1px) of Cyber Border (#24242A).
- **Internal Padding:** Spacing-md (16px padding).

### Inputs / Fields
- **Style:** Background Card Dark (#18181C), border Cyber Border (#24242A), 8px radius.
- **Focus:** Border changes to Lean Orange (#FA5D19) with a 2px glow.

### Navigation
- **Style:** Bottom bar navigation aligned at the base (72px height), utilizing solid borders and icons that shift active colors to Lean Orange (#FA5D19) with a slight upward translation.

## 6. Do's and Don'ts

### Do:
- **Do** use OKLCH color scaling for status indicators to maintain consistent perceptual lightness.
- **Do** limit the corner radius of cards and fields to a maximum of 12px.
- **Do** ensure all main scrolling viewports utilize inertial momentum scrolling (`-webkit-overflow-scrolling: touch`).

### Don't:
- **Don't** use border-left or border-right greater than 1px as a colored stripe on cards.
- **Don't** use gradient text or glassmorphism as a default background decoration.
- **Don't** use soft wide drop shadows (blur >= 16px) combined with borders on the same element.
