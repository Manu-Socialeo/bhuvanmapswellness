-- ====================================================================
-- Production Seed Data: Bhuvan Maps Wellness LMS & Courses
-- ====================================================================

-- 1. Courses (Membership Packages)
INSERT OR IGNORE INTO courses (id, title, slug, description, duration, price_inr, capacity, category, is_published)
VALUES
  ('course_1m', '1-Month Classical Mysore Yoga', '1-month-mysore', 'Daily Mysore morning practice and recorded foundational immersion.', '1 Month', 4500, 50, 'Live Morning Batch', 1),
  ('course_3m', '3-Month Transformation Package', '3-month-mysore', 'Complete access to all 6 disciplines, syllabus modules, and personalized alignment.', '3 Months', 12000, 50, 'Live Morning Batch', 1),
  ('course_6m', '6-Month Mastery Package', '6-month-mastery', 'Mastery level immersion with advanced pranayama, dhyana, and continuous teacher guidance.', '6 Months', 22000, 50, 'Live Morning Batch', 1);

-- 2. Programmes (Syllabus Curriculum)
INSERT OR IGNORE INTO programmes (id, title, slug, discipline, description, is_published, sort_order)
VALUES
  ('prog_mysore', 'Mysore Ashtanga Yoga', 'mysore-ashtanga-yoga', 'Mysore Ashtanga', 'Dynamic vinyasa, self-paced progression, breath synchronisation, and primary series postures.', 1, 1),
  ('prog_hatha', 'Hatha Yoga Foundations', 'hatha-yoga-foundations', 'Hatha Yoga', 'Classical alignment, steady posture holds, nervous system restoration, and musculoskeletal balance.', 1, 2),
  ('prog_pranayama', 'Pranayama & Yogic Breathwork', 'pranayama-breathwork', 'Pranayama', 'Ancient yogic breath control, vital energy expansion, lung capacity development, and nadis purification.', 1, 3),
  ('prog_nidra', 'Yoga Nidra & Deep Restoration', 'yoga-nidra-restoration', 'Yoga Nidra', 'Guided systemic body relaxation, subconscious renewal, deep meditative reset, and psychic sleep.', 1, 4);

-- 3. Package Programmes Junction
INSERT OR IGNORE INTO package_programmes (course_id, programme_id)
VALUES
  ('course_1m', 'prog_mysore'),
  ('course_1m', 'prog_hatha'),
  ('course_3m', 'prog_mysore'),
  ('course_3m', 'prog_hatha'),
  ('course_3m', 'prog_pranayama'),
  ('course_3m', 'prog_nidra'),
  ('course_6m', 'prog_mysore'),
  ('course_6m', 'prog_hatha'),
  ('course_6m', 'prog_pranayama'),
  ('course_6m', 'prog_nidra');

-- 4. Modules
INSERT OR IGNORE INTO modules (id, programme_id, title, description, sort_order, is_published)
VALUES
  ('mod_mysore_1', 'prog_mysore', 'Module 1: Foundations of Mysore Practice', 'Breath-movement synchronisation (Vinyasa Krama) and sacred focus points (Drishti).', 1, 1),
  ('mod_hatha_1', 'prog_hatha', 'Module 1: Postural Alignment & Steady Stance', 'Classical Tadasana, standing trikonas, and restorative grounding postures.', 1, 1),
  ('mod_pranayama_1', 'prog_pranayama', 'Module 1: The Sacred Science of Breath', 'Diaphragmatic breathing mechanics and purifying Nadi Shodhana.', 1, 1),
  ('mod_nidra_1', 'prog_nidra', 'Module 1: Deep Conscious Relaxation', 'Sankalpa intention setting and systematic body rotation.', 1, 1);

