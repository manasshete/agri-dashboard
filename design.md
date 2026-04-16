# AgriSense Precision Spray Dashboard
## Complete Design Brief for UI Design Agent

---

## 0. PROJECT STORY

> *"A farmer in Maharashtra wakes at 5 AM. Before stepping into his field, he opens AgriSense. In 10 seconds he knows: which zones are infected, exactly how much spray is needed, what the weather allows, and how much money he'll save today compared to the old way. He doesn't need training. He doesn't need to read a manual. The dashboard tells him the story of his field."*

This is not a data dashboard. This is a **decision-support system** for a farmer — built with the empathy of someone who has walked those rows and the precision of an engineer who has trained a model on thousands of real crop images. The design must serve both a 22-year-old farm manager and a 55-year-old farmer who is not tech-savvy. Every screen must be self-explanatory. Every number must be contextualized. Every action must feel safe and reversible.

---

## 1. DESIGN SYSTEM

### 1.1 Color Palette

| Token | Hex | Usage |
|---|---|---|
| `--primary-blue` | `#1A73E8` | CTAs, links, active states, satellite overlay |
| `--deep-navy` | `#0D2B55` | Header background, sidebar, strong text |
| `--surface-white` | `#F8FAFC` | Page background |
| `--card-white` | `#FFFFFF` | Card surfaces |
| `--agri-green` | `#2E7D32` | Healthy zone indicators, safe status |
| `--threat-amber` | `#F59E0B` | Medium threat level, caution alerts |
| `--threat-red` | `#DC2626` | High pest/disease threat, critical alerts |
| `--spray-cyan` | `#06B6D4` | Sprayed zone overlay on map |
| `--text-primary` | `#1C1C1E` | Primary body text |
| `--text-secondary` | `#6B7280` | Labels, secondary info |
| `--border` | `#E5E7EB` | Card borders, dividers |

### 1.2 Typography

- **Primary Font**: `Inter` — clean, highly legible, tech-forward
- **Display / Hero Numbers**: `Inter` Bold 48–64px (stat cards, key figures)
- **Section Headers**: `Inter` SemiBold 20–24px
- **Body / Labels**: `Inter` Regular 14–16px
- **Minimum font size**: 14px (farming audience, outdoor readability)
- **All currency / numbers**: Tabular numeral variant for alignment

### 1.3 Component Language

- **Card radius**: `12px` — rounded but structured
- **Button radius**: `8px`
- **Shadow style**: Soft layered shadow `0 2px 8px rgba(0,0,0,0.08)` — never harsh
- **Iconography**: Outlined style icons (Lucide or Phosphor set) — universally readable
- **Spacing grid**: 8px base unit — all spacing in multiples of 8
- **Density**: LOW — large tap targets, generous padding, breathable layout

### 1.4 Multilingual Design Rules

- All text containers must accommodate **40% overflow** (Hindi/Marathi strings are longer)
- Language selector always visible in top-right header — flag icon + language name
- RTL-ready layout: no hardcoded `left/right`, use `start/end`
- Numbers always in **international numerals** (not Devanagari) for speed reading
- Icons carry meaning independently — not dependent on text labels

---

## 2. LAYOUT SHELL (All Pages)

### Sidebar Navigation (Left, 72px collapsed / 240px expanded)
- Logo: AgriSense wordmark + leaf icon (top)
- Nav items with icons + labels:
  - 🗺️ Field Map
  - 💬 Ask AgriSense (Chatbot)
  - 📊 Spray Reports
  - ⚙️ Settings
- Farm name + avatar (bottom of sidebar)
- Collapse/expand toggle

### Top Header Bar (All Pages)
- Page title (left)
- Language selector: `🌐 English ▾` → Hindi / Marathi / Punjabi (right)
- Weather widget: `☁️ 28°C · Wind: 12 km/h · Good spray window` (center)
- Notification bell with badge (right)
- Profile avatar (right)

---

## 3. PAGE 1 — FIELD MAP & SPRAY PLANNING

### 3.1 Purpose
This is the **operational heart** of the product. A farmer sees their entire field, what the AI has detected, and can launch a spray mission — all from one screen.

