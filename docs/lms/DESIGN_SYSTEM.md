# Bhuvan Maps Wellness — LMS Design System Specification

**Reference Benchmarks:**  
- **FLODE:** Primary layout, bento spacing, card elevations, quiet luxury aesthetic, typography hierarchy, radial progress indicators.  
- **FitneSS:** Category tagging, discipline badges, pill filters, syllabus module drawers.  
- **Bhuvan Brand Identity:** Sacred Indian heritage, deep forest greens, warm stone creams, gold mineral accents.

---

## 1. Color Palette & Tokens

```css
:root {
  /* Brand Primary */
  --color-brand-forest: #162E21; /* Deep sacred forest green */
  --color-brand-green:  #2C4E3A; /* Herbal foliage accent */
  --color-brand-sage:   #C2DDD0; /* Soft calming sage */
  --color-brand-mint:   #E8F3ED; /* Background highlight */
  --color-brand-cream:  #FAFAF7; /* Warm natural paper background */

  /* Neutral Surfaces */
  --surface-card:       #FFFFFF;
  --surface-border:     #E5E7EB;
  --surface-muted:      #F3F4F6;
  --text-primary:       #162E21;
  --text-secondary:     #4B5563;
  --text-muted:         #9CA3AF;

  /* Status Accents */
  --status-live:        #059669; /* Emerald 600 */
  --status-preview:     #0D9488; /* Teal 600 */
  --status-locked:      #6B7280; /* Gray 500 */
  --status-pending:     #D97706; /* Amber 600 */
}
```

---

## 2. Typography

| Role | Font Family | Weight | Fallback |
|---|---|---|---|
| **Display & Headings** | `"Cormorant Garamond"` | 500, 600, 700 | Georgia, Garamond, serif |
| **Body & UI Elements**| `"Plus Jakarta Sans"` | 400, 500, 600 | Inter, system-ui, sans-serif |
| **Metadata & Badges** | `"Plus Jakarta Sans"` / Mono | 600 | monospace |

---

## 3. Component Hierarchy

### 3.1 Header Brand Emblem
The header emblem (`images/logo_badge.png?v=3`) with wordmark `BHUVAN MAPS WELLNESS` is rendered on all portal pages and admin dashboards. It must never be altered or omitted.

### 3.2 Bento Dashboard Grid
- **Hero Card**: Spans full width on mobile, 2 columns on desktop. Deep forest gradient with gold highlights.
- **Radial Progress**: SVG stroke-dasharray indicator displaying completion percentage.
- **Card Radius**: `rounded-2xl` (16px) with subtle border `border border-gray-100` and soft shadow `shadow-sm`.

### 3.3 Syllabus Module Accordion
- Clean collapse/expand headers with lesson count and duration chips.
- Lesson rows with hover transitions, clear play buttons, and completion checkmarks (`✓`).
