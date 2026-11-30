-- ====================================================================
-- Bhuvan Maps Wellness LMS — Database Migration v1.0
-- Additive only: no DROP TABLE, no ALTER TABLE on existing tables.
-- Compatible with Cloudflare D1 (SQLite dialect).
--
-- Run via:
--   npx wrangler d1 execute bhuvan_wellness_db --file=migrations/lms_v1.sql
-- ====================================================================

PRAGMA foreign_keys = ON;

-- --------------------------------------------------------------------
-- 1. Student OTP Auth Tokens (passwordless login)
-- Stores HMAC-SHA256 of the 6-digit OTP — never the OTP in plaintext.
-- expires_at enforces a 10-minute window; used=1 prevents replay.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_auth_tokens (
  id          TEXT PRIMARY KEY CHECK(length(id) <= 60),
  user_id     TEXT NOT NULL CHECK(length(user_id) <= 60),
  token_hash  TEXT NOT NULL CHECK(length(token_hash) >= 64),  -- HMAC-SHA256 hex
  expires_at  DATETIME NOT NULL,
  used        INTEGER DEFAULT 0 CHECK(used IN (0,1)),
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_student_auth_tokens_user
  ON student_auth_tokens(user_id, expires_at);

-- --------------------------------------------------------------------
-- 2. Student Sessions (HttpOnly cookie-based, DB-revocable)
-- session_hash = HMAC-SHA256(random session ID) stored here;
-- the raw session ID is what goes in the cookie.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_sessions (
  id           TEXT PRIMARY KEY CHECK(length(id) <= 60),
  user_id      TEXT NOT NULL CHECK(length(user_id) <= 60),
  session_hash TEXT NOT NULL CHECK(length(session_hash) >= 64),
  expires_at   DATETIME NOT NULL,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_student_sessions_user
  ON student_sessions(user_id);

CREATE INDEX IF NOT EXISTS idx_student_sessions_hash
  ON student_sessions(session_hash);

-- --------------------------------------------------------------------
-- 3. Programmes (learnable content — separate from membership `courses`)
-- Discipline is whitelisted. is_published gates student visibility.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS programmes (
  id            TEXT PRIMARY KEY CHECK(length(id) <= 60),
  title         TEXT NOT NULL CHECK(length(title) BETWEEN 2 AND 150),
  slug          TEXT UNIQUE NOT NULL CHECK(length(slug) BETWEEN 2 AND 100),
  description   TEXT CHECK(description IS NULL OR length(description) <= 3000),
  discipline    TEXT CHECK(discipline IN (
                  'Hatha Yoga','Pranayama','Meditation',
                  'Mysore Ashtanga','Yin Yoga','Yoga Nidra','All'
                )),
  thumbnail_url TEXT CHECK(thumbnail_url IS NULL OR length(thumbnail_url) <= 500),
  is_published  INTEGER DEFAULT 0 CHECK(is_published IN (0,1)),
  sort_order    INTEGER DEFAULT 0,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_programmes_slug
  ON programmes(slug);

CREATE INDEX IF NOT EXISTS idx_programmes_published_order
  ON programmes(is_published, sort_order);

-- --------------------------------------------------------------------
-- 4. Package → Programme Access Map
-- Bridges membership packages (courses.id) to programmes.
-- A student enrolled in a package gains access to all linked programmes.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS package_programmes (
  id           TEXT PRIMARY KEY CHECK(length(id) <= 60),
  course_id    TEXT NOT NULL CHECK(length(course_id) <= 60),  -- references courses(id)
  programme_id TEXT NOT NULL CHECK(length(programme_id) <= 60),
  FOREIGN KEY(course_id)    REFERENCES courses(id)    ON DELETE CASCADE,
  FOREIGN KEY(programme_id) REFERENCES programmes(id) ON DELETE CASCADE,
  UNIQUE(course_id, programme_id)
);

CREATE INDEX IF NOT EXISTS idx_package_programmes_course
  ON package_programmes(course_id);

CREATE INDEX IF NOT EXISTS idx_package_programmes_programme
  ON package_programmes(programme_id);

-- --------------------------------------------------------------------
-- 5. Modules within a Programme
-- Ordered by sort_order. is_published gates student visibility.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS modules (
  id           TEXT PRIMARY KEY CHECK(length(id) <= 60),
  programme_id TEXT NOT NULL CHECK(length(programme_id) <= 60),
  title        TEXT NOT NULL CHECK(length(title) BETWEEN 2 AND 150),
  description  TEXT CHECK(description IS NULL OR length(description) <= 2000),
  sort_order   INTEGER DEFAULT 0,
  is_published INTEGER DEFAULT 0 CHECK(is_published IN (0,1)),
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(programme_id) REFERENCES programmes(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_modules_programme
  ON modules(programme_id, sort_order);

-- --------------------------------------------------------------------
-- 6. Lessons within a Module
-- is_free_preview=1 means no active enrolment needed.
-- transcript is for search & accessibility.
-- thumbnail_r2_key stores R2 object key for the lesson thumbnail.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lessons (
  id                  TEXT PRIMARY KEY CHECK(length(id) <= 60),
  module_id           TEXT NOT NULL CHECK(length(module_id) <= 60),
  title               TEXT NOT NULL CHECK(length(title) BETWEEN 2 AND 200),
  description         TEXT CHECK(description IS NULL OR length(description) <= 3000),
  duration_seconds    INTEGER DEFAULT 0 CHECK(duration_seconds >= 0),
  sort_order          INTEGER DEFAULT 0,
  is_published        INTEGER DEFAULT 0 CHECK(is_published IN (0,1)),
  is_free_preview     INTEGER DEFAULT 0 CHECK(is_free_preview IN (0,1)),
  transcript          TEXT,
  thumbnail_r2_key    TEXT CHECK(thumbnail_r2_key IS NULL OR length(thumbnail_r2_key) <= 500),
  created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(module_id) REFERENCES modules(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_lessons_module
  ON lessons(module_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_lessons_published
  ON lessons(is_published, module_id);

-- --------------------------------------------------------------------
-- 7. Video Assets Linked to Lessons
-- One lesson may have one primary video; status tracks upload pipeline.
-- r2_object_key is the R2 storage key — never expose directly to client.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lesson_videos (
  id                TEXT PRIMARY KEY CHECK(length(id) <= 60),
  lesson_id         TEXT NOT NULL CHECK(length(lesson_id) <= 60),
  r2_object_key     TEXT NOT NULL CHECK(length(r2_object_key) BETWEEN 1 AND 500),
  original_filename TEXT CHECK(original_filename IS NULL OR length(original_filename) <= 255),
  mime_type         TEXT DEFAULT 'video/mp4' CHECK(mime_type IN ('video/mp4','video/webm','video/quicktime')),
  file_size_bytes   INTEGER DEFAULT 0 CHECK(file_size_bytes >= 0),
  duration_seconds  INTEGER DEFAULT 0 CHECK(duration_seconds >= 0),
  status            TEXT DEFAULT 'processing' CHECK(status IN (
                      'uploading','processing','ready','error','deleted'
                    )),
  created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_lesson_videos_lesson
  ON lesson_videos(lesson_id);

CREATE INDEX IF NOT EXISTS idx_lesson_videos_status
  ON lesson_videos(status);

-- --------------------------------------------------------------------
-- 8. Student Lesson Progress
-- watch_percent is a REAL 0.0–100.0 for progress bar display.
-- Completed threshold is handled in application logic (>= 80%).
-- UNIQUE(user_id, lesson_id) = one row per student per lesson (upsert-safe).
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lesson_progress (
  id                     TEXT PRIMARY KEY CHECK(length(id) <= 60),
  user_id                TEXT NOT NULL CHECK(length(user_id) <= 60),
  lesson_id              TEXT NOT NULL CHECK(length(lesson_id) <= 60),
  watch_position_seconds INTEGER DEFAULT 0 CHECK(watch_position_seconds >= 0),
  watch_percent          REAL    DEFAULT 0.0 CHECK(watch_percent BETWEEN 0.0 AND 100.0),
  is_completed           INTEGER DEFAULT 0 CHECK(is_completed IN (0,1)),
  completed_at           DATETIME,
  last_watched_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id)   REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY(lesson_id) REFERENCES lessons(id)  ON DELETE CASCADE,
  UNIQUE(user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_user
  ON lesson_progress(user_id);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson
  ON lesson_progress(lesson_id);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_completed
  ON lesson_progress(user_id, is_completed);

-- --------------------------------------------------------------------
-- 9. LMS Audit Log
-- Captures all security-relevant LMS events for compliance.
-- actor_type distinguishes student self-actions from admin operations.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lms_audit_log (
  id          TEXT PRIMARY KEY CHECK(length(id) <= 60),
  actor_id    TEXT CHECK(actor_id IS NULL OR length(actor_id) <= 60),
  actor_type  TEXT CHECK(actor_type IN ('student','admin','system')),
  action      TEXT NOT NULL CHECK(length(action) BETWEEN 1 AND 100),
  entity_type TEXT CHECK(entity_type IS NULL OR length(entity_type) <= 60),
  entity_id   TEXT CHECK(entity_id   IS NULL OR length(entity_id)   <= 60),
  details     TEXT,
  ip_address  TEXT CHECK(ip_address IS NULL OR length(ip_address) <= 60),
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_lms_audit_actor
  ON lms_audit_log(actor_id, created_at);

CREATE INDEX IF NOT EXISTS idx_lms_audit_action
  ON lms_audit_log(action, created_at DESC);

-- --------------------------------------------------------------------
-- 10. Student Profiles & Health Attributes
-- Stores per-student editable attributes, metrics, and weight logs.
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id         TEXT PRIMARY KEY CHECK(length(user_id) <= 60),
  full_name       TEXT CHECK(full_name IS NULL OR length(full_name) <= 100),
  gender          TEXT CHECK(gender IS NULL OR length(gender) <= 30),
  dob             TEXT CHECK(dob IS NULL OR length(dob) <= 40),
  height          TEXT CHECK(height IS NULL OR length(height) <= 30),
  weight          TEXT CHECK(weight IS NULL OR length(weight) <= 30),
  max_heart_rate  TEXT CHECK(max_heart_rate IS NULL OR length(max_heart_rate) <= 30),
  weight_logs     TEXT,
  preferences     TEXT,
  updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_student_profiles_user
  ON student_profiles(user_id);

