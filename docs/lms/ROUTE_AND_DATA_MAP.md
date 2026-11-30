# Route and Data Map: Bhuvan Maps Wellness LMS

**Document Version:** 1.0  
**Audit Date:** November 29, 2026  
**Project:** Bhuvan Maps Wellness Platform  
**Purpose:** Comprehensive map of all routes (frontend & backend), database entities, data flows, and asset connections.

---

## 1. Frontend Route Inventory

| Route / Anchor | Component / Source File | Target User | Data Source | Implemented State |
|:---|:---|:---|:---|:---|
| `/` (`#lms`) | `src/components/LmsPortal.jsx` & `public/js/app.bundle.js` L1418–1497 | Public / Enrolled | In-memory `INITIAL_LMS_VIDEOS` static array | `PLACEHOLDER_OR_MOCK_ONLY` |
| Video Player Modal | `src/components/LmsVideoPlayerModal.jsx` & `public/js/app.bundle.js` L2244–2289 | Public / Enrolled | Public YouTube embed `<iframe>` | `PLACEHOLDER_OR_MOCK_ONLY` |
| Video Upload Modal | `src/components/LmsUploadModal.jsx` & `public/js/app.bundle.js` L510–533 | Public Visitors | Ephemeral React state `setVideos` | `PLACEHOLDER_OR_MOCK_ONLY` |
| `/classes/` | `public/classes/index.html` | Public Visitors | Static course catalog with timing modals | `IMPLEMENTED_AND_CONNECTED` |
| `/gallery/` | `public/gallery/index.html` | Public Visitors | Static image gallery (16 verified images) | `IMPLEMENTED_AND_CONNECTED` |
| `/blogs/` | `public/blogs/index.html` | Public Visitors | D1 `blog_posts` & `public/data/articles.json` | `IMPLEMENTED_AND_CONNECTED` |
| `/admin/` | `public/admin/index.html` & `public/admin/app.js` | Admin / Staff | `/api/admin/*` endpoints & `localStorage` | `IMPLEMENTED_AND_CONNECTED` (LMS Vault is Mock) |
| `/admin/login` | `public/admin/login.js` | Admin / Staff | `POST /api/admin/login` | `IMPLEMENTED_AND_CONNECTED` |
| `/student/*` | **None** | Student | **None** | `NOT_FOUND` |

---

## 2. Backend Edge Functions (`functions/api/`)

| Endpoint Path | Methods | Middleware / Auth | Target Table / Storage | Implementation State | Notes |
|:---|:---|:---|:---|:---|:---|
| `/api/secure-video` | `GET`, `POST`, `OPTIONS` | Public (Referer check + HMAC signature) | `env.STORAGE.get("secure-lms/${videoId}.mp4")` | `IMPLEMENTED_BUT_NOT_CONNECTED` | Generates 45-min signed tokens; uncalled by frontend; R2 binding is commented out. |
| `/api/videos` | `GET`, `OPTIONS` | Public (No auth required) | D1 `lms_videos` table | `IMPLEMENTED_BUT_NOT_CONNECTED` | Filters `is_published = 1`; 0 seeded rows; returns fallback mock catalog; frontend does not fetch. |
| `/api/register` | `POST`, `OPTIONS` | Public (Rate limit: 10/10m) | D1 `registrations`, R2 `payments/` | `IMPLEMENTED_AND_CONNECTED` | Validates input, checks magic bytes on screenshots, saves registration as `pending`. |
| `/api/payment/youpi` | `POST`, `OPTIONS` | Public (Rate limit: 15/5m) | D1 `registrations` | `PARTIALLY_IMPLEMENTED` | Constructs NPCI UPI intent strings and dynamic QR codes; payment verification is manual. |
| `/api/payment/hyperswitch`| `POST`, `OPTIONS` | Public | Simulated session | `PLACEHOLDER_OR_MOCK_ONLY` | Returns mock session payload with static UPI intent; no live gateway connection. |
| `/api/admin/login` | `POST`, `GET`, `OPTIONS` | Public / Rate limited | D1 `admin_users` | `IMPLEMENTED_AND_CONNECTED` | Constant-time SHA-256 verification, HttpOnly JWT cookie issuance, audit logging. |
| `/api/admin/courses` | `GET`, `POST`, `PUT`, `DELETE` | Admin JWT + CSRF | D1 `courses` | `IMPLEMENTED_AND_CONNECTED` | Full CRUD on membership packages (1M, 3M, 6M) with column whitelisting. |
| `/api/admin/students` | `GET`, `POST`, `PUT`, `DELETE` | Admin JWT + CSRF | D1 `registrations`, `course_enrollments` | `IMPLEMENTED_AND_CONNECTED` | Student registration management, status updates, Google Meet flag tracking. |
| `/api/admin/payments` | `GET`, `POST`, `PUT` | Admin JWT + CSRF | D1 `registrations`, `invoices`, `course_enrollments` | `IMPLEMENTED_AND_CONNECTED` | Payment verification, status approval, automatic GST tax invoice generation. |
| `/api/admin/videos` | **None** | N/A | Missing backend | `NOT_FOUND` | `public/admin/admin-api.js` attempts to call this; returns 404. |
| `/api/auth/student/*` | **None** | N/A | Missing backend | `NOT_FOUND` | Zero student authentication routes exist. |
| `/api/lms/*` | **None** | N/A | Missing backend | `NOT_FOUND` | Zero curriculum, lesson, completion, or progress routes exist. |

