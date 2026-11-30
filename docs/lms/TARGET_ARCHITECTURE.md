# Bhuvan Maps Wellness — LMS Target Architecture & Technical Blueprint

**Target Hosting:** Cloudflare Pages + Cloudflare Pages Functions  
**Edge Runtime:** Cloudflare V8 Isolates (`nodejs_compat` enabled)  
**Relational Storage:** Cloudflare D1 (SQLite)  
**Object Storage:** Cloudflare R2 (`bhuvan-wellness-storage`)  

---

## 1. High-Level Architecture Diagram

```text
                  +----------------------------------------------+
                  |               Public Internet                |
                  +----------------------------------------------+
                                         |
                                         v
                         Cloudflare Global Edge Network
                   (WAF, DDoS Shield, TLS 1.3, CSP, HSTS)
                                         |
         +-------------------------------+-------------------------------+
         |                               |                               |
         v                               v                               v
  Public Website                  Student Portal                  Admin Portal
  (/, /classes, /blogs)           (/portal/)                      (/admin/)
         |                               |                               |
         +-------------------------------+-------------------------------+
                                         |
                                         v
                            Cloudflare Pages Functions
                         (functions/api/_middleware.js)
                         - Strict CORS Origin Whitelist
                         - X-Requested-With CSRF Verification
                         - Sliding-Window Rate Limiting
                         - Security Headers Injection
                                         |
            +----------------------------+----------------------------+
            |                                                         |
            v                                                         v
   Admin Backend APIs                                        Student Backend APIs
   - /api/admin/programmes                                   - /api/student/auth
   - /api/admin/modules                                      - /api/student/dashboard
   - /api/admin/lessons                                      - /api/student/programmes
   - /api/admin/videos                                       - /api/student/progress
   - /api/admin/upload                                       - /api/student/video-token
   - /api/admin/payments                                     - /api/student/live-sessions
            |                                                         |
            +----------------------------+----------------------------+
                                         |
                                         v
                               Cloudflare D1 Database
                               (`bhuvan_wellness_db`)
         - users (identity)                  - courses (membership packages)
         - course_enrollments (access)       - package_programmes (bridge)
         - programmes (syllabi)              - modules (sections)
         - lessons (classes)                 - lesson_videos (R2 metadata)
         - lesson_progress (watch %)         - student_sessions (auth)
         - student_auth_tokens (OTP)         - lms_audit_log (compliance)
                                         |
                                         v
                            Cloudflare R2 Object Storage
                             (`bhuvan-wellness-storage`)
                     - Private media assets: `lms/videos/*`
                     - Secure authenticated range-streaming: `/api/secure-video`
```

---

## 2. Security Defense in Depth

1. **Anti-Enumeration OTP Flow**:
   - Requesting an OTP for an unknown email returns a generic success message to prevent attacker email enumeration.
2. **Cryptographic Key Binding**:
   - Lesson playback URLs are signed with HMAC-SHA256 bound to `lesson_id:user_id:expires`.
   - Tampered tokens or tokens stolen by another user are rejected at the edge with HTTP 403.
3. **Double Verification on Stream**:
   - `/api/secure-video` validates that the requesting browser's `student_session` cookie belongs to the exact same user identity encoded in the HMAC token.
   - Enrolment status in D1 is verified live on every chunk request, ensuring immediate revocation if a membership is cancelled.
4. **Binary Magic Bytes File Validation**:
   - Uploading video assets via `/api/admin/upload` inspects the initial byte headers (`ftyp` for MP4/MOV, Matroska for WebM) to prevent executable web shells or malicious payloads from masquerading as video files.
