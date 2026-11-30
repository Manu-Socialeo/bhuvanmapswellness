# Bhuvan Maps Wellness — LMS API Contracts Specification

**Document Version:** 1.0  
**Target Environment:** Cloudflare Pages Functions  
**Authentication:** HttpOnly SameSite=Strict Session Cookies (`student_session`, `admin_token`)  
**Security Headers:** Programmatic `X-Requested-With` CSRF verification, rate limiting, and strict input validation  

---

## 1. Student Authentication Endpoints (`/api/student/auth`)

### 1.1 Request One-Time Password (OTP)
- **Method:** `POST`
- **Path:** `/api/student/auth?action=request-otp`
- **Headers:** `Content-Type: application/json`, `X-Requested-With: XMLHttpRequest`
- **Request Body:**
  ```json
  {
    "email": "student@example.com"
  }
  ```
- **Responses:**
  - `200 OK` (Always returns generic message for privacy/anti-enumeration):
    ```json
    {
      "success": true,
      "message": "If this email is registered, an OTP has been sent. Check your inbox.",
      "dev_otp": "123456" // Emitted in non-production environments only
    }
    ```
  - `400 Bad Request`: Invalid or malformed email.
  - `429 Too Many Requests`: Exceeded 5 requests per 15 minutes.
  - `503 Service Unavailable`: Email delivery unconfigured in production.

---

### 1.2 Verify One-Time Password & Establish Session
- **Method:** `POST`
- **Path:** `/api/student/auth?action=verify-otp`
- **Headers:** `Content-Type: application/json`, `X-Requested-With: XMLHttpRequest`
- **Request Body:**
  ```json
  {
    "email": "student@example.com",
    "otp": "123456"
  }
  ```
- **Responses:**
  - `200 OK` (Sets `Set-Cookie: student_session=...; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800`):
    ```json
    {
      "success": true,
      "message": "Signed in successfully.",
      "user": {
        "id": "usr_...",
        "email": "student@example.com",
        "full_name": "Aarav Sharma",
        "role": "member"
      }
    }
    ```
  - `401 Unauthorized`: Invalid or expired OTP code.
  - `429 Too Many Requests`: Exceeded 10 verify attempts per 15 minutes.

---

### 1.3 Get Current Authenticated Profile
- **Method:** `GET`
- **Path:** `/api/student/auth?action=me`
- **Headers:** `Cookie: student_session=...`
- **Responses:**
  - `200 OK`:
    ```json
    {
      "authenticated": true,
      "user": {
        "id": "usr_...",
        "email": "student@example.com",
        "full_name": "Aarav Sharma",
        "whatsapp": "+919876543210",
        "role": "member",
        "created_at": "2026-11-30T10:00:00Z"
      }
    }
    ```
  - `401 Unauthorized`: `{ "authenticated": false, "error": "Not authenticated" }`

---

### 1.4 Student Logout
- **Method:** `POST`
- **Path:** `/api/student/auth?action=logout`
- **Headers:** `Cookie: student_session=...`, `X-Requested-With: XMLHttpRequest`
- **Responses:**
  - `200 OK` (Sets `Set-Cookie: student_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`):
    ```json
    {
      "success": true,
      "message": "Signed out."
    }
    ```

---

## 2. Student Learning & Dashboard Endpoints

### 2.1 Student Dashboard Overview
- **Method:** `GET`
- **Path:** `/api/student/dashboard`
- **Headers:** `Cookie: student_session=...`
- **Response:** `200 OK`
  ```json
  {
    "success": true,
    "user": { "id": "usr_...", "full_name": "Aarav Sharma" },
    "programmes": [
      {
        "id": "prg_...",
        "title": "Hatha Yoga Foundational Immersion",
        "slug": "hatha-foundations",
        "progress_percent": 45,
        "total_lessons": 20,
        "completed_lessons": 9
      }
    ],
    "last_watched": {
      "lesson_id": "les_...",
      "title": "Surya Namaskar A Detailed Breakdown",
      "watch_position_seconds": 480
    },
    "upcoming_class": {
      "title": "Daily Mysore Classical Practice",
      "starts_at": "06:00 AM IST",
      "meet_link": "https://meet.google.com/..."
    }
  }
  ```

---

### 2.2 Student Programme Syllabus by Slug
- **Method:** `GET`
- **Path:** `/api/student/programmes?slug=<slug>`
- **Headers:** `Cookie: student_session=...`
- **Response:** `200 OK`
  ```json
  {
    "success": true,
    "programme": {
      "id": "prg_...",
      "title": "Hatha Yoga Foundational Immersion",
      "slug": "hatha-foundations",
      "modules": [
        {
          "id": "mod_...",
          "title": "Module 1: Foundations",
          "lessons": [
            {
              "id": "les_...",
              "title": "Lesson 1: Surya Namaskar A",
              "duration_seconds": 1200,
              "is_free_preview": false,
              "has_video": true,
              "status": "in_progress",
              "watch_position_seconds": 480,
              "is_completed": false
            }
          ]
        }
      ]
    }
  }
  ```

---

### 2.3 Mint Lesson Video Token
- **Method:** `GET`
- **Path:** `/api/student/video-token?lesson_id=<id>`
- **Headers:** `Cookie: student_session=...`
- **Responses:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "playback_url": "/api/secure-video?lesson_id=...&user_id=...&expires=...&token=...",
      "expires_at": 1795999999
    }
    ```
  - `401 Unauthorized`: Session missing or expired.
  - `403 Forbidden`: Student not enrolled in programme and lesson is not free preview.
  - `404 Not Found`: No ready video attached to lesson.

---

### 2.4 Save Learning Progress & Completion
- **Method:** `POST`
- **Path:** `/api/student/progress?action=save`
- **Headers:** `Cookie: student_session=...`, `X-Requested-With: XMLHttpRequest`
- **Request Body:**
  ```json
  {
    "lesson_id": "les_...",
    "position_seconds": 480,
    "percent": 40.0
  }
  ```
- **Responses:**
  - `200 OK`:
    ```json
    {
      "success": true,
      "message": "Progress saved.",
      "is_completed": false
    }
    ```
  - Note: If `percent >= 80.0` or `action=complete` is used, `is_completed` automatically transitions to `true`.

---

## 3. Admin Curriculum & Asset Management Endpoints

All admin endpoints require an active `admin_token` JWT cookie or `Authorization: Bearer <token>` carrying `admin` or `superadmin` role.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/programmes` | List all programmes with package linkages |
| `POST` | `/api/admin/programmes` | Create programme with validated discipline and package IDs |
| `PUT` | `/api/admin/programmes` | Update programme metadata and publication state |
| `DELETE` | `/api/admin/programmes?id=X` | Cascade delete programme |
| `GET` | `/api/admin/modules?programme_id=X` | List modules for programme |
| `POST` | `/api/admin/modules` | Create module |
| `PUT` | `/api/admin/modules` | Update module sort order and publishing state |
| `DELETE` | `/api/admin/modules?id=X` | Delete module |
| `GET` | `/api/admin/lessons?module_id=X` | List lessons with video status |
| `POST` | `/api/admin/lessons` | Create lesson (optionally with preview flag) |
| `PUT` | `/api/admin/lessons` | Update lesson details |
| `DELETE` | `/api/admin/lessons?id=X` | Delete lesson |
| `POST` | `/api/admin/upload` | Stream multipart video upload directly to private R2 |
| `POST` | `/api/admin/videos?action=attach` | Attach validated R2 key to lesson |