### 3.2 Layout (3-column, full-height)

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER BAR (weather + language + notifications)                │
├────────────────────┬───────────────────────────┬────────────────┤
│  LEFT PANEL        │  SATELLITE MAP (CENTER)    │  RIGHT PANEL  │
│  (320px)           │  (flex, fills viewport)    │  (300px)      │
│                    │                            │               │
│  Field Selector    │  Satellite aerial view     │  AI Detection │
│  ─────────────     │  of actual field           │  Summary      │
│  Phase Switcher    │                            │               │
│  (Pre/Live/Post)   │  Zone overlays:            │  Zone Legend  │
│                    │  🔴 High threat            │               │
│  Stat Cards:       │  🟡 Medium threat          │  Spray Plan   │
│  Coverage %        │  🟢 Healthy                │  Details      │
│  Chemicals Saved   │  💧 Already sprayed        │               │
│  Threat Level      │                            │  Action       │
│  Weather Window    │  Drone path line           │  Buttons      │
│  Cost Savings ₹    │  (animated dashed line)    │               │
│                    │                            │               │
└────────────────────┴───────────────────────────┴────────────────┘
```

### 3.3 Left Panel — Detailed Specs

**Field Selector Dropdown**
- Shows farm name, total area in acres
- If farm manager: multi-field selector with field thumbnails
- Selected field highlighted with checkmark

**Phase Switcher (Segmented Control)**
```
[ Pre-Spray Planning | Live Spraying | Post-Spray Report ]
```
- Active phase highlighted in `--primary-blue`
- Phase-specific content loads below based on selection

**Stat Cards (5 cards, stacked vertically)**

Each card:
- Icon (large, 32px) + Label + Value + Trend arrow
- Card: white, 12px radius, 16px padding, subtle shadow

| Card | Icon | Value Example | Color Accent |
|---|---|---|---|
| Spray Coverage Today | 💧 | `74%` | Blue progress bar |
| Chemicals Saved | 🧪 | `38% less` vs traditional | Green |
| Pest/Weed Threat | 🐛 | `HIGH — Zone 3` | Red badge |
| Next Spray Window | 🌤️ | `Today 6–9 AM` | Amber |
| Cost Savings | ₹ | `₹2,340 saved today` | Green |

### 3.4 Center Panel — Satellite Map

**Map Style**: Google Maps Satellite view embedded, full panel height
- Custom zoom controls (large +/– buttons, farmer-friendly)
- Field boundary drawn as white outline polygon
- Zone overlays as semi-transparent color fills (30% opacity):
  - 🔴 Red zones: AI-detected high pest/disease/weed threat
  - 🟡 Yellow zones: Medium risk, monitor
  - 🟢 Green zones: Healthy, no spray needed
  - 💧 Cyan zones: Already sprayed today (with timestamp tooltip)

**Map Toolbar (floating, top of map)**
```
[ Zones ▾ ] [ Drone Path ] [ Heatmap ] [ Fullscreen ↗ ]
```

**Drone Path Animation** (Live Spraying phase only)
- Animated dashed line showing planned drone route
- Small drone icon 🚁 moving along path
- Progress percentage shown on path

**Zone Click Interaction**
- Click any zone → side popup appears ON the map:
  - Zone ID + area (acres)
  - AI detected: `Aphid infestation — 73% confidence`
  - Recommended spray: `Imidacloprid 0.5ml/L — 12L total`
  - Status badge: Pending / Scheduled / Completed

**Map Legend (bottom-left corner of map, compact)**
```
🔴 High Risk  🟡 Medium  🟢 Healthy  💧 Sprayed
```

### 3.5 Right Panel — AI Detection & Actions

**AI Detection Summary Header**
- "AgriSense AI Analysis" + last updated timestamp
- Confidence badge: `87% model confidence`

**Detected Threats List**
Each threat item:
```
┌──────────────────────────────┐
│ 🐛 Aphid Infestation          │
│ Zone 3 · 2.4 acres           │
│ Severity: ████░ HIGH         │
│ Recommended: Imidacloprid    │
│ [ View on Map ]              │
└──────────────────────────────┘
```

**Spray Plan Summary**
- Total zones to spray: `4 of 9`
- Total chemical needed: `48L`
- Estimated time: `2.5 hours`
- Drone battery cycles: `3`

**Action Buttons (full-width)**
```
[ 🚁 Launch Spray Mission ]  ← Primary CTA, blue, large
[ 📋 Export Spray Plan ]     ← Secondary
[ 💬 Ask AgriSense ]         ← Ghost button
```

**Launch Mission Confirmation Modal:**
- Summary of zones + quantities
- ⚠️ Warning: "Ensure drone is charged and field is clear"
- `[ Confirm & Launch ]` `[ Cancel ]`

---

## 4. PAGE 2 — AGRISENSE CHATBOT

### 4.1 Purpose
A trusted agricultural advisor available 24/7. Farmers type in their language, upload photos of crops, and receive instant, contextual guidance. The bot knows their field data and spray history.

### 4.2 Layout (2-column)

```
┌────────────────────────────────────────────────────────┐
│  HEADER BAR                                            │
├──────────────┬─────────────────────────────────────────┤
│  LEFT PANEL  │  CHAT PANEL (main)                      │
│  (280px)     │                                         │
│              │  Welcome message                        │
│  Suggested   │                                         │
│  Questions   │  Conversation thread                    │
│              │  (scrollable)                           │
│  Field       │                                         │
│  Context     │  Input bar (bottom)                     │
│  Summary     │                                         │
└──────────────┴─────────────────────────────────────────┘
```

### 4.3 Left Panel

**"Ask About" Suggested Prompts (chips/tags)**

Grouped by category — clicking auto-fills input:

🐛 **Pest & Disease**
- "Yellow spots on my wheat leaves"
- "Caterpillars in Zone 4"
- "Which pesticide is safe near water?"

💧 **Spray & Dosage**
- "How much spray for 3 acres?"
- "Can I spray tomorrow given the rain?"
- "My drone sprayed wrong zone — what to do?"

📊 **Reports & Savings**
- "Show my savings this month"
- "Compare this week vs last week"

🌱 **Crop Advice**
- "Best time to spray for aphids"
- "Is Chlorpyrifos banned?"

**Field Context Card (bottom of left panel)**
```
┌─────────────────────────┐
│ 📍 Your Active Field     │
│ Ravi's Farm — 12 acres  │
│ Last spray: 2 days ago  │
│ Current threat: HIGH    │
│ Weather: Spray-safe ✅  │
└─────────────────────────┘
```

### 4.4 Chat Panel — Detailed Specs

**Welcome State (empty chat)**
```
        🌾 AgriSense Assistant

    Namaste, Ravi! I know your field.
   Ask me anything about your crops,
   spraying, or pests — in any language.

   [ 🐛 Pest detected? ]  [ 💧 Dosage help ]
   [ 🌤️ Is it safe to spray? ]  [ 📊 My savings ]
