# DESIGN SYSTEM & UI STYLE GUIDE — Bhuvan Maps Wellness

**Brand Identity:** Bhuvan Maps Wellness  
**Design Philosophy:** Sacred Organic Minimalism, Traditional Heritage & Calm Breath  
**Location Influence:** Mysuru, Karnataka, India  
**Date:** November 2026  

---

## 1. Color Palette & Tokens

The color palette draws directly from sacred Indian flora, temple stone, polished teak, and Himalayan mineral tones:

### 1.1 Primary & Brand Colors
| Token Name | Hex Code | Tailwind Utility | Visual Role / Usage |
|---|---|---|---|
| **Deep Forest Green** | `#162E21` | `text-forest-900` / `bg-forest-900` | Primary brand headline color, dark surface backdrops, footer |
| **Sacred Pine** | `#2C4E3A` | `text-forest-800` / `bg-forest-800` | High-contrast subheadings, button hovers, icons |
| **Deep Mineral Forest** | `#284936` | `text-[#284936]` | Pure SVG vector badge icons, detailed brand line work |
| **Sage Green** | `#6CA382` | `text-sage-600` / `bg-sage-600` | Primary accent color, active borders, status indicators |
| **Soft Sage Wash** | `#C2DDD0` | `bg-[#C2DDD0]` | Circular badge background, subtle pill tag backgrounds |
| **Cathedral Arch Mint** | `#EEF4F0` | `bg-[#EEF4F0]` | Arch background containers behind badges, soft card fills |
| **Pale Sage Tint** | `#EAF1E9` | `bg-[#EAF1E9]` | Section alternation background, weather widget backdrop |

### 1.2 Neutral & Surface Colors
| Token Name | Hex Code | Tailwind Utility | Visual Role / Usage |
|---|---|---|---|
| **Warm Canvas Pearl** | `#FAFAF7` | `bg-[#FAFAF7]` / `bg-sand-50` | Default body canvas background; soothing non-glare off-white |
| **Pure White** | `#FFFFFF` | `bg-white` | Elevated card surfaces, modal sheets, contrast rings |
| **Border Sage** | `#E5EFE8` | `border-[#E5EFE8]` | Elegant subtle card borders, dividers, table row lines |
| **Muted Slate Green** | `#506658` | `text-[#506658]` | Secondary body copy, subtitle descriptions, badge text |
| **Subtle Stone** | `#8A9E92` | `text-[#8A9E92]` | Meta tags, timestamps, breadcrumbs, placeholder copy |

### 1.3 Accent Colors
| Token Name | Hex Code | Tailwind Utility | Visual Role / Usage |
|---|---|---|---|
| **Sadhana Gold** | `#D4AF37` | `text-[#D4AF37]` | Star ratings, premium VIP membership badges, sacred accents |
| **Terracotta Accent** | `#C86446` | `text-[#C86446]` | Alert badges, cancellation notices, urgent studio updates |

---

## 2. Typography Hierarchy

### 2.1 Font Families
- **Headlines & Small-Caps Display**: `font-serif` -> **Cormorant Garamond** (Google Fonts: Catharsis Fonts).
- **Body & Technical Text**: `font-sans` -> **Plus Jakarta Sans** (Google Fonts: Tokotype).
- **Secondary Editorial Accents**: *Playfair Display* (Used sparingly for select editorial emphasis).

### 2.2 Typographic Hierarchy & Specifications
```css
/* Cormorant Garamond Headlines */
.font-serif {
  font-family: 'Cormorant Garamond', Georgia, serif;
}

/* Small-Caps Feature Variant */
.small-caps {
  font-variant: small-caps;
  text-transform: lowercase; /* Renders true aesthetic small-caps */
}

/* Plus Jakarta Sans Body */
.font-sans {
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
}
```

