# Bhuvan Maps Wellness — LMS Database Design Specification

**Document Version:** 1.0  
**Target Engine:** Cloudflare D1 (SQLite)  
**Migration Source:** `migrations/lms_v1.sql`  
**Security Standard:** Zero Plaintext Secrets, Strict Referential Integrity, Whitelist Constraints  

---

## 1. Architectural Model & Entity Relationship

The LMS data model strictly separates commercial membership pricing packages (`courses`) from academic, learnable curriculum (`programmes`). This preserves all existing payment processing, checkout flows, and Stripe/UPI webhooks while enabling multi-programme curriculum bundling.

```mermaid
erDiagram
    courses ||--o{ package_programmes : "maps to"
    programmes ||--o{ package_programmes : "bundled in"
    programmes ||--o{ modules : "contains"
    modules ||--o{ lessons : "contains"
    lessons ||--o{ lesson_videos : "media asset"
    users ||--o{ course_enrollments : "has active"
    courses ||--o{ course_enrollments : "enrolled in"
    users ||--o{ student_auth_tokens : "auth requests"
    users ||--o{ student_sessions : "active sessions"
    users ||--o{ lesson_progress : "tracks"
    lessons ||--o{ lesson_progress : "progress of"
```

---

## 2. Table Specifications

### 2.1 `student_auth_tokens`
Stores HMAC-SHA256 digests of one-time login codes (OTP). Plaintext codes are never stored.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Token record identifier (`tok_...`) |
| `user_id` | TEXT | NOT NULL, REFERENCES users(id) ON DELETE CASCADE | Target student ID |
| `token_hash` | TEXT | NOT NULL, length >= 64 | HMAC-SHA256 hex digest of the 6-digit OTP |
| `expires_at` | DATETIME | NOT NULL | 10-minute expiry window |
| `used` | INTEGER | DEFAULT 0, CHECK(used IN (0,1)) | Single-use flag preventing replay |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |

*Index:* `idx_student_auth_tokens_user` ON `(user_id, expires_at)`

---

### 2.2 `student_sessions`
Manages database-revocable student sessions. The raw token in the `student_session` cookie is compared via HMAC-SHA256 against `session_hash`.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Session record identifier (`ses_...`) |
| `user_id` | TEXT | NOT NULL, REFERENCES users(id) ON DELETE CASCADE | Associated student ID |
| `session_hash` | TEXT | NOT NULL, length >= 64 | HMAC-SHA256 hex digest of raw session token |
| `expires_at` | DATETIME | NOT NULL | Session expiry (7 days default) |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC creation timestamp |

*Indexes:*
- `idx_student_sessions_user` ON `(user_id)`
- `idx_student_sessions_hash` ON `(session_hash)`

---

### 2.3 `programmes`
Represents an academic syllabus or learning journey (e.g., Mysore Ashtanga Foundations, Hatha Immersion).

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Programme ID (`prg_...`) |
| `title` | TEXT | NOT NULL, length BETWEEN 2 AND 150 | Display title |
| `slug` | TEXT | UNIQUE, NOT NULL, length BETWEEN 2 AND 100 | URL-safe slug |
| `description` | TEXT | length <= 3000 | In-depth curriculum description |
| `discipline` | TEXT | CHECK(discipline IN ('Hatha Yoga','Pranayama','Meditation','Mysore Ashtanga','Yin Yoga','Yoga Nidra','All')) | Yogic discipline whitelist |
| `thumbnail_url` | TEXT | length <= 500 | Public hero image / cover |
| `is_published` | INTEGER | DEFAULT 0, CHECK(is_published IN (0,1)) | Student discovery gate |
| `sort_order` | INTEGER | DEFAULT 0 | Display priority |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |

*Indexes:*
- `idx_programmes_slug` ON `(slug)`
- `idx_programmes_published_order` ON `(is_published, sort_order)`

---

### 2.4 `package_programmes`
Junction table bridging membership packages in `courses` with educational content in `programmes`.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Junction record ID (`pp_...`) |
| `course_id` | TEXT | NOT NULL, REFERENCES courses(id) ON DELETE CASCADE | Commercial package |
| `programme_id` | TEXT | NOT NULL, REFERENCES programmes(id) ON DELETE CASCADE | Academic programme |

*Indexes:*
- `idx_package_programmes_course` ON `(course_id)`
- `idx_package_programmes_programme` ON `(programme_id)`
- `UNIQUE(course_id, programme_id)`

---

### 2.5 `modules`
Structured thematic sections within a Programme.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Module ID (`mod_...`) |
| `programme_id` | TEXT | NOT NULL, REFERENCES programmes(id) ON DELETE CASCADE | Parent programme |
| `title` | TEXT | NOT NULL, length BETWEEN 2 AND 150 | Module title |
| `description` | TEXT | length <= 2000 | Section summary |
| `sort_order` | INTEGER | DEFAULT 0 | Ordering within programme |
| `is_published` | INTEGER | DEFAULT 0, CHECK(is_published IN (0,1)) | Visibility flag |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |

