# Bhuvan Maps Wellness — LMS User Journeys & State Machines

**Document Version:** 1.0  
**Target Personas:** Prospective Visitor, Enrolled Student, Studio Administrator  

---

## 1. Persona 1: Prospective Student / Visitor

```mermaid
flowchart TD
    A[Visitor Lands on Website] --> B[Explores Discipline Cards & Classes]
    B --> C[Visits /portal/ or Clicks Class Video Preview]
    C --> D{Is Lesson Free Preview?}
    D -- Yes --> E[Watch Free Sample Lesson in Player]
    D -- No --> F[Prompt to Register & Choose Plan]
    F --> G[Submit Registration & Complete UPI/Payment]
    G --> H[Pending Status Screen]
```

1. **Discovery**: Explores the 6 core yogic disciplines on the public website (`/classes/`).
2. **Preview**: Accesses free preview lessons directly without paying, giving a taste of Bhuvan's authentic teaching style.
3. **Conversion**: Selects a 1-Month, 3-Month, or 6-Month Mysore package and registers with basic personal details.

---

## 2. Persona 2: Enrolled Student Journey

```mermaid
flowchart TD
    A[Student Receives Payment Verification] --> B[Visits /portal/#/login]
    B --> C[Inputs Email & Requests OTP]
    C --> D[Inputs 6-Digit Code]
    D --> E[Session Cookie Issued]
    E --> F[Dashboard Overview]
    F --> G{Select Action}
    G --> H[Continue Learning Previous Lesson]
    G --> I[Browse Programme Syllabus]
    G --> J[Join Daily Morning Google Meet Class]
    H --> K[Player Loads Video via Signed Token]
    K --> L[Watch Video & Auto-Save Position]
    L --> M[Passes 80% Threshold -> Marked Complete]
```

1. **Onboarding**: Payment is verified by admin; account is auto-provisioned.
2. **Access**: Student inputs email on `/portal/#/login`, receives code, and logs in.
3. **Daily Practice**: Student attends morning live class at 06:00 AM IST via Google Meet or studies on-demand recorded lessons.
4. **Resumption**: Progress updates automatically in the background every 10 seconds; returning to a lesson resumes seamlessly.

---

## 3. Persona 3: Studio Administrator Journey

```mermaid
flowchart TD
    A[Admin Logs in at /admin/] --> B[Navigates to LMS Curriculum #/curriculum]
    B --> C{Action Required}
    C --> D[Create or Edit Programme]
    C --> E[Add Module to Programme]
    C --> F[Create Lesson]
    C --> G[Upload MP4/WebM to R2 Storage]
    G --> H[Attach Video to Lesson]
    H --> I[Toggle Status to Live/Published]
    I --> J[Student Portal Instantly Reflects New Content]
```

1. **Curriculum Structuring**: Administrator designs programmes, modules, and lessons.
2. **Asset Ingestion**: Directly uploads master video recordings from the browser; binary magic bytes are verified before persisting to private R2 storage.
3. **Publication Control**: Draft content remains hidden until reviewed and marked `LIVE`.