```

**Message Bubbles**

*Farmer message (right-aligned)*
- White bubble, blue outline, `--text-primary`
- Timestamp below

*AgriSense response (left-aligned)*
- Light blue-gray bubble `#EFF6FF`
- AgriSense leaf avatar (small, 28px)
- Supports: plain text, **bold** for key terms, structured lists, inline metric cards

**Structured Response Example:**
```
AgriSense 🌿

Based on your field data, I recommend:

┌────────────────────────────┐
│ Chemical: Imidacloprid     │
│ Dose: 0.5 ml per litre    │
│ Total for Zone 3: 12 L    │
│ Best time: 6–8 AM         │
└────────────────────────────┘

⚠️ Avoid spraying if wind > 15 km/h.
Would you like me to schedule this? [ Yes, Schedule ] [ No ]
```

**Quick Action Buttons in Bot Response**
- Inline CTA buttons inside bot messages: `[ View on Map ]`, `[ Schedule Spray ]`, `[ Call Expert ]`

**Input Bar (fixed bottom)**
```
┌──────────────────────────────────────────────────┐
│ 🌐 Hindi ▾ │ Type your question...        [ → ]  │
└──────────────────────────────────────────────────┘
```
- Language picker (left of input) — quick switch
- Input field (large, 18px text)
- Send button (blue, arrow icon)
- Character counter (subtle, appears at 200+ chars)

**Typing Indicator**: "AgriSense is thinking... 🌿" with animated dots

---

## 5. PAGE 3 — SPRAY REPORTS (Bonus Page)

### 5.1 Purpose
Post-spray analysis. Proves to the farmer that precision spraying saved money and reduced chemical use. This page is the **ROI story** — it builds trust in the system.

### 5.2 Layout

**Top: Period Selector**
```
[ Today ] [ This Week ] [ This Month ] [ Custom Range ]
```

**Hero Summary Bar (4 large stat cards)**
```
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐
│ Coverage │  │ Chemical │  │ Savings  │  │ Zones    │
│   91%    │  │  -42%    │  │ ₹18,400  │  │ 8/9      │
│ of field │  │ vs trad. │  │ this wk  │  │ completed│
└──────────┘  └──────────┘  └──────────┘  └──────────┘
```

