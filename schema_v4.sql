-- ====================================================================
-- Cloudflare D1 Database Schema v4.0 - Bhuvan Maps Wellness Management
-- Extends the core database schema for backoffice, billing, booking & CMS
-- Hardened with strict constraints, foreign keys and length checks (Item 10)
-- ====================================================================

PRAGMA foreign_keys = ON;

-- 1. Admin Users & Backoffice Access
CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    email TEXT UNIQUE NOT NULL CHECK(length(email) BETWEEN 5 AND 255),
    password_hash TEXT NOT NULL CHECK(length(password_hash) >= 64),
    full_name TEXT NOT NULL CHECK(length(full_name) BETWEEN 2 AND 100),
    role TEXT DEFAULT 'admin' CHECK(role IN ('superadmin', 'admin', 'instructor', 'support', 'staff')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_login DATETIME
);

-- 2. Courses & Membership Plans Catalog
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

-- 3. Course Enrollments (Student Plan Subscriptions)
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

-- 4. Invoices & Billing Ledger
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

-- 5. Classes & Live Google Meet Schedule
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

-- 6. Student Class Bookings & Attendance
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

-- 7. Blog Categories
CREATE TABLE IF NOT EXISTS blog_categories (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    name TEXT UNIQUE NOT NULL CHECK(length(name) BETWEEN 2 AND 100),
    slug TEXT UNIQUE NOT NULL CHECK(length(slug) BETWEEN 2 AND 100),
    description TEXT CHECK(description IS NULL OR length(description) <= 500),
    count INTEGER DEFAULT 0 CHECK(count >= 0)
);

-- 8. Blog Posts & Articles (CMS)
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

