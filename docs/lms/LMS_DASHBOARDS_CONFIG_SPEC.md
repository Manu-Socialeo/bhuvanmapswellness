# LMS Dashboards Configuration & Architecture Specification
**Platform:** Bhuvan Maps Wellness  
**Target Environment:** Cloudflare Pages + Cloudflare Pages Functions + Cloudflare D1 + Backblaze B2 / R2 Storage  
**Brand Aesthetic:** Sacred Indian Classical Yoga, Earthy Mineral Palette (`#162E21`, `#2C4E3A`, `#C2DDD0`, `#FAFAF7`)  
**Specification Date:** November 30, 2026  

---

## 1. Executive Overview

This document provides the canonical technical and architectural specification to configure:
1. **Student Profile Section** (`/portal/#/profile`): Comprehensive yogic identity, personal details, health considerations & injuries, emergency contact, Mysore practice journal, and attendance streak.
2. **Courses & Teaching Section** (`/portal/#/programmes` and `/portal/#/programme/:slug`): Structured curriculum display (Programme $\rightarrow$ Module $\rightarrow$ Lesson), secure video/audio player with Sanskrit timestamps, downloadable practice PDFs, and real-time completion tracking.
3. **Admin Backoffice Control Suite** (`/admin/`): Full CRUD curriculum builder, video asset association, student profile manager, and enrollment control.
4. **Data Persistence Engine (Cloudflare D1)**: Secure, relational, prepared-statement SQLite schema with foreign key constraints.

---

## 2. Aesthetic & Design System Standards

All dashboard components must strictly adhere to the brand guidelines established in `AGENTS.md`:

```css
:root {
  /* Primary Sacred Tones */
  --color-forest-primary: #162E21; /* Deepest Sacred Forest */
  --color-forest-surface: #0E1F16; /* Header / Dark Card Backgrounds */
  --color-earth-green:    #2C4E3A; /* Action Buttons, Headers, Active State */
  --color-sage-mist:      #C2DDD0; /* Accents, Badges, Subtle Borders */
  --color-sage-tint:      #E8F0EC; /* Card Highlight, Secondary Pills */
  --color-sand-cream:     #FAFAF7; /* Page Canvas, Outer Atmosphere */
  --color-card-white:     #FFFFFF; /* Elevated Containers */
  --color-gold-accent:    #D4AF37; /* Badges, Star Ratings, Milestone Medals */
}
```

- **Typography**: Headers in **Cormorant Garamond** (serif, regal, meditative); body text in **Plus Jakarta Sans** (clean, accessible, high legibility); technical metadata in **JetBrains Mono**.
- **Badges**: Handcrafted pure code components (React / SVG / Tailwind). Zero static raster placeholders.

---

## 3. Student Profile Section Specification

### 3.1 UI Layout & Component Hierarchy
```
ProfilePage
├── StudentHeaderCard
│   ├── Avatar & Name
│   ├── Membership Tier Badge (e.g. "Mysore Ashtanga Intensive · Active")
│   └── Practice Mode ("Bengaluru Shala" / "Online Regular")
├── PersonalDetailsEditor (Two-Column Grid)
│   ├── Full Legal & Yogic Name
│   ├── Email Address (Read-only verified identifier)
│   ├── WhatsApp / Contact Number
│   └── Preferred Practice Time Slot
├── HealthAndInjuriesCard
│   ├── Physical Considerations & Injury History (Textarea)
│   ├── Flexibility & Breath Focus (Select/Pills)
│   └── Safety & Adjustments Consent Toggle
├── EmergencyContactCard
│   ├── Contact Name
│   ├── Relationship
│   └── Emergency Phone Number
└── PracticeProgressSummary
    ├── Completed Lessons Count
    ├── Total Hours on Mat
    └── Current Streak (Days Active)
```