| Element | Font Family | Weight | Size (Mobile -> Desktop) | Tracking | Line Height |
|---|---|---|---|---|---|
| **H1 Hero Headline** | Cormorant Garamond | 400 (Normal) | `text-4xl` -> `text-6xl` | `tracking-tight` (-0.02em) | `leading-[1.12]` |
| **H2 Section Title** | Cormorant Garamond | 400 (Normal) | `text-3xl` -> `text-5xl` | `tracking-tight` (-0.015em) | `leading-[1.18]` |
| **Section Eyebrow** | Plus Jakarta Sans | 600 (Semibold) | `text-xs` -> `text-sm` | `tracking-[0.25em]` | `leading-none` |
| **Badge Headings** | Cormorant Garamond | 400 (Normal, Small-Caps) | `text-xs` -> `text-[17px]` | `tracking-[0.14em]` | `leading-[1.14]` |
| **Body Large** | Plus Jakarta Sans | 300 (Light) | `text-base` -> `text-lg` | `tracking-normal` | `leading-[1.65]` |
| **Body Regular** | Plus Jakarta Sans | 300 (Light) | `text-sm` -> `text-base` | `tracking-normal` | `leading-[1.6]` |
| **Button Text** | Plus Jakarta Sans | 500 (Medium) | `text-xs` -> `text-sm` | `tracking-[0.12em]` | `leading-none` |

---

## 3. Core UI Components & Patterns

### 3.1 Pure Vector Feature Badges
Recreated from user graphic reference `media_1794031175366_87c672d3.jpg`:
- **Card Wrapper**: `bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 border border-[#E5EFE8] shadow-xs relative overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-md`
- **Arch Backdrop**: `bg-[#EEF4F0] rounded-t-[55px] sm:rounded-t-[80px] md:rounded-t-[100px] rounded-b-xl sm:rounded-b-2xl absolute inset-x-2.5 bottom-2.5 top-7 z-0`
- **Circular Icon Badge**: `w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#C2DDD0] ring-4 sm:ring-6 ring-white shadow-2xs flex items-center justify-center relative z-10`
- **Vector Icons**: Scaled `#284936` SVGs with geometric precision.
- **Title Block**: `font-serif small-caps text-[#506658] tracking-[0.14em] text-center relative z-10`

### 3.2 Pill Buttons & Action Links
- **Primary CTA Button**: `bg-forest-900 text-[#FAFAF7] font-medium px-6 sm:px-8 py-3 sm:py-3.5 rounded-full hover:bg-forest-800 transition duration-300 shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0`
- **Secondary Outline Button**: `border border-forest-900/40 text-forest-900 font-medium px-6 sm:px-8 py-3 sm:py-3.5 rounded-full hover:bg-forest-900 hover:text-white transition duration-300`
- **Subtle Pill Badge**: `px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#EAF1E9] text-[#2C4E3A]`

### 3.3 Live Weather & Time Footer Widget
- **Container**: `bg-[#EAF1E9]/90 border border-[#D5E5DA] rounded-2xl p-3 sm:p-4 mt-4 backdrop-blur-xs`
- **Status Indicator**: Pulsing emerald green dot (`animate-pulse w-2 h-2 rounded-full bg-emerald-500`)
- **Atmospheric Data**: Temperature in Celsius, condition description (Sunny, Clear, Rain), and Mysore IST running clock.

---

## 4. Responsive Breakpoints

| Breakpoint | Minimum Width | Target Devices | Grid Columns (Catalog / Gallery) |
|---|---|---|---|
| **`xs` (Default)** | `0px` | Small Smartphones (iPhone SE, Galaxy S21) | 1 column / 3 columns (Badges) |
| **`sm`** | `640px` | Large Smartphones, Phablets | 1–2 columns |
| **`md`** | `768px` | Tablets (iPad Mini, iPad Air) | 2 columns |
| **`lg`** | `1024px` | Small Laptops, Desktop Monitors | 3 columns |
| **`xl`** | `1280px` | Standard Desktop Workstations | 3–4 columns |
| **`2xl`** | `1536px` | Large High-DPI Displays (Retina, 4K) | Max-width clamped to `max-w-7xl` |

---

## 5. Animation & Interactive Physics

- **Card Elevation Physics**: `transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-md`
- **Badge Scale**: `group-hover:scale-105 transition-transform duration-300 ease-out`
- **Modal Backdrops**: `bg-black/40 backdrop-blur-xs transition-opacity duration-300`
- **Drawer Slide-Overs**: `translate-x-0 transition-transform duration-300 ease-in-out`