-- 9. Outbound & Inbound Communication Logs
CREATE TABLE IF NOT EXISTS communication_logs (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    recipient TEXT NOT NULL CHECK(length(recipient) BETWEEN 5 AND 100),
    type TEXT NOT NULL CHECK(type IN ('whatsapp', 'email', 'sms', 'system')),
    subject TEXT CHECK(subject IS NULL OR length(subject) <= 200),
    message TEXT NOT NULL,
    status TEXT DEFAULT 'sent' CHECK(status IN ('queued', 'sent', 'delivered', 'failed')),
    sent_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 10. Automation Workflows
CREATE TABLE IF NOT EXISTS automations (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    trigger_event TEXT NOT NULL CHECK(length(trigger_event) <= 100),
    action_type TEXT NOT NULL CHECK(length(action_type) <= 100),
    config_json TEXT NOT NULL,
    is_active INTEGER DEFAULT 1 CHECK(is_active IN (0, 1)),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 11. System & Business Settings
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY CHECK(length(key) <= 60),
    value_json TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 12. Security & Compliance Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY CHECK(length(id) <= 60),
    user_email TEXT NOT NULL CHECK(length(user_email) <= 255),
    action TEXT NOT NULL CHECK(length(action) <= 50),
    entity TEXT NOT NULL CHECK(length(entity) <= 50),
    details TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================
-- Performance Indexes for Edge Queries
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);
CREATE INDEX IF NOT EXISTS idx_courses_slug ON courses(slug);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON course_enrollments(student_email);
CREATE INDEX IF NOT EXISTS idx_invoices_number ON invoices(invoice_number);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_classes_schedule ON classes(schedule_date, status);
CREATE INDEX IF NOT EXISTS idx_bookings_student ON bookings(student_email);
CREATE INDEX IF NOT EXISTS idx_bookings_class ON bookings(class_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(is_published, published_at);
CREATE INDEX IF NOT EXISTS idx_communication_recipient ON communication_logs(recipient);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_invoices_reg_id ON invoices(registration_id);
CREATE INDEX IF NOT EXISTS idx_classes_schedule_status ON classes(schedule_date, status);
CREATE INDEX IF NOT EXISTS idx_blog_posts_category_published ON blog_posts(category, is_published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_communication_recipient ON communication_logs(recipient);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);

-- ====================================================================
-- Default Seed Data
-- ====================================================================

-- Default Superadmin User (password: bhuvan@yoga2026 - SHA256 hashed)
-- Hash of 'bhuvan@yoga2026': 1bfa4439c3ce38be649e3d740c0576922cfb9409b83b3d88b48f070b4be7282b
INSERT OR IGNORE INTO admin_users (id, email, password_hash, full_name, role)
VALUES (
    'admin_root_01',
    'admin@bhuvanwellness.com',
    '1bfa4439c3ce38be649e3d740c0576922cfb9409b83b3d88b48f070b4be7282b',
    'Bhuvan H L',
    'superadmin'
);

-- Core 2026 Course Membership Plans
INSERT OR IGNORE INTO courses (id, title, slug, description, duration, price_inr, capacity, category, thumbnail_url, is_published)
VALUES 
(
    'crs_1month',
    '1 Month Foundation Sadhana',
    '1-month-foundation',
    'Daily interactive morning practice on Google Meet. Master authentic Surya Namaskar, joint opening (Sukshma Vyayama), and introductory Pranayama breathwork.',
    '1 Month (20 Live Classes)',
    2000,
    50,
    'Live Morning Batch',
    '/images/classes/hatha.jpg',
    1
),
(
    'crs_3month',
    '3 Months Deep Transformation',
    '3-months-transformation',
    'Our most popular holistic reset. Deepen flexibility, correct posture, balance sleep cycles, alleviate anxiety, and experience guided Yoga Nidra deep relaxation.',
    '3 Months (60 Live Classes)',
    5000,
    50,
    'Live Morning Batch',
    '/images/classes/ashtanga.jpg',
    1
),
(
    'crs_6month',
    '6 Months Complete Yogic Living',
    '6-months-mastery',
    'Comprehensive Yogic lifestyle immersion. Master progressive Asana series, advanced Pranayama, daily routine synchronization, and lifetime emotional resilience.',
    '6 Months (120 Live Classes)',
    8000,
    50,
    'Live Morning Batch',
    '/images/classes/nidra.jpg',
    1
);

-- Default Settings
INSERT OR IGNORE INTO settings (key, value_json)
VALUES 
('general', '{"studio_name":"Bhuvan Maps Wellness","instructor":"Bhuvan H L","instructor_email":"socialeopvtltd@gmail.com","whatsapp":"+919901874290","currency":"INR","batch_time":"05:45 AM - 06:45 AM IST","meet_link":"https://meet.google.com/qmv-bhuvan-yoga"}'),
('payment', '{"gateway":"YouPI-PG","payee_vpa":"bhuvanhl2000@okaxis","payee_name":"BHUVAN H L","bank_name":"Canara Bank","bank_account":"17162010035300","bank_ifsc":"CNRB0011716","auto_verify_ocr":true}'),
('notifications', '{"whatsapp_confirmation":true,"email_receipts":true,"class_reminders":true,"reminder_lead_time_minutes":60}');

-- Default Blog Categories
INSERT OR IGNORE INTO blog_categories (id, name, slug, description, count)
VALUES
('cat_asana', 'Asana & Alignment', 'asana-alignment', 'Precision biomechanics, traditional Hatha postures, and spine health.', 2),
('cat_pranayama', 'Pranayama & Breath', 'pranayama-breath', 'Ancient yogic breathwork for nervous system regulation and mental clarity.', 1),
('cat_lifestyle', 'Yogic Living & Sleep', 'yogic-living', 'Circadian rhythms, holistic nutrition, and Yoga Nidra for restorative sleep.', 1);

-- Default Blog Posts
INSERT OR IGNORE INTO blog_posts (
    id, title, slug, excerpt, content, featured_image, author, category, tags, read_time, meta_title, meta_description, keywords, is_published
)
VALUES
(
    'post_01',
    'The Power of Brahma Muhurta: Why Practicing Yoga at 5:45 AM Transforms Your Day',
    'power-of-brahma-muhurta-morning-yoga',
    'Discover how the predawn hours between 4:00 AM and 6:00 AM create optimal synchronization between the nervous system and circadian rhythms.',
    'In traditional Indian Yogic science, the hours preceding sunrise are known as Brahma Muhurta (the creator’s hour). During this period, the atmosphere contains higher concentrations of nascent oxygen and ambient serenity. When we begin our practice at 5:45 AM IST, the mind is naturally calm, devoid of the daily sensory bombardment of notifications and work pressure.

### 1. Nervous System Regulation
Early morning movement activates the parasympathetic tone while gently elevating cortisol in its natural morning peak. This prevents daytime lethargy and reduces evening insomnia.

### 2. Spine Decompression
After 7-8 hours of horizontal rest, spinal discs are fully hydrated. Gentle Surya Namaskar and cat-cow transitions mobilize the synovial fluid, relieving lower back stiffness before you sit at a desk.

Join our live Google Meet batch every weekday at 5:45 AM IST to experience this transformation firsthand.',
    '/images/hero/hero_meditation.jpg',
    'Bhuvan H L',
    'Yogic Living & Sleep',
    'Morning Routine, Brahma Muhurta, Circadian Rhythm, Energy',
    '4 min read',
    'Why Morning Yoga at 5:45 AM Changes Everything | Bhuvan Maps Wellness',
    'Explore the scientific and yogic reasons to practice early morning yoga with Mysuru certified instructor Bhuvan H L.',
    'morning yoga, brahma muhurta, mysore yoga, online yoga classes',
    1
),
(
    'post_02',
    'Correcting Forward Head Posture & Desk Slump Through Classical Hatha Yoga',
    'correcting-forward-head-posture-hatha-yoga',
    'Modern desk work leads to chronic neck strain and rounded shoulders. Here are three restorative postures to realign your cervical spine.',
    'Prolonged smartphone and laptop usage forces the head forward by 2 to 3 inches, multiplying the effective weight on the cervical spine from 5 kg to upwards of 20 kg. Over months, this manifests as tension headaches, upper back burning, and shallow breathing.

### Posture 1: Bhujangasana (Gentle Cobra with Scapular Retraction)
By drawing the shoulders away from the ears and engaging the rhomboids, Bhujangasana strengthens the mid-thoracic extensors and gently opens the pectoralis minor.

### Posture 2: Setu Bandhasana (Supported Bridge Pose)
Bridge pose opens the hip flexors shortened by prolonged sitting while simultaneously expanding the chest cavity and encouraging diaphragmatic inhalation.

### Posture 3: Gomukhasana Arms
Reverses shoulder internal rotation and restores healthy mobility in the rotator cuff.

In our daily 5:45 AM classes, we incorporate targeted biomechanical corrections tailored to each practitioner.',
    '/images/classes/hatha.jpg',
    'Bhuvan H L',
    'Asana & Alignment',
    'Posture Correction, Hatha Yoga, Desk Health, Spine',
    '5 min read',
    'Fix Forward Head Posture with Classical Hatha Yoga | Bhuvan Maps Wellness',
    'Learn how classical Hatha yoga reverses tech neck and thoracic kyphosis with Bhuvan H L.',
    'posture correction yoga, tech neck, desk slump, hatha yoga mysuru',
    1
);

-- Default Automations
INSERT OR IGNORE INTO automations (id, trigger_event, action_type, config_json, is_active)
VALUES
(
    'auto_01',
    'registration_created',
    'send_whatsapp',
    '{"template":"welcome_pending","message":"Hari Om {{fullName}}! Your registration for {{planName}} has been received. Please share your payment UTR for instant verification."}',
    1
),
(
    'auto_02',
    'payment_verified',
    'send_meet_pass',
    '{"template":"meet_access_granted","include_meet_link":true,"whatsapp_group_invite":true}',
    1
),
(
    'auto_03',
    'class_reminder_1hr',
    'send_whatsapp',
    '{"template":"class_reminder","message":"Hari Om! Morning yoga starts in 60 minutes (5:45 AM IST). Prepare your mat and join: {{meetLink}}"}',
    1
);
