# Bhuvan Maps Wellness — LMS Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Approved & Implemented  
**Reference Design:** FLODE (Primary Visual & Architectural Benchmark) & FitneSS (Secondary Discipline Reference)  
**Target Platform:** Cloudflare Pages + Pages Functions + D1 SQLite + R2 Private Video Storage  

---

## 1. Product Mission & Goals

The Bhuvan Maps Wellness LMS delivers a calm, sacred, premium online learning environment for Mysore Classical Yoga, Hatha Yoga, Pranayama, and Yogic philosophy. It integrates directly with the existing public website and admin backoffice portal, providing authenticated access to video lessons, structured syllabi, playback resumption, and Google Meet live classes.

### Core Objectives:
1. **Unified Identity & Access**: Single authoritative database; students are provisioned upon payment verification and authenticate via passwordless, rate-limited email OTP.
2. **Honest & Enforceable Video Security**: Videos are stored in private Cloudflare R2 object storage. Playback requires a 15-minute cryptographically signed HMAC token checked live against enrollment status; direct public object access is prohibited.
3. **Structured Pedagogical Journeys**: Commercial packages (`courses`) map to learning programmes (`programmes`), containing ordered `modules` and `lessons` with free-preview capability.
4. **Resilient Progress Tracking**: Real-time watch position persistence and automatic completion thresholding ($\ge 80\%$) with manual completion overrides.
5. **Preservation of Brand Aesthetics**: Earthy sacred Indian heritage (`#162E21`, `#2C4E3A`, `#C2DDD0`, `#FAFAF7`), Cormorant Garamond typography, and permanent header emblem integrity.

---

## 2. Feature & Functional Scope

### 2.1 Student Portal (`/portal/`)
- **Passwordless Authentication**: 6-digit cryptographic OTP; HttpOnly, SameSite=Strict, Secure cookies (`student_session`).
- **Dashboard (Bento Grid Layout)**:
  - Welcome banner with student name and membership tier.
  - "Continue Learning" card resuming last watched lesson.
  - Enrolled programmes carousel with progress percentages and lesson completion counts.
  - Upcoming live morning practice card with direct Google Meet launch.
  - Overall learning progress metrics.
- **Programmes & Curriculum Browser**:
  - Filter by discipline: Hatha Yoga, Pranayama, Meditation, Mysore Ashtanga, Yin Yoga, Yoga Nidra.
  - Programme detail view with syllabus module accordions.
  - Free preview badges for prospective students.
  - Status indicators: `Available`, `In Progress`, `Completed`, `Locked`.
- **HTML5 Lesson Video Player**:
  - Signed streaming endpoint (`/api/secure-video?token=...`).
  - Automatic watch position checkpointing every 10 seconds.
  - Resume from previous timestamp.
  - "Mark Complete" action.
- **Live Practice Hub**:
  - Daily Morning Mysore Practice integration (06:00 AM – 07:30 AM IST).
  - Google Meet room direct access.
- **Profile & Account Management**:
  - Profile inspection and update (full name, WhatsApp).
  - Enrolled plan details and membership expiry display.
  - Secure logout with DB-backed session revocation.

### 2.2 Admin LMS Management (`/admin/#/curriculum`)
- **Curriculum Authoring**:
  - Programme CRUD: title, slug, discipline whitelist, description, package mapping, publishing status.
  - Module CRUD: title, description, sort order, publication status.
  - Lesson CRUD: title, description, duration, sort order, free-preview toggle, publication toggle.
- **Private Video Pipeline**:
  - Direct streaming upload to Cloudflare R2 (`/api/admin/upload`).
  - Binary magic bytes validation (`ftyp` for MP4/MOV, `1A 45 DF A3` for WebM).
  - Automated video attachment to lessons with R2 key allowlisting.
  - Video replacement and asset deletion.
- **Entitlement & Payment Bridge**:
  - Verifying payment in `/api/admin/payments` automatically provisions student identity in `users` and activates enrollment in `course_enrollments`.
  - Admin student updates in `/api/admin/students` synchronize LMS entitlements in real time.
