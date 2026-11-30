-- ====================================================================
-- Cloudflare D1 Database Schema v5.0 (Hardened Production Security)
-- Bhuvan Maps Wellness Management Architecture
--
-- Security Controls Implemented (Checklist Item 10):
-- 1. Foreign Key Constraints (PRAGMA foreign_keys = ON) with CASCADE / SET NULL
-- 2. Strict NOT NULL rules on mandatory business entities
-- 3. Sensible column length limits & range validation (CHECK constraints)
-- 4. Whitelisted enum validation on status, roles, currencies, genders
-- 5. Compound indexes for high-speed edge query performance & filtering
-- ====================================================================

PRAGMA foreign_keys = ON;

-- --------------------------------------------------------------------
-- 1. Admin Users & Backoffice Access
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    email TEXT UNIQUE NOT NULL CHECK(length(email) BETWEEN 5 AND 255),
    password_hash TEXT NOT NULL CHECK(length(password_hash) >= 64),
    full_name TEXT NOT NULL CHECK(length(full_name) BETWEEN 2 AND 100),
    role TEXT DEFAULT 'admin' CHECK(role IN ('superadmin', 'admin', 'instructor', 'support', 'staff')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);

-- --------------------------------------------------------------------
-- 2. Members / Users Directory
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    email TEXT UNIQUE NOT NULL CHECK(length(email) BETWEEN 5 AND 255),
    full_name TEXT NOT NULL CHECK(length(full_name) BETWEEN 2 AND 100),
    whatsapp TEXT NOT NULL CHECK(length(whatsapp) BETWEEN 7 AND 30),
    role TEXT DEFAULT 'member' CHECK(role IN ('member', 'admin', 'instructor', 'staff')),
    avatar_url TEXT CHECK(avatar_url IS NULL OR length(avatar_url) <= 500),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 3. Student Registrations & Subscriptions
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registrations (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    user_id TEXT,
    full_name TEXT NOT NULL CHECK(length(full_name) BETWEEN 2 AND 100),
    email TEXT NOT NULL CHECK(length(email) BETWEEN 5 AND 255),
    age INTEGER NOT NULL CHECK(age BETWEEN 10 AND 120),
    weight REAL NOT NULL CHECK(weight BETWEEN 20.0 AND 300.0),
    gender TEXT NOT NULL CHECK(gender IN ('Male', 'Female', 'Other', 'Prefer not to say')),
    experience_level TEXT NOT NULL CHECK(experience_level IN ('Beginner', 'Intermediate', 'Advanced', 'All Levels')),
    whatsapp TEXT NOT NULL CHECK(length(whatsapp) BETWEEN 7 AND 30),
    goal TEXT NOT NULL CHECK(length(goal) <= 1000),
    plan_id TEXT NOT NULL CHECK(length(plan_id) <= 50),
    plan_name TEXT NOT NULL CHECK(length(plan_name) <= 100),
    amount TEXT NOT NULL CHECK(length(amount) <= 20),
    currency TEXT NOT NULL DEFAULT 'INR' CHECK(currency IN ('INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD')),
    utr_number TEXT CHECK(utr_number IS NULL OR length(utr_number) <= 50),
    screenshot_r2_key TEXT CHECK(screenshot_r2_key IS NULL OR length(screenshot_r2_key) <= 255),
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'verified', 'active', 'expired', 'rejected')),
    google_meet_added INTEGER DEFAULT 0 CHECK(google_meet_added IN (0, 1)),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- --------------------------------------------------------------------
