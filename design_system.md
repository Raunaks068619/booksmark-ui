# Booksmark Design System

This document outlines the core design specifications for Booksmark. Use these tokens and styles to maintain consistency across the application.

## 1. Brand Identity
**Philosophy:** Calm, minimal, focusing on content with muted indigo accents to signify intelligence and clarity.

## 2. Color Palette

### Brand Colors
| Token | Value | usage |
|-------|-------|-------|
| `primary` | `#7C3AED` | Primary actions, key accents (Violet 600) |
| `secondary` | `#818CF8` | Secondary elements, gradients (Indigo 400) |
| `brand-gradient` | `linear-gradient(135deg, #7C3AED 0%, #818CF8 100%)` | Buttons, Hero text accents |

### Neutral Colors
| Token | Value | Usage |
|-------|-------|-------|
| `background` | `#FAFAFA` | Main app background (Off-white) |
| `surface` | `#FFFFFF` | Cards, Modals, Inputs |
| `border` | `#E5E7EB` | Standard borders (Gray 200) |
| `border-light` | `#F3F4F6` | Subtle dividers (Gray 100) |

### Text Colors
| Token | Value | Usage |
|-------|-------|-------|
| `text-primary` | `#111827` | Headings, body text (Gray 900) |
| `text-secondary` | `#6B7280` | Subtitles, metadata (Gray 500) |
| `text-tertiary` | `#9CA3AF` | Placeholders, disabled text (Gray 400) |
| `text-inverse` | `#FFFFFF` | Text on brand buttons |

### Semantic Colors
| Token | Value | Usage |
|-------|-------|-------|
| `success` | `#10B981` | Success states, completion |
| `warning` | `#F59E0B` | Warnings, attention needed |
| `error` | `#EF4444` | Errors, destructive actions |
| `info` | `#3B82F6` | Information alerts |

## 3. Typography

**Font Family:** `Geist Sans`, `system-ui`, `sans-serif`
**Mono Family:** `Geist Mono`

### Scale
| Name | Size (rem) | Size (px) | Usage |
|------|------------|-----------|-------|
| `text-xs` | 0.75 | 12px | Labels, tiny metadata |
| `text-sm` | 0.875 | 14px | Secondary text, chips |
| `text-base` | 1.0 | 16px | Body text, inputs, buttons |
| `text-lg` | 1.125 | 18px | Section headers |
| `text-xl` | 1.25 | 20px | Card titles |
| `text-2xl` | 1.5 | 24px | Page titles |
| `text-4xl` | 2.25 | 36px | Hero headlines |

### Weights
*   **Normal (400):** Body text
*   **Medium (500):** Buttons, Chips, Sub-headers
*   **Semibold (600):** Important headlines

## 4. Spacing & Layout

### Spacing Scale
Based on a 4px grid.
*   `space-1`: 4px
*   `space-2`: 8px
*   `space-3`: 12px
*   `space-4`: 16px (Base Interface Unit)
*   `space-6`: 24px
*   `space-8`: 32px

### Standard Layouts
*   **Page Container:** Max-width `1200px` (or `640px` for focused content), Centered.
*   **Padding:** `16px` (Mobile), `24px` (Tablet), `32px` (Desktop).

## 5. UI Elements

### Border Radius
*   `radius-sm`: 4px (Checkboxes, small tags)
*   `radius-md`: 8px (Inputs, Standard buttons)
*   `radius-lg`: 12px (Large buttons, Feature blocks)
*   `radius-xl`: 16px (Cards, Modals)
*   `radius-full`: 9999px (Avatars, Chips, Pills)

### Shadows
*   `shadow-sm`: Subtle separation
*   `shadow-md`: Cards, Dropdowns (Main elevation)
*   `shadow-lg`: Hover states, Modals

### Component Specimens

#### Buttons
*   **Primary:** Brand Gradient background, White text, Medium weight, Radius LG.
*   **Secondary:** White background, Border Gray 200, Text Gray 900.
*   **Ghost:** Transparent background, Text Gray 500 (Gray 900 on hover).

#### Cards
*   White background
*   Border `border-light` (Solid 1px)
*   Radius `xl` (16px)
*   Padding `space-4` (16px)
*   Hover: `shadow-md` transition

#### Avatars
*   Circle (`radius-full`)
*   Sizes: 32px (sm), 40px (md), 48px (lg)

## 6. Animation
*   **Fade In:** 250ms ease-out
*   **Slide Up:** 250ms ease-out (translateY 10px -> 0)
*   **Pulse:** 2s infinite ease-in-out (Loading states)
