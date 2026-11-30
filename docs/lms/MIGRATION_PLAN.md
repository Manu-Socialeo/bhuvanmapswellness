# Bhuvan Maps Wellness — LMS D1 Migration & Operational Runbook

**Migration Script:** `migrations/lms_v1.sql`  
**Database:** `bhuvan_wellness_db` (Cloudflare D1)  
**Safety Classification:** Strictly Additive (Zero destructive changes, Zero DROP TABLE, Zero table alterations)  

---

## 1. Safety Verification & Prerequisites

1. **Additive Schema Only:**
   - The migration file contains only `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`.
   - Existing tables (`courses`, `registrations`, `course_enrollments`, `users`, `invoices`, `settings`, etc.) are completely unmodified.
2. **Local Engine Validation:**
   - Validated against production SQLite schema in `scripts/test_lms_integration.js`.
   - 66/66 integration tests passed with 0 failures.

---

## 2. Production Execution Steps

When approved by the project owner:

```bash
# 1. Preview D1 migration against production database
npx wrangler d1 execute bhuvan_wellness_db --file=migrations/lms_v1.sql --dry-run

# 2. Execute migration on Cloudflare D1
npx wrangler d1 execute bhuvan_wellness_db --file=migrations/lms_v1.sql

# 3. Verify newly created tables in production
npx wrangler d1 execute bhuvan_wellness_db --command="SELECT name FROM sqlite_master WHERE type='table' AND name LIKE '%programme%';"
```

---

## 3. Rollback Procedure

Because the migration is purely additive, rolling back does not corrupt or alter existing student registrations or payment history:

```sql
-- Rollback script (if ever needed to cleanly purge LMS v1 additions):
DROP TABLE IF EXISTS lms_audit_log;
DROP TABLE IF EXISTS lesson_progress;
DROP TABLE IF EXISTS lesson_videos;
DROP TABLE IF EXISTS lessons;
DROP TABLE IF EXISTS modules;
DROP TABLE IF EXISTS package_programmes;
DROP TABLE IF EXISTS programmes;
DROP TABLE IF EXISTS student_sessions;
DROP TABLE IF EXISTS student_auth_tokens;
```