-- 4. Courses & Membership Catalog
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    title TEXT NOT NULL CHECK(length(title) BETWEEN 2 AND 150),
    slug TEXT UNIQUE NOT NULL CHECK(length(slug) BETWEEN 2 AND 100),
    description TEXT CHECK(description IS NULL OR length(description) <= 2000),
    duration TEXT NOT NULL CHECK(length(duration) BETWEEN 2 AND 60),
    price_inr INTEGER NOT NULL CHECK(price_inr >= 0),
    capacity INTEGER DEFAULT 50 CHECK(capacity BETWEEN 1 AND 500),
    category TEXT DEFAULT 'Live Morning Batch' CHECK(length(category) <= 60),
    thumbnail_url TEXT CHECK(thumbnail_url IS NULL OR length(thumbnail_url) <= 500),
    is_published INTEGER DEFAULT 1 CHECK(is_published IN (0, 1)),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 5. Course Enrollments (Student-to-Course Mapping)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS course_enrollments (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    course_id TEXT NOT NULL,
    student_id TEXT,
    student_email TEXT NOT NULL CHECK(length(student_email) BETWEEN 5 AND 255),
    plan_amount REAL NOT NULL CHECK(plan_amount >= 0.0),
    status TEXT DEFAULT 'active' CHECK(status IN ('pending', 'active', 'paused', 'expired', 'cancelled')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY(student_id) REFERENCES registrations(id) ON DELETE SET NULL
);

-- --------------------------------------------------------------------
-- 6. Invoices & Billing Ledger
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    invoice_number TEXT UNIQUE NOT NULL CHECK(length(invoice_number) BETWEEN 5 AND 50),
    registration_id TEXT,
    student_name TEXT NOT NULL CHECK(length(student_name) BETWEEN 2 AND 100),
    student_email TEXT NOT NULL CHECK(length(student_email) BETWEEN 5 AND 255),
    student_whatsapp TEXT CHECK(student_whatsapp IS NULL OR length(student_whatsapp) <= 30),
    amount REAL NOT NULL CHECK(amount >= 0.0),
    currency TEXT DEFAULT 'INR' CHECK(currency IN ('INR', 'USD', 'EUR', 'GBP', 'AED', 'CAD', 'AUD', 'SGD')),
    tax_amount REAL DEFAULT 0.0 CHECK(tax_amount >= 0.0),
    status TEXT DEFAULT 'paid' CHECK(status IN ('draft', 'unpaid', 'paid', 'refunded', 'void')),
    due_date TEXT CHECK(due_date IS NULL OR length(due_date) <= 30),
    paid_date TEXT CHECK(paid_date IS NULL OR length(paid_date) <= 30),
    pdf_url TEXT CHECK(pdf_url IS NULL OR length(pdf_url) <= 500),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(registration_id) REFERENCES registrations(id) ON DELETE SET NULL
);