*Index:* `idx_modules_programme` ON `(programme_id, sort_order)`

---

### 2.6 `lessons`
Individual class, lecture, or guided practice session.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Lesson ID (`les_...`) |
| `module_id` | TEXT | NOT NULL, REFERENCES modules(id) ON DELETE CASCADE | Parent module |
| `title` | TEXT | NOT NULL, length BETWEEN 2 AND 200 | Lesson title |
| `description` | TEXT | length <= 3000 | Posture breakdown & guidance |
| `duration_seconds` | INTEGER | DEFAULT 0, CHECK(duration_seconds >= 0) | Video length |
| `sort_order` | INTEGER | DEFAULT 0 | Module order |
| `is_published` | INTEGER | DEFAULT 0, CHECK(is_published IN (0,1)) | Visibility gate |
| `is_free_preview` | INTEGER | DEFAULT 0, CHECK(is_free_preview IN (0,1)) | Unenrolled sample access |
| `transcript` | TEXT | Optional | Accessibility & search transcript |
| `thumbnail_r2_key` | TEXT | length <= 500 | Thumbnail key |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |

*Indexes:*
- `idx_lessons_module` ON `(module_id, sort_order)`
- `idx_lessons_published` ON `(is_published, module_id)`

---

### 2.7 `lesson_videos`
Internal mapping of lessons to private Cloudflare R2 video objects.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Asset ID (`lv_...`) |
| `lesson_id` | TEXT | NOT NULL, REFERENCES lessons(id) ON DELETE CASCADE | Target lesson |
| `r2_object_key` | TEXT | NOT NULL, length BETWEEN 1 AND 500 | Private R2 key (e.g. `lms/videos/...`) |
| `original_filename`| TEXT | length <= 255 | Admin upload source filename |
| `mime_type` | TEXT | DEFAULT 'video/mp4', CHECK(mime_type IN ('video/mp4','video/webm','video/quicktime')) | Content type |
| `file_size_bytes` | INTEGER | DEFAULT 0, CHECK(file_size_bytes >= 0) | Byte size |
| `duration_seconds` | INTEGER | DEFAULT 0, CHECK(duration_seconds >= 0) | Video duration |
| `status` | TEXT | CHECK(status IN ('uploading','processing','ready','error','deleted')) | Pipeline state |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |

*Indexes:*
- `idx_lesson_videos_lesson` ON `(lesson_id)`
- `idx_lesson_videos_status` ON `(status)`

---

### 2.8 `lesson_progress`
Maintains per-student lesson playback position and completion status.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Progress record ID (`prg_...`) |
| `user_id` | TEXT | NOT NULL, REFERENCES users(id) ON DELETE CASCADE | Enrolled student |
| `lesson_id` | TEXT | NOT NULL, REFERENCES lessons(id) ON DELETE CASCADE | Target lesson |
| `watch_position_seconds` | INTEGER | DEFAULT 0, CHECK(watch_position_seconds >= 0) | Resume timestamp |
| `watch_percent` | REAL | DEFAULT 0.0, CHECK(watch_percent BETWEEN 0.0 AND 100.0) | Progress % |
| `is_completed` | INTEGER | DEFAULT 0, CHECK(is_completed IN (0,1)) | Completion flag (>= 80%) |
| `completed_at` | DATETIME | Optional | Completion timestamp |
| `last_watched_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Recent activity |

*Indexes:*
- `idx_lesson_progress_user` ON `(user_id)`
- `idx_lesson_progress_lesson` ON `(lesson_id)`
- `idx_lesson_progress_user_completed` ON `(user_id, is_completed)`
- `UNIQUE(user_id, lesson_id)`

---

### 2.9 `lms_audit_log`
Regulatory compliance and security audit trail for all LMS operations.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | TEXT | PRIMARY KEY, length <= 60 | Audit log ID (`aud_...`) |
| `actor_id` | TEXT | length <= 60 | User or Admin ID |
| `actor_type` | TEXT | CHECK(actor_type IN ('student','admin','system')) | Actor category |
| `action` | TEXT | length BETWEEN 1 AND 100 | Event name |
| `entity_type` | TEXT | length <= 60 | Affected entity table |
| `entity_id` | TEXT | length <= 60 | Affected record ID |
| `details` | TEXT | Optional | JSON metadata |
| `ip_address` | TEXT | length <= 60 | Client IP address |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | UTC timestamp |

*Indexes:*
- `idx_lms_audit_actor` ON `(actor_id, created_at)`
- `idx_lms_audit_action` ON `(action, created_at DESC)`