**Center: Zone-wise Report Table**

| Zone | Area | Detected | Chemical Used | Sprayed At | Status |
|------|------|----------|--------------|-----------|--------|
| Zone 1 | 1.2 ac | Aphids | 6L | 06:20 AM | ✅ Done |
| Zone 3 | 2.4 ac | Whitefly | 12L | 07:45 AM | ✅ Done |
| Zone 7 | 0.8 ac | Healthy | — | — | ⏭️ Skipped |

**Bottom: Comparison Chart**
- Bar chart: Traditional spray cost vs AgriSense precision spray cost (per week)
- Line chart: Pest threat level trend over 30 days (shows reduction)

**Export Options**
```
[ 📄 Export PDF Report ]  [ 📤 Share via WhatsApp ]  [ 📧 Email to Expert ]
```

---

## 6. UX & ACCESSIBILITY PRINCIPLES

### For Farmer Audiences:
1. **No jargon** — "Pest threat level: HIGH" not "Infestation probability: 0.87"
2. **Color + icon + text** — never rely on color alone for meaning
3. **Large touch targets** — minimum 44px height for all interactive elements
4. **Confirmation dialogs** before any irreversible action (launching spray, deleting)
5. **Error messages in plain language** — "Weather not safe for spraying today. Wind is too strong." not "API timeout"
6. **Loading states** — skeleton screens with "AgriSense is analyzing your field..." copy

### Multilingual UX:
- Default language auto-detected from browser
- Language change applies instantly, no page reload
- Translated content includes: all labels, error messages, chatbot responses, unit labels
- Currency always `₹` (never USD)
- Date format: `DD MMM YYYY` (e.g. `14 Apr 2025`) — universally readable

---

## 7. MICRO-INTERACTIONS & ANIMATIONS

| Element | Interaction |
|---|---|
| Stat card | Subtle count-up animation on load |
| Map zone hover | Zone highlight + tooltip appear |
| Chatbot send | Message slides up + appears with fade |
| Phase switcher | Smooth slide transition |
| Launch Mission button | Pulse animation → loading spinner → success checkmark |
| Threat badge (HIGH) | Gentle pulse to draw attention |
| Page transition | Fade (200ms) — no jarring slides |

---

## 8. RESPONSIVE BEHAVIOR

Primary target: **Desktop 1440px wide**
Secondary target: **1280px (laptop)**
Tertiary: **768px tablet** (sidebar collapses to icons, right panel moves below map)

On tablet, the 3-column map view becomes:
- Left panel → top strip (stat cards horizontal scroll)
- Map → full width
- Right panel → bottom drawer (swipe up)

---

## 9. EMPTY & ERROR STATES

**No Fields Added Yet:**
```
    🗺️

  No field mapped yet.
  Let's set up your first field.

  [ + Add Field ]
```

**No Chat History:**
```
    🌾

  Ask AgriSense anything
  about your farm.
```

**AI Model Processing:**
```
  ⏳ AgriSense is scanning your field...
  This usually takes 20–30 seconds.
```

---

## 10. DESIGN DELIVERABLES EXPECTED

1. **Design System page** — color tokens, typography scale, component library (buttons, cards, badges, inputs)
2. **Field Map Page** — full desktop mockup at 1440px, all 3 phases shown (Pre / Live / Post)
3. **Chatbot Page** — empty state + active conversation state
4. **Spray Reports Page** — with sample data populated
5. **Zone Detail Popup** — overlay on map
6. **Language Switcher** — dropdown interaction state
7. **Launch Mission Modal** — confirmation dialog
8. **Mobile/Tablet adaptation** — at least 1 breakpoint shown

---

## 11. INSPIRATION REFERENCES (Aesthetic Direction)

- **Clarity & precision**: Linear.app, Vercel dashboard — clean white, blue accents, data-rich but calm
- **Trust & approachability**: Apple Health app — bold numbers, friendly icons, no intimidation
- **Agriculture context**: Trimble Agriculture, Climate FieldView — familiar to the domain
- **Map-heavy design**: Google Maps, Mapbox Studio — satellite view, clean overlay controls

**DO NOT reference**: Generic Bootstrap dashboards, dark-mode-only designs, overly corporate IBM/SAP aesthetics.

---

*Design brief authored for AgriSense Precision Spray Dashboard. Version 1.0. All design decisions serve the farmer first.*


# AgriSense Design Philosophy — "Precision Fields"

## Movement Name: **Agrarian Clarity**

---