-- --------------------------------------------------------------------
-- 7. Live Classes & Google Meet Schedule
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS classes (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    title TEXT NOT NULL CHECK(length(title) BETWEEN 2 AND 150),
    instructor TEXT DEFAULT 'Bhuvan H L' CHECK(length(instructor) BETWEEN 2 AND 100),
    schedule_date TEXT NOT NULL CHECK(length(schedule_date) = 10),
    start_time TEXT NOT NULL CHECK(length(start_time) <= 10),
    end_time TEXT NOT NULL CHECK(length(end_time) <= 10),
    capacity INTEGER DEFAULT 50 CHECK(capacity BETWEEN 1 AND 500),
    booked_count INTEGER DEFAULT 0 CHECK(booked_count >= 0),
    google_meet_link TEXT DEFAULT 'https://meet.google.com/qmv-bhuvan-yoga' CHECK(length(google_meet_link) <= 500),
    status TEXT DEFAULT 'scheduled' CHECK(status IN ('scheduled', 'ongoing', 'completed', 'cancelled')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 8. Student Class Bookings & Attendance
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    class_id TEXT NOT NULL,
    student_id TEXT,
    student_name TEXT NOT NULL CHECK(length(student_name) BETWEEN 2 AND 100),
    student_email TEXT NOT NULL CHECK(length(student_email) BETWEEN 5 AND 255),
    status TEXT DEFAULT 'confirmed' CHECK(status IN ('confirmed', 'attended', 'absent', 'cancelled')),
    booking_date TEXT NOT NULL CHECK(length(booking_date) = 10),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(class_id) REFERENCES classes(id) ON DELETE CASCADE,
    FOREIGN KEY(student_id) REFERENCES registrations(id) ON DELETE SET NULL
);

-- --------------------------------------------------------------------
-- 9. Blog Categories
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS blog_categories (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    name TEXT UNIQUE NOT NULL CHECK(length(name) BETWEEN 2 AND 100),
    slug TEXT UNIQUE NOT NULL CHECK(length(slug) BETWEEN 2 AND 100),
    description TEXT CHECK(description IS NULL OR length(description) <= 500),
    count INTEGER DEFAULT 0 CHECK(count >= 0)
);

-- --------------------------------------------------------------------
-- 10. Blog Posts & Articles (CMS)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS blog_posts (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    title TEXT NOT NULL CHECK(length(title) BETWEEN 2 AND 200),
    slug TEXT UNIQUE NOT NULL CHECK(length(slug) BETWEEN 2 AND 120),
    excerpt TEXT CHECK(excerpt IS NULL OR length(excerpt) <= 600),
    content TEXT NOT NULL,
    featured_image TEXT CHECK(featured_image IS NULL OR length(featured_image) <= 500),
    author TEXT DEFAULT 'Bhuvan H L' CHECK(length(author) <= 100),
    category TEXT DEFAULT 'Asana & Alignment' CHECK(length(category) <= 100),
    tags TEXT CHECK(tags IS NULL OR length(tags) <= 500),
    read_time TEXT DEFAULT '5 min read' CHECK(length(read_time) <= 30),
    meta_title TEXT CHECK(meta_title IS NULL OR length(meta_title) <= 200),
    meta_description TEXT CHECK(meta_description IS NULL OR length(meta_description) <= 500),
    keywords TEXT CHECK(keywords IS NULL OR length(keywords) <= 500),
    is_published INTEGER DEFAULT 1 CHECK(is_published IN (0, 1)),
    published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 11. LMS Video Vault Recordings
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lms_videos (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    title TEXT NOT NULL CHECK(length(title) BETWEEN 2 AND 200),
    category TEXT NOT NULL CHECK(category IN ('daily', 'pranayama', 'hatha', 'nidra', 'lifestyle')),
    duration TEXT NOT NULL CHECK(length(duration) <= 30),
    level TEXT DEFAULT 'All Levels' CHECK(length(level) <= 50),
    batch_name TEXT DEFAULT '2026 Morning Batch' CHECK(length(batch_name) <= 100),
    thumbnail_r2_key TEXT CHECK(thumbnail_r2_key IS NULL OR length(thumbnail_r2_key) <= 255),
    video_r2_key TEXT CHECK(video_r2_key IS NULL OR length(video_r2_key) <= 255),
    video_url TEXT NOT NULL CHECK(length(video_url) <= 500),
    description TEXT CHECK(description IS NULL OR length(description) <= 2000),
    ai_summary TEXT,
    ai_transcript TEXT,
    order_index INTEGER DEFAULT 0,
    is_published INTEGER DEFAULT 1 CHECK(is_published IN (0, 1)),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 12. AI Multimodal Payment Verification Logs
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payment_verifications (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    registration_id TEXT NOT NULL,
    extracted_utr TEXT CHECK(extracted_utr IS NULL OR length(extracted_utr) <= 50),
    extracted_amount TEXT CHECK(extracted_amount IS NULL OR length(extracted_amount) <= 20),
    extracted_date TEXT CHECK(extracted_date IS NULL OR length(extracted_date) <= 50),
    ai_confidence REAL CHECK(ai_confidence IS NULL OR (ai_confidence >= 0.0 AND ai_confidence <= 1.0)),
    ai_engine TEXT CHECK(ai_engine IS NULL OR length(ai_engine) <= 100),
    is_auto_verified INTEGER DEFAULT 0 CHECK(is_auto_verified IN (0, 1)),
    raw_ai_response TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);

-- --------------------------------------------------------------------
-- 13. AI Yogic Assistant Chat Conversations
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_conversations (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    user_id TEXT CHECK(user_id IS NULL OR length(user_id) <= 60),
    prompt TEXT NOT NULL CHECK(length(prompt) <= 2000),
    response TEXT NOT NULL,
    engine_used TEXT CHECK(engine_used IS NULL OR length(engine_used) <= 100),
    tokens_used INTEGER CHECK(tokens_used IS NULL OR tokens_used >= 0),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 14. Communication Logs
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS communication_logs (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    recipient TEXT NOT NULL CHECK(length(recipient) BETWEEN 5 AND 100),
    type TEXT NOT NULL CHECK(type IN ('whatsapp', 'email', 'sms', 'system')),
    subject TEXT CHECK(subject IS NULL OR length(subject) <= 200),
    message TEXT NOT NULL,
    status TEXT DEFAULT 'sent' CHECK(status IN ('queued', 'sent', 'delivered', 'failed')),
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 15. Automation Workflows
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS automations (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    trigger_event TEXT NOT NULL CHECK(length(trigger_event) <= 100),
    action_type TEXT NOT NULL CHECK(length(action_type) <= 100),
    config_json TEXT NOT NULL,
    is_active INTEGER DEFAULT 1 CHECK(is_active IN (0, 1)),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 16. Studio & Business Settings
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY CHECK(length(key) <= 60),
    value_json TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- --------------------------------------------------------------------
-- 17. Security & Compliance Audit Logs
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    user_email TEXT NOT NULL CHECK(length(user_email) <= 255),
    action TEXT NOT NULL CHECK(length(action) <= 50),
    entity TEXT NOT NULL CHECK(length(entity) <= 50),
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================
-- Performance Indexes for Edge Query Optimization (Item 10)
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_users_whatsapp ON users(whatsapp);
CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_plan_status ON registrations(plan_id, status);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON registrations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_registrations_utr ON registrations(utr_number);
CREATE INDEX IF NOT EXISTS idx_courses_slug ON courses(slug);
CREATE INDEX IF NOT EXISTS idx_enrollments_student_status ON course_enrollments(student_email, status);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_invoices_status_created ON invoices(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_reg_id ON invoices(registration_id);
CREATE INDEX IF NOT EXISTS idx_classes_schedule_status ON classes(schedule_date, status);
CREATE INDEX IF NOT EXISTS idx_bookings_class_student ON bookings(class_id, student_email);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category_published ON blog_posts(category, is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at ON blog_posts(is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_lms_category ON lms_videos(category);
CREATE INDEX IF NOT EXISTS idx_communication_recipient ON communication_logs(recipient);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_action ON audit_logs(user_email, action, created_at DESC);

-- --------------------------------------------------------------------
-- Student Profiles & Editable Attributes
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

CREATE INDEX IF NOT EXISTS idx_student_profiles_user ON student_profiles(user_id);