### 3.2 Database Schema (`users` & `student_profiles`)
```sql
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  experience_level TEXT DEFAULT 'Beginner', -- Beginner, Intermediate, Advanced, Teacher
  practice_mode TEXT DEFAULT 'Online Regular', -- Online Regular, Studio Bengaluru, Hybrid
  preferred_time_slot TEXT,
  injuries_notes TEXT,
  health_disclaimer_accepted INTEGER DEFAULT 1,
  emergency_name TEXT,
  emergency_phone TEXT,
  emergency_relation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### 3.3 API Integration
- `GET /api/student/auth?action=me`: Returns combined student profile including health/emergency fields.
- `POST /api/student/auth?action=update-profile`: Validates inputs against strict whitelists and updates both `users` and `student_profiles` in a D1 transaction.

---

## 4. Courses & Teaching Section Specification

### 4.1 Curriculum Hierarchy
```mermaid
graph TD
  P[Programme / Course] --> M1[Module 1: Foundations & Chanting]
  P --> M2[Module 2: Primary Series Asanas]
  P --> M3[Module 3: Pranayama & Philosophy]
  M1 --> L1[Lesson 1.1: Opening Mantra & Meaning]
  M1 --> L2[Lesson 1.2: Ujjayi & Drishti Fundamentals]
  M2 --> L3[Lesson 2.1: Surya Namaskara A & B]
  M2 --> L4[Lesson 2.2: Standing Sequence Mastery]
  L3 --> V1[B2/R2 Video Asset - HLS Stream]
  L3 --> A1[Sanskrit Chanting Audio Track]
  L3 --> D1[Printable Alignment PDF Guide]
```

### 4.2 Teaching Features
1. **Adaptive Video Player**:
   - Time-limited signed token issuance via `POST /api/student/video-token`.
   - Sanskrit asana timestamp navigator (tap to jump to specific postures).
   - Speed selector (0.75x for detailed alignment breakdown, 1.0x, 1.25x).
2. **Audio Learning Player**:
   - Dedicated for Mantras, Opening/Closing Chants, and Pranayama counts.
3. **Downloadable Study Materials**:
   - Authentic Ashtanga Vinyasa lineage charts and syllabus PDFs.
4. **Lesson Progress & Completion**:
   - Automatic completion trigger when watch percentage $\ge 80\%$.
   - Manual mark-as-complete toggle.

---

## 5. Admin Backoffice Suite (`public/admin/`)

### 5.1 Capabilities
- **Curriculum Builder**: Visual tree builder to create/update Programmes, Modules, and Lessons without writing code.
- **Media Asset Manager**: Drag-and-drop video/audio uploader generating signed Backblaze B2 / Cloudflare R2 storage keys.
- **Student Manager**: View student directory, inspect physical considerations and injuries before hands-on adjustments, and manage course enrollments.
- **Analytics Overview**: Real-time enrollment and engagement metrics.

### 5.2 API Architecture
| Action | Route | Role Required |
| :--- | :--- | :--- |
| **List Programmes** | `GET /api/admin/programmes` | `admin` / `superadmin` |
| **Save Programme** | `POST /api/admin/programmes` | `admin` / `superadmin` |
| **Save Lesson** | `POST /api/admin/lessons` | `admin` / `superadmin` |
| **Upload Video** | `POST /api/admin/upload` | `admin` / `superadmin` |
| **Manage Student** | `PUT /api/admin/students` | `superadmin` |

---

## 6. Looping Autonomous Execution Pipeline

```mermaid
flowchart TD
    S1["1. Database Schema Migration"] --> S2["2. Edge Functions API Build"]
    S2 --> S3["3. Admin Backoffice UI Build"]
    S3 --> S4["4. Student Portal UI Build"]
    S4 --> S5["5. Automated Security & LMS Tests"]
    S5 -->|Fails| S2
    S5 -->|Passes| S6["6. Dual-File Sync Check"]
    S6 --> S7["7. Cloudflare Pages Production Deploy"]
    S7 --> S8["8. Live Edge Verification Loop"]
```

1. **Step 1: Database Migration**: Run D1 migration script to ensure `student_profiles` and curriculum tables exist.
2. **Step 2: Backend API Hardening**: Ensure `_utils.js` whitelists and prepared statements handle new profile and teaching fields.
3. **Step 3: Admin Backoffice**: Wire up curriculum and student profile views in `public/admin/app.js` & `curriculum.js`.
4. **Step 4: Student Portal**: Enhance Profile and Teaching pages in `public/portal/index.html`.
5. **Step 5: Automated Testing**: Execute `test_security_hardening.js` and `test_lms_integration.js`.
6. **Step 6: Dual-File Sync**: Run `python scripts/sync_public.py`.
7. **Step 7: Cloudflare Deployment**: Push build via Wrangler.
8. **Step 8: Live Verification**: Validate authenticated student journey from login through video streaming.