---

## 3. End-to-End Data Flow: Registration to Live Class

```
┌────────────────────────────────────────────────────────┐
│ 1. VISITOR ONBOARDING (Public Website)                 │
│  - Selects membership plan (1, 3, or 6 months)         │
│  - Submits form -> POST /api/register                  │
│  - Initiates UPI intent -> POST /api/payment/youpi     │
│  - Uploads bank screenshot (validated via Magic Bytes) │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ 2. D1 STORAGE & AUDIT LOGGING                          │
│  - Row created in D1 'registrations' (status: pending) │
│  - Screenshot binary stored in R2 (payments/reg_*.jpg) │
│  - Event logged in D1 'audit_logs'                     │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ 3. ADMINISTRATIVE VERIFICATION (Admin Backoffice)      │
│  - Staff inspects payment in /public/admin/index.html  │
│  - Staff verifies UTR & approves payment:              │
│    PUT /api/admin/payments                             │
│  - 'registrations.status' set to 'verified'            │
│  - 'course_enrollments' row inserted (status: active)  │
│  - Tax invoice auto-generated in D1 'invoices'         │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ 4. LIVE CLASS ONBOARDING (Manual Workflow)             │
│  - Staff adds student to official Google Meet room:    │
│    https://meet.google.com/qmv-bhuvan-yoga             │
│  - Staff adds student to WhatsApp broadcast group      │
│  - Staff toggles 'registrations.google_meet_added = 1' │
└────────────────────────────────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ 5. RECORDED LMS ACCESS (CURRENT GAP)                   │
│  - GAP: No student login exists                        │
│  - GAP: Enrolled students cannot access private vault  │
│  - GAP: Homepage #lms plays public YouTube iframes     │
└────────────────────────────────────────────────────────┘
```

---

## 4. Current Database Schema Map (D1 SQLite)

```
┌────────────────────┐          ┌──────────────────────────┐
│     registrations  │          │          courses         │
├────────────────────┤          ├──────────────────────────┤
│ id (PK)            │◄───┐     │ id (PK, e.g. crs_1month) │◄───┐
│ full_name          │    │     │ title                    │    │
│ email              │    │     │ slug (UNIQUE)            │    │
│ whatsapp           │    │     │ price_inr                │    │
│ plan_id            │    │     │ duration                 │    │
│ utr_number         │    │     │ capacity                 │    │
│ status (pending...)│    │     │ is_published (0, 1)      │    │
│ google_meet_added  │    │     └──────────────────────────┘    │
└────────────────────┘    │                                     │
                          │                                     │
                          │   ┌──────────────────────────┐      │
                          │   │    course_enrollments    │      │
                          │   ├──────────────────────────┤      │
                          └───┼ student_id (FK)          │      │
                              │ course_id (FK)           ├──────┘
                              │ student_email            │
                              │ status (active, expired) │
                              └──────────────────────────┘

┌────────────────────────────────────────────────────────┐
│                       lms_videos                       │
├────────────────────────────────────────────────────────┤
│ id (PK)                                                │
│ title, category, duration, level, batch_name           │
│ thumbnail_r2_key, video_r2_key, video_url              │
│ ai_summary, ai_transcript, order_index, is_published   │
└────────────────────────────────────────────────────────┘
(NOTE: lms_videos is currently a standalone table with NO foreign keys to courses or lessons)
```

---
*Route and Data Map certified. Extracted from live repository code.*