-- 5. Lessons
INSERT OR IGNORE INTO lessons (id, module_id, title, description, duration_seconds, sort_order, is_published, is_free_preview)
VALUES
  ('les_mysore_intro', 'mod_mysore_1', 'Introduction to Mysore Practice & Breath Rhythm', 'Understanding the Mysore tradition, opening invocation, and foundational ujjayi breathing.', 1200, 1, 1, 1),
  ('les_mysore_surya', 'mod_mysore_1', 'Surya Namaskar A & B Alignment Mastery', 'Step-by-step breakdown of Sun Salutations with anatomical precision.', 1200, 2, 1, 0),
  ('les_hatha_intro', 'mod_hatha_1', 'Tadasana to Trikonasana Alignment', 'Building a rooted foundation through essential standing asanas.', 1200, 1, 1, 1),
  ('les_hatha_seated', 'mod_hatha_1', 'Paschimottanasana & Forward Folds', 'Calming the sympathetic nervous system with steady seated folds.', 1200, 2, 1, 0),
  ('les_pranayama_intro', 'mod_pranayama_1', 'Nadi Shodhana & Breath Centering', 'Alternate nostril purification for mental clarity and hemispheric balance.', 1200, 1, 1, 1),
  ('les_nidra_intro', 'mod_nidra_1', 'Sankalpa & Guided Full Body Rotation', 'A 20-minute restorative psychic sleep session for physical renewal.', 1200, 1, 1, 1);

-- 6. Attach Ready Backblaze B2 Video Assets to Preview Lessons
INSERT OR IGNORE INTO lesson_videos (id, lesson_id, r2_object_key, original_filename, mime_type, file_size_bytes, duration_seconds, status)
VALUES
  ('lv_mysore_01', 'les_mysore_intro', 'lms/videos/stream_test.mp4', 'mysore_intro.mp4', 'video/mp4', 47, 1200, 'ready'),
  ('lv_hatha_01', 'les_hatha_intro', 'lms/videos/stream_test.mp4', 'hatha_intro.mp4', 'video/mp4', 47, 1200, 'ready'),
  ('lv_pranayama_01', 'les_pranayama_intro', 'lms/videos/stream_test.mp4', 'pranayama_intro.mp4', 'video/mp4', 47, 1200, 'ready'),
  ('lv_nidra_01', 'les_nidra_intro', 'lms/videos/stream_test.mp4', 'nidra_intro.mp4', 'video/mp4', 47, 1200, 'ready');

-- 7. Seed Admin & Owner User Accounts
INSERT OR IGNORE INTO admin_users (id, email, password_hash, full_name, role)
VALUES
  ('usr_admin_bhuvan', 'bhuvanyoga@bhuvanmapswellness.com', '1e260372fe496587c6742a7a4c7a65979bb95574f762287cf8f473859664ec64', 'Bhuvan H L', 'superadmin'),
  ('usr_admin_social', 'socialeopvtltd@gmail.com', '1e260372fe496587c6742a7a4c7a65979bb95574f762287cf8f473859664ec64', 'Bhuvan Studio Admin', 'superadmin');

INSERT OR IGNORE INTO users (id, email, full_name, whatsapp, role)
VALUES
  ('usr_social_owner', 'socialeopvtltd@gmail.com', 'Bhuvan H L', '+916364215251', 'member'),
  ('usr_bhuvan_owner', 'bhuvanyoga@bhuvanmapswellness.com', 'Bhuvan H L', '+916364215251', 'member');

-- 8. Active Course Enrollments for Studio Owner
INSERT OR IGNORE INTO course_enrollments (id, course_id, student_id, student_email, plan_amount, status)
VALUES
  ('enr_social_1m', 'course_1m', NULL, 'socialeopvtltd@gmail.com', 4500, 'active'),
  ('enr_social_3m', 'course_3m', NULL, 'socialeopvtltd@gmail.com', 12000, 'active'),
  ('enr_social_6m', 'course_6m', NULL, 'socialeopvtltd@gmail.com', 22000, 'active'),
  ('enr_bhuvan_1m', 'course_1m', NULL, 'bhuvanyoga@bhuvanmapswellness.com', 4500, 'active'),
  ('enr_bhuvan_3m', 'course_3m', NULL, 'bhuvanyoga@bhuvanmapswellness.com', 12000, 'active'),
  ('enr_bhuvan_6m', 'course_6m', NULL, 'bhuvanyoga@bhuvanmapswellness.com', 22000, 'active');
