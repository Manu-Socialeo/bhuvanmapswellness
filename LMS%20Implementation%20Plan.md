# Bhuvan Maps Wellness --- LMS Implementation Plan

**Document type:** Master implementation brief for Antigravity\
**Project:** Bhuvan Maps Wellness\
**Primary goal:** Complete and integrate a secure, production-ready
Learning Management System (LMS) into the existing Bhuvan Maps Wellness
website and admin dashboard.\
**Working rule:** Inspect first, plan from evidence, implement in
controlled phases, test continuously, and preserve working
functionality.

------------------------------------------------------------------------

## 0. Instructions to Antigravity --- read this first

You are the engineering team responsible for completing the Bhuvan Maps
Wellness LMS inside the existing application.

This is an implementation brief, not permission to blindly rewrite the
project. The repository and the supplied current-state audit are the
source of truth. The audit is a read-only snapshot dated **2026-11-29**;
verify every important claim against the current repository and
deployment configuration before acting.

### Non-negotiable requirements

1.  **Do not rebuild the website or admin dashboard from scratch.**
    Extend the existing application.
2.  **Do not replace the existing Cloudflare architecture** unless a
    documented technical blocker makes it unavoidable and the project
    owner explicitly approves the change.
3.  Preserve existing public website pages, branding, registration,
    payment, admin authentication, student/enrollment management, Google
    Meet functionality, security headers, and working APIs.
4.  Use the existing Cloudflare Pages + Pages Functions + D1
    architecture. Integrate Cloudflare R2 for private video storage only
    after verifying the current account, bucket, binding and deployment
    setup.
5.  The student LMS and existing admin dashboard must use the same
    authoritative backend and database. Do not create a disconnected
    LMS, duplicate admin portal, duplicate student database, or parallel
    course catalogue.
6.  Never use browser `localStorage` as the source of truth for courses,
    lessons, videos, enrollments, publishing state, completion, or
    progress.
7.  Do not expose protected video object URLs, signing secrets,
    credentials, private bucket names where inappropriate, or
    unprotected lesson metadata.
8.  Do not claim a feature is complete because a UI exists. It is
    complete only when its frontend, backend, database, permissions,
    tests and relevant admin workflow work end to end.
9.  Do not claim DRM, encryption, or "download-proof" playback unless
    the implemented technology genuinely provides it. Signed URLs and
    access controls reduce casual unauthorised access; they do not
    prevent screen recording or every form of capture.
10. Do not make production database migrations, destructive changes,
    package upgrades, secret changes, or production deployments without
    a reviewed migration/deployment plan and an explicit approval gate.
11. Do not invent Bhuvan's programmes, course content, pricing,
    schedules, credentials, or training claims. Extract them from the
    existing website, repository, supplied content and verified admin
    records.
12. Keep the project owner informed in concise, plain language. Do not
    repeatedly ask for information already available in the repository,
    audit or supplied references.

### Definition of success

A student can discover a real Bhuvan programme on the public website,
register or log in, pay or be enrolled through the existing workflow,
see only the programme(s) they are entitled to access, watch protected
lessons, resume progress, complete lessons, join eligible live sessions,
and manage their profile.

An administrator can use the **existing admin dashboard** to manage
students, courses/programmes, modules, lessons, video assets,
publishing, enrolments, access, and learning reports. Admin changes must
be reflected in the student experience through the same backend.

------------------------------------------------------------------------

## 1. Project context and existing technical architecture

The supplied audit describes the following stack. Verify it against the
current repository before implementation:

  -----------------------------------------------------------------------
  Layer                               Existing / intended technology
  ----------------------------------- -----------------------------------
  Hosting                             Cloudflare Pages

  Edge runtime                        Cloudflare Pages Functions (V8
                                      isolates, `nodejs_compat`)

  Database                            Cloudflare D1 / SQLite
                                      (`bhuvan_wellness_db`)

  Object storage                      Cloudflare R2, intended binding
                                      `STORAGE`, bucket
                                      `bhuvan-wellness-storage`; binding
                                      was commented out in the audit

  Public frontend                     Standalone React 18/19, Babel
                                      transpilation, Tailwind CSS
                                      CDN/precompiled bundle

  Admin frontend                      Vanilla ES6+ SPA, Chart.js, Lucide
                                      icons, Web Crypto APIs

  Existing security                   HMAC-SHA256 JWT, HttpOnly
                                      SameSite=Strict cookies,
                                      timing-safe comparison,
                                      sliding-window IP rate limiter,
                                      in-memory CSRF tokens (verify
                                      suitability and limitations)
  -----------------------------------------------------------------------

**Important:** Do not assume that the audit's technology versions,
production row counts, Cloudflare configuration or security descriptions
remain current. Inspect package manifests, source, migrations,
`wrangler.toml`, Pages settings and test scripts.

### Existing capabilities reported by the audit

Reported as implemented and connected:

-   Admin course management CRUD. Current courses appear to represent
    membership plans such as 1-month, 3-month and 6-month packages.
-   Admin student/enrollment management, including
    pending/active/expired statuses and payment verification workflows.
-   Google Meet room integration and admin launch capability.
-   Admin authentication and security foundation.

Reported as implemented but not connected:

-   Secure video edge function at `functions/api/secure-video.js`.
-   `lms_videos` D1 schema and public `/api/videos` endpoint.
-   Other supporting infrastructure identified in the audit; verify each
    route and its consumers.

Reported as partially implemented or mock-only:

-   Student-facing video portal and lesson cards are static/public and
    use hardcoded data.
-   Video player uses public YouTube iframe URLs, including a
    placeholder/Rickroll ID.
-   Admin Video Vault writes to browser `localStorage` rather than a
    persistent backend.
-   `lms_videos.is_published` exists and public `/api/videos` reportedly
    filters published rows, but admin publishing controls are missing.
-   UPI intent/QR payment flow creates pending registrations, but
    automated payment reconciliation is not connected.
-   Hyperswitch endpoint is a simulated placeholder.
-   WhatsApp is currently link-based, not Meta WhatsApp Cloud API
    automation.

Reported as missing:

-   Student authentication/session.
-   Real student access gate tied to active enrolment.
-   Modules and lessons tables / curriculum hierarchy.
-   Admin lesson authoring.
-   Lesson completion records.
-   Learning progress and watch-time/resume support.
-   Daily drip / one-lesson-per-day rule.
-   Email notifications.

Reported as planned only:

-   R2 bucket binding and storage integration.
-   Secure upload workflow.

### Existing database elements reported

-   `courses`: currently membership/course pricing packages; 11 columns
    reported.
-   `course_enrollments`: student-to-course relationship; 7 columns
    reported.
-   `lms_videos`: video asset catalogue; 15 columns reported.
-   `modules`: not found.
-   `lessons`: not found.
-   `lesson_progress`: not found.

The audit reports 17 tables and 18 indexes overall. Validate the actual
schema and migration history. Do not assume a proposed table is absent
until checking every schema/migration file and live-safe configuration.

### Existing test results reported

The audit reports:

-   Security hardening suite: 110/110 passed.
-   Security audit suite: 71/71 passed.
-   Admin CMS integration suite: 78/78 passed.
-   Security headers audit: all passed.
-   Secrets scan: zero secrets detected.
-   Selected duplicated public files byte-identical.

Treat these as baseline results, not proof that new LMS features are
secure. Re-run the available suites before and after changes and add new
tests for every LMS capability.

### Audit caveats

The audit could not verify remote R2 bucket contents or live production
D1 row counts. Do not infer that production storage or database is empty
solely from local results. Verify through authorised Cloudflare
configuration and read-only checks first.

------------------------------------------------------------------------

## 2. Product and design direction

The project owner has supplied three design-reference images: a
**FLODE** reference and two **FitneSS** references (Fitness spelled with
a double "S" in the reference name). These will also be uploaded
directly to Antigravity.

### Design decisions

-   **FLODE is the primary visual and UX reference** for the overall
    LMS: layout, visual hierarchy, spacing, card treatment, typography,
    surfaces, image treatment, navigation and overall polish.
-   **FitneSS is a secondary reference** for training categories,
    category discovery, profile presentation and related interaction
    patterns.
-   The references are inspiration, not permission to copy proprietary
    artwork, logos, text, or exact assets. Recreate the design language
    with original Bhuvan Maps Wellness content and branding.
-   The public website already positions the offering around curated
    yogic disciplines for different journeys and lifestyles. A long
    screenshot showed six discipline cards, a "Which Discipline Fits You
    Best?" comparison section, FAQs, Mysore Classical Yoga positioning
    and a footer. The six card details were not reliably legible in the
    supplied long screenshot. Extract the exact names and descriptions
    from the repository and public site assets; do not guess.
-   Keep the Bhuvan identity and existing public website consistent. Do
    not invent a new brand palette if existing site tokens/styles
    establish one. If the FLODE reference differs, adapt the reference
    to Bhuvan's existing identity.
-   The interface must be calm, premium, accessible, responsive and easy
    for a first-time student. Avoid clutter, excessive metrics,
    unnecessary gamification, medical claims, and irrelevant
    health-tracking features.

### Required use of the "image to code" skill

Before designing or coding the student portal:

1.  Discover the installed skills available in this Antigravity
    environment.
2.  Identify the exact installed skill named **"image to code"** (or its
    documented equivalent).
3.  Read and follow its skill instructions and supporting files.
4.  Use it on the uploaded FLODE and FitneSS reference images.
5.  Produce a short design extraction: layout grid, spacing, typography
    hierarchy, colour tokens, card styles, navigation, image ratios,
    responsive behaviour, component patterns and interaction states.
6.  Map which patterns come from FLODE and which come from FitneSS.
7.  Convert the extracted design into reusable components and project
    design tokens.
8.  Validate the implemented UI against the reference images at desktop
    and mobile sizes.

Do not merely describe the images. Use the skill to create
implementation-ready components/styles. If the skill is unavailable,
report that fact and use the closest installed image/UI implementation
skill. Do not pretend it was used.

### Suggested student navigation

Validate this against the actual product content before finalising:

-   Overview
-   My Programmes / My Courses
-   Training Library
-   Live Sessions
-   My Progress
-   My Profile
-   Help / Support

Use labels that match Bhuvan's actual programme model. Do not add
redundant navigation.

### Suggested student dashboard content

Only include items that are supported by real data:

-   Welcome / student name.
-   Continue learning (last accessed lesson).
-   Enrolled programmes.
-   Next available lesson / daily unlock status, if drip learning is
    approved.
-   Upcoming live session, if a schedule exists.
-   Course progress.
-   Recently completed lessons.
-   Useful support link.

### Programme and content taxonomy

Use the existing six public discipline cards as the source for programme
discovery. Before creating the LMS taxonomy:

-   Extract the exact six discipline names, descriptions, imagery and
    CTA destinations from the public site/repository.
-   Identify whether each discipline is a sellable programme, a course,
    a category, a class format or merely a marketing description.
-   Map each item to the existing membership and enrolment model without
    assuming one membership equals one course.
-   Preserve existing membership plans and pricing semantics.
-   Do not create dummy programme names or sample student-facing content
    in production.

------------------------------------------------------------------------

## 3. Target architecture and core data model

### Architecture principle

One integrated product, one authoritative backend, one database, one
admin dashboard.

``` text
Public Bhuvan Website
        |
        +---- Programme discovery / registration / payment
        |
Shared student authentication + enrolment/access service
        |
        +----------------------------+
        |                            |
Student LMS Portal              Existing Admin Dashboard
        |                            |
        +-------------+--------------+
                      |
             Cloudflare Pages Functions
                      |
          +-----------+-----------+
          |                       |
       D1 Database             R2 Storage
          |                       |
  Users / enrolments       Private video objects
  Courses / modules        Upload and asset metadata
  Lessons / progress       Signed access / streaming
  Completion / schedules
```

### Data-model principles

Design the schema only after inspecting existing tables and foreign
keys. Prefer extending existing structures over duplicating them.

Potential entities (adapt names/columns to the existing schema):

-   `users` or existing student identity table.
-   `student_auth` / authentication credential or token records, if
    needed.
-   Existing `courses` or a clearly separated `programmes` entity,
    depending on the current meaning of `courses`.
-   Existing `course_enrollments`.
-   `modules` linked to a course/programme.
-   `lessons` linked to modules.
-   `lms_videos` linked to lessons (or a clear asset relation).
-   `lesson_progress` for watch position and playback progress.
-   `student_lesson_completions` for completion events/status.
-   `lesson_unlocks` or drip metadata if the approved release model
    needs it.
-   `live_sessions` only if current settings/registration tables cannot
    represent scheduled sessions cleanly.
-   `audit_logs` for important administrative and access-control events,
    if an adequate equivalent does not already exist.

Requirements:

-   Stable primary keys and appropriate foreign keys.
-   Enforced referential integrity.
-   Indexes for common student and admin queries.
-   Explicit status values and constraints.
-   Created/updated timestamps with consistent UTC storage.
-   Soft-delete/archive semantics where deleting historical learning
    records would be unsafe.
-   Idempotent migrations with a rollback/recovery plan where practical.
-   Never modify production schema directly from an agent without the
    migration approval gate.

### Membership plan versus learning course

The audit says `courses` currently stores membership packages (1, 3 and
6 months). Do not silently repurpose this table and break payment logic.

First decide and document the relationship between: - membership/package
purchased, - programme(s) included, - course curriculum, - student
enrolment, - access expiry.

If necessary, introduce a separate programme/course entity and a join
table connecting packages to programmes. Preserve old IDs and existing
API contracts unless a versioned migration is approved.

------------------------------------------------------------------------

## 4. Multi-agent operating model

Use multiple specialist agents where work can be parallelised safely.
First discover all installed agentic AI skills and tools; do not assume
names or availability.

### Required skill discovery

At the start of the task:

1.  Enumerate all pre-installed agentic skills.
2.  Read the skill descriptions and instructions.
3.  Select relevant skills for repository analysis, architecture,
    frontend, backend, database, Cloudflare, security, accessibility,
    testing, code review and deployment.
4.  Explicitly select and use **image to code** for the supplied design
    references.
5.  Create a skills-use register in the project docs listing skill name,
    purpose, phase used and output.
6.  If a useful skill is unavailable, record the limitation and use a
    documented alternative.

Do not waste time loading unrelated skills. Use only skills relevant to
the phase and task.

### Agent roles

Create or assign these specialist roles, using the actual agent system
available:

  --------------------------------------------------------------------------
  Agent                   Responsibility             Must not do
  ----------------------- -------------------------- -----------------------
  1\. Lead Architect /    Owns architecture, task    Must not allow agents
  Orchestrator            sequencing, contracts,     to make conflicting
                          decisions, integration and schema/API decisions
                          final sign-off             

  2\. Repository Auditor  Maps routes, components,   Must not modify
                          database, migrations,      application code during
                          build, tests and           baseline audit
                          duplicated assets          

  3\. Product / UX        Uses image-to-code skill;  Must not invent Bhuvan
  Designer                extracts FLODE/FitneSS     offerings
                          design system and user     
                          flows                      

  4\. Frontend Engineer   Builds student portal and  Must not use mock data
                          connects it to approved    as final implementation
                          API contracts              

  5\. Backend / API       Builds authentication,     Must not bypass central
  Engineer                enrolment checks,          authorisation
                          curriculum, progress and   
                          admin APIs                 

  6\. Database Engineer   Designs D1 schema,         Must not run production
                          migrations, constraints,   migrations without
                          indexes and data integrity approval

  7\. Video / Storage     Integrates R2, secure      Must not expose
  Engineer                upload, metadata, signed   permanent public object
                          access and player          URLs

  8\. Admin Integration   Extends the existing admin Must not create a
  Engineer                dashboard for              second admin portal
                          course/lesson/video        
                          authoring and reports      

  9\. Security Engineer   Threat model, auth review, Must not accept UI-only
                          access-control tests,      access control
                          upload validation and      
                          security regression        

  10\. QA / Automation    Unit, integration,         Must not mark untested
  Engineer                browser, accessibility,    behaviour as passed
                          regression and end-to-end  
                          tests                      

  11\. DevOps /           Local/staging/production   Must not deploy without
  Cloudflare Engineer     config, bindings, secrets, approval
                          deployment and rollback    

  12\. Independent Code   Reviews diffs,             Must not review only
  Reviewer                architecture, security,    the agent's own
                          performance and            unverified claims
                          maintainability            
  --------------------------------------------------------------------------

### Coordination rules

-   The Lead Architect owns shared contracts and the integration branch.
-   Agents may work in parallel only when their file ownership and
    dependencies do not conflict.
-   Before parallel implementation, agree API contracts, schema names,
    types, error formats and component boundaries.
-   Assign file ownership or isolated branches/worktrees where
    supported.
-   Do not let multiple agents edit the same schema, API route or
    central frontend entry point concurrently.
-   Merge in small increments and run tests after each integration.
-   The reviewer must inspect actual diffs, not summaries alone.
-   If Antigravity cannot create independent agents, simulate these
    roles as sequential specialist workstreams and record that
    limitation.
-   The orchestrator must resolve disagreements using repository
    evidence, security, compatibility and the project's stated
    requirements.

------------------------------------------------------------------------

## 5. Phase-by-phase implementation plan

Each phase must produce its listed deliverables and pass its exit gate
before the next dependent phase is considered complete. Independent
research/design tasks may run in parallel, but shared implementation
must follow approved contracts.

### Phase 0 --- Baseline inspection, skill discovery and safety

**Goal:** Understand the real repository and establish a safe baseline
before changing anything.

**Agents:** Lead Architect, Repository Auditor, Security Engineer, QA
Engineer, DevOps Engineer.

Tasks:

1.  Inspect the full repository tree, Git status, active branch, package
    manifests, build scripts, Cloudflare configuration, Pages Functions,
    public assets, React source, admin source, SQL schemas and migration
    files.
2.  Locate every LMS-related route, component, API, table, test, mock,
    localStorage usage and hardcoded video URL.
3.  Trace current registration → payment → admin verification →
    enrolment status → Google Meet access flow.
4.  Trace current admin login/session/RBAC/CSRF behaviour.
5.  Inspect `functions/api/secure-video.js` line by line; document its
    token claims, signing/verification, expiry, range support,
    authorisation checks, object-key handling, error handling and
    assumptions.
6.  Inspect `functions/api/videos.js`, `lms_videos`, the current player
    and admin Video Vault. Verify whether the route is public and what
    metadata it returns.
7.  Verify whether any student auth or LMS routes were added after the
    supplied audit.
8.  Discover all installed skills and use the relevant ones, especially
    image to code.
9.  Run existing test suites and record baseline results.
10. Identify duplicate public files and the process that keeps them
    synchronised.
11. Identify all environment variables/bindings by name only. Never
    print secret values.
12. Create a risk register and dependency map.

**Deliverables:** - `docs/lms/BASELINE_AUDIT.md` -
`docs/lms/ROUTE_AND_DATA_MAP.md` - `docs/lms/SECURITY_BASELINE.md` -
`docs/lms/SKILLS_REGISTER.md` - Baseline test report and risk register.

**Exit gate:** No application code changed. Repository status and
baseline tests documented. Every audit claim marked verified, disproven,
or still unverified.

### Phase 1 --- Product requirements, user journeys and design system

**Goal:** Convert the supplied references and actual Bhuvan offerings
into a buildable product specification.

**Agents:** Lead Architect, Product/UX Designer, Repository Auditor,
Frontend Engineer, QA Engineer.

Tasks:

1.  Run image to code on the uploaded FLODE and FitneSS reference
    images.
2.  Extract reusable visual rules and produce a design comparison
    showing which elements come from which reference.
3.  Inspect the actual public website source/content and extract the six
    discipline cards accurately, including names, descriptions, imagery
    and CTA links.
4.  Inspect the comparison table, FAQs, Mysore Classical Yoga content,
    membership/pricing information and contact/support information.
5.  Map actual disciplines to categories/programmes/courses. Flag
    ambiguous business rules instead of guessing.
6.  Define user journeys for visitor, prospective student, enrolled
    student, expired student, admin and content editor.
7.  Define responsive layouts for mobile, tablet and desktop.
8.  Define empty, loading, error, locked, expired, unpublished and
    completed states.
9.  Define accessibility requirements: keyboard navigation, focus
    visibility, semantic headings, contrast, form labels,
    captions/transcripts where available, reduced motion and touch
    target sizes.
10. Produce low-fidelity wireframes and component inventory before
    high-fidelity implementation.

**Deliverables:** - `docs/lms/PRODUCT_REQUIREMENTS.md` -
`docs/lms/USER_JOURNEYS.md` - `docs/lms/DESIGN_SYSTEM.md` -
`docs/lms/PROGRAMME_CATALOGUE.md` - Student/admin wireframes and
responsive component inventory.

**Exit gate:** All programme names and public claims are evidence-based.
FLODE/FitneSS design rules are documented. Open business decisions are
listed for owner approval.

### Phase 2 --- Architecture, data model and API contracts

**Goal:** Agree on a single integrated architecture before parallel
feature coding.

**Agents:** Lead Architect, Backend Engineer, Database Engineer,
Security Engineer, Admin Integration Engineer, QA Engineer.

Tasks:

1.  Decide how existing membership packages relate to programmes and
    curriculum without breaking current payment logic.
2.  Design the minimum D1 schema changes for modules, lessons, video
    assets, progress, completion and any approved drip rules.
3.  Decide student authentication architecture compatible with
    Cloudflare Pages Functions and existing users/registrations.
    Evaluate secure email OTP or magic-link flow; do not store plaintext
    passwords or invent weak authentication.
4.  Define session lifecycle, cookie properties, CSRF strategy, rate
    limits, expiry and logout/revocation.
5.  Define server-side enrolment and programme-access service used by
    every student-facing protected endpoint.
6.  Define API contracts for student auth, profile, dashboard,
    programmes, modules, lessons, playback authorisation, progress,
    completion, admin authoring, upload, publishing and reporting.
7.  Define pagination, validation, error response format, idempotency
    and audit events.
8.  Define video object key convention and storage lifecycle.
9.  Define UTC storage and local-time display rules. Do not assume UTC
    midnight equals the student's intended local unlock time.
10. Create migration and rollback plan, including preservation of
    existing course/payment records.

**Deliverables:** - `docs/lms/TARGET_ARCHITECTURE.md` -
`docs/lms/DATABASE_DESIGN.md` - `docs/lms/API_CONTRACTS.md` -
`docs/lms/AUTH_AND_ACCESS_MODEL.md` - `docs/lms/MIGRATION_PLAN.md` -
Architecture decision records for material choices.

**Exit gate:** Architect, database, backend, security and QA agents
approve the same schema and API contracts. Production migrations remain
unexecuted.

### Phase 3 --- Database foundation and student authentication

**Goal:** Establish reliable student identity and access control.

**Agents:** Database Engineer, Backend Engineer, Security Engineer, QA
Engineer. Frontend may prepare UI against the approved contract in
parallel.

Tasks:

1.  Implement reviewed D1 migrations in local/test environment first.
2.  Preserve existing student records, registrations, packages, payments
    and enrolments.
3.  Implement student login and account verification using the approved
    secure method.
4.  Implement session creation, secure cookies, logout, expiry and
    revocation.
5.  Add rate limiting and abuse protection to login/OTP endpoints.
6.  Implement CSRF protections appropriate to cookie-authenticated
    requests.
7.  Implement server-side role checks and student identity resolution.
8.  Implement a central enrolment entitlement function that checks
    active status, programme/package mapping, start/end dates and any
    restrictions.
9.  Ensure pending, expired, suspended or refunded access is handled
    according to documented policy.
10. Ensure student endpoints never trust a student ID supplied by the
    browser when the session identity is authoritative.
11. Add audit logging for sensitive authentication and entitlement
    changes.

**Deliverables:** Tested migrations, student auth APIs, session
handling, entitlement service and security tests.

**Exit gate:** A student can securely log in/out. Unauthenticated users
cannot access protected APIs. One student cannot read another student's
data by changing IDs. Existing admin authentication still works.

### Phase 4 --- Student portal UI

**Goal:** Build the student-facing experience using the approved
FLODE/FitneSS-inspired design.

**Agents:** UX Designer, Frontend Engineer, Backend Engineer,
Accessibility/QA Engineer, Code Reviewer.

Tasks:

1.  Build responsive student shell and navigation.
2.  Build overview dashboard using real API data.
3.  Build My Programmes / My Courses page with enrolled and access
    status.
4.  Build programme detail and curriculum views: modules, lessons,
    duration and locked/available/completed states.
5.  Build Training Library/category browsing from verified Bhuvan
    disciplines.
6.  Build student profile and settings.
7.  Build My Progress page.
8.  Build live-session area using existing Google Meet data and
    permissions.
9.  Build loading, empty, error, offline/timeout and expired-enrolment
    states.
10. Connect all screens to real APIs; keep fixtures only in isolated
    development tests.
11. Validate mobile-first usability and image-to-code visual fidelity.

**Deliverables:** Integrated responsive student portal, reusable design
components and UI tests.

**Exit gate:** No production screen depends on hardcoded
student/course/video data. Every displayed action works or is clearly
disabled with an explanation.

### Phase 5 --- Admin curriculum and video management

**Goal:** Extend the existing admin dashboard so Bhuvan can manage the
entire LMS from the dashboard already in use.

**Agents:** Admin Integration Engineer, Backend Engineer, Database
Engineer, Video Engineer, Security Engineer, QA Engineer.

Tasks:

1.  Extend the existing admin navigation and UI; do not create a second
    admin app.
2.  Preserve existing membership/course CRUD and payment workflows.
3.  Add curriculum management for programme/course → modules → lessons.
4.  Add lesson authoring fields such as title, description, order,
    duration, learning objectives, transcript/captions reference,
    thumbnail and publication state where relevant.
5.  Add video asset upload/attachment workflow.
6.  Add draft, preview, publish, unpublish and archive states.
7.  Add validation preventing publication of lessons without required
    content or valid video assets.
8.  Add reorder operations with safe ordering and concurrency handling.
9.  Add admin preview that does not accidentally expose draft assets to
    students.
10. Add audit trail for authoring, publishing and access changes.
11. Add admin filters/search and clear success/error feedback.

**Deliverables:** Persistent admin course/module/lesson/video CRUD and
publishing controls.

**Exit gate:** Admin changes persist in D1, survive reloads and appear
correctly in the student portal according to publication and enrolment
permissions. No LMS content management depends on localStorage.

### Phase 6 --- R2 storage, secure video upload and playback

**Goal:** Deliver protected video storage and playback with honest,
enforceable security guarantees.

**Agents:** Video/Storage Engineer, Backend Engineer, DevOps Engineer,
Security Engineer, Frontend Engineer, QA Engineer.

Tasks:

1.  Verify Cloudflare account configuration, R2 availability, bucket
    existence and current deployment environment through authorised
    access.
2.  Create or configure the R2 bucket only after approval. Enable the
    binding in the correct environment configuration; do not expose the
    bucket publicly.
3.  Implement secure upload workflow. Prefer short-lived, scoped upload
    authorisation or a controlled multipart upload approach compatible
    with Cloudflare limits.
4.  Validate file size, MIME/type, extension, object key, ownership,
    upload completion and metadata. Never trust client-provided object
    keys.
5.  Store private object keys and metadata in D1; never store public
    permanent video URLs as the access mechanism.
6.  Add cleanup for abandoned multipart uploads and orphaned objects.
7.  Review and harden existing `functions/api/secure-video.js`; do not
    assume it is production-ready merely because the audit calls it
    hardened.
8.  Verify token signing and validation, expiry, audience/purpose, user
    identity, lesson/video binding, enrolment, publication state, drip
    lock, object-key allow-listing and replay behaviour.
9.  Ensure every playback request checks current access. A previously
    issued token must not outlive the intended entitlement/revocation
    window.
10. Support byte-range requests correctly if the chosen streaming method
    requires it.
11. Connect the frontend player to the protected endpoint; remove public
    YouTube placeholder URLs from production lesson playback.
12. Use a suitable HTML5/HLS player based on actual encoded media
    format. Do not add HLS.js/Video.js unnecessarily if native playback
    is sufficient.
13. Decide whether Cloudflare Stream or another transcoding/CDN service
    is needed. R2 is object storage, not a complete video
    transcoding/DRM platform. Document costs, bandwidth and format
    implications before choosing.
14. Use captions/transcripts when supplied. Provide accessible player
    controls.
15. Document realistic protection limits: authenticated signed playback
    prevents casual public access and direct unapproved object
    retrieval, but cannot prevent screen recording or all capture. Do
    not label it DRM unless real DRM is deployed.

**Deliverables:** Private storage configuration, secure upload APIs,
video metadata APIs, playback authorisation, integrated player and
security test report.

**Exit gate:** Anonymous users and ineligible students cannot retrieve
protected video content or metadata. Eligible students can play their
lessons. Unpublished, expired and revoked access is denied. Range
playback works. No permanent public object URL is exposed.

### Phase 7 --- Learning progress, completion and lesson release rules

**Goal:** Make the LMS track actual learning rather than merely display
videos.

**Agents:** Backend Engineer, Database Engineer, Frontend Engineer,
Product/UX Designer, Security Engineer, QA Engineer.

Tasks:

1.  Persist last playback position and meaningful watch progress.
2.  Resume playback from the last saved position.
3.  Add a clear "Mark complete" action and define whether completion is
    manual, automatic or hybrid.
4.  Prevent duplicate completion events and make endpoints idempotent.
5.  Calculate lesson, module and programme completion from authoritative
    records.
6.  Show progress consistently in the student dashboard and admin
    reports.
7.  Handle replaying lessons without corrupting completion history.
8.  Define what happens when a course or lesson is edited after a
    student has started it.
9.  **Do not implement one-lesson-per-day automatically.** First confirm
    the business rule with the project owner and derive it from actual
    programme delivery.
10. If daily drip is approved, define the anchor date, timezone, release
    schedule, completion dependency, missed days, pauses, holidays,
    admin overrides and expiry behaviour.
11. Enforce unlock rules server-side in lesson metadata and video
    playback authorisation---not just by hiding buttons in the UI.

**Deliverables:** Progress APIs, completion APIs, resume behaviour,
dashboard indicators and (only if approved) drip scheduling.

**Exit gate:** Progress is accurate across devices/sessions, completion
is persisted and idempotent, and all release restrictions are enforced
server-side.

### Phase 8 --- Live classes, notifications and communication

**Goal:** Connect the existing live-class experience and add reliable
student communication.

**Agents:** Backend Engineer, Admin Integration Engineer, DevOps
Engineer, Security Engineer, QA Engineer.

Tasks:

1.  Preserve the existing official Google Meet room integration and
    existing admin controls.
2.  Define how live sessions are scheduled, who is eligible and how
    students see session times.
3.  Display live sessions only to eligible enrolled students.
4.  Use correct timezone handling and clear session status.
5.  Decide whether a fixed Meet room is sufficient or whether
    Calendar/Meet API automation is genuinely needed.
6.  Add email notifications using a Cloudflare-compatible provider only
    after choosing the provider and configuring secrets securely.
7.  Potential email events: account verification, enrolment activation,
    payment status, new lesson release, upcoming live session, course
    expiry and passwordless login link/OTP.
8.  Use templates, retries, delivery logs, rate limits and idempotency.
9.  WhatsApp automation is optional. Existing `wa.me` links are not an
    automated integration. Integrate Meta WhatsApp Business Cloud API
    only if approved and credentials/templates/consent are available.
10. Never send unsolicited marketing messages. Respect consent and
    opt-out requirements.

**Deliverables:** Live-session student/admin flow, notification provider
abstraction, templates, delivery logs and optional WhatsApp integration
plan.

**Exit gate:** Correct recipients receive the correct message once,
failures are observable, and no student sees a session they are not
entitled to attend.

### Phase 9 --- Admin reporting and operational controls

**Goal:** Give Bhuvan visibility and control without overwhelming the
admin interface.

**Agents:** Admin Integration Engineer, Backend Engineer, UX Designer,
QA Engineer.

Tasks:

1.  Show enrolled students by programme and status.
2.  Show lesson/module completion and course progress.
3.  Show last activity and playback progress where appropriate.
4.  Show unpublished/draft content and upload/publishing failures.
5.  Show upcoming live sessions.
6.  Add filters and exports only where genuinely useful.
7.  Keep sensitive student data access restricted by role.
8.  Ensure all metrics are computed from real records, not frontend
    estimates or mock counters.
9.  Add clear operational states for expired/pending/suspended
    enrolments.
10. Preserve current GST invoice and payment-management functionality.

**Deliverables:** Integrated admin LMS views and reports.

**Exit gate:** Admin data matches database records and student-visible
state. Role restrictions and audit logs work.

### Phase 10 --- Full security, quality, performance and regression validation

**Goal:** Verify the whole system before production.

**Agents:** QA Engineer, Security Engineer, Independent Code Reviewer,
DevOps Engineer, all implementation agents for fixes.

Required test categories:

**Authentication and authorisation** - Anonymous access denied for
protected endpoints. - Student A cannot access Student B's records. -
Expired, pending, suspended and refunded enrolments follow the approved
policy. - Admin endpoints reject student sessions. - Student endpoints
reject admin-only actions unless explicitly permitted. - CSRF, cookie
flags, session expiry, logout and rate limits are tested.

**Video security** - Direct R2 object access is denied. -
Invalid/expired/tampered tokens are rejected. - A token for one lesson
cannot access another lesson. - Unpublished lessons cannot be played. -
Revoked/expired enrolment cannot continue to access protected content
beyond the documented revocation window. - Object-key traversal and
arbitrary-key requests are rejected. - Range requests do not bypass
authorisation. - Upload validation and oversized/malicious files are
rejected. - No secret or private URL appears in browser bundles, logs or
API responses.

**Data integrity** - Course/module/lesson relationships enforce foreign
keys. - Deleting/archiving a course does not silently destroy payment or
enrolment history. - Duplicate completion/progress events are handled
safely. - Migrations are repeatable or safely guarded. - Existing data
remains intact.

**Functional end-to-end** - Public programme discovery → registration →
payment status → admin verification → active enrolment → student login →
course access → lesson playback → progress save → completion → admin
report. - Admin creates a module and lesson → uploads/attaches video →
publishes → eligible student sees it. - Admin unpublishes a lesson →
student access is denied. - Live session visibility follows enrolment
rules. - Student logout and session expiry behave correctly.

**UX and compatibility** - Desktop, tablet and mobile layouts. -
Keyboard-only navigation and visible focus. - Accessible forms, labels
and player controls. - Loading, empty, error, locked and expired
states. - Performance on realistic mobile connections. - Existing public
website and admin regression tests.

Re-run all existing suites reported in the audit and record exact
current results. Add new suites for the LMS. Do not claim "all passed"
if any suite was skipped or not executable.

**Deliverables:** Test matrix, security report, accessibility report,
performance notes, regression report and independent code review.

**Exit gate:** No unresolved critical/high severity security issue; all
critical end-to-end journeys pass; existing functionality remains
intact.

### Phase 11 --- Staging, production rollout and rollback

**Goal:** Deploy safely without disrupting the existing website.

**Agents:** DevOps Engineer, Lead Architect, QA Engineer, Security
Engineer, Database Engineer.

Tasks:

1.  Confirm production and staging environments and their separate D1/R2
    bindings.
2.  Confirm secrets are configured through Cloudflare secret management;
    never commit them.
3.  Back up/export relevant data and verify restoration procedure.
4.  Apply reviewed migrations to staging first.
5.  Deploy staging Pages Functions and frontend.
6.  Run smoke tests and the full critical end-to-end suite on staging.
7.  Obtain explicit project-owner approval before production
    migration/deployment.
8.  Apply production migrations in the reviewed order.
9.  Deploy using the safest available Cloudflare Pages workflow.
10. Verify login, admin, enrolment, payments, live classes, video
    playback, progress and existing public pages.
11. Monitor errors, latency, storage, database usage and failed
    notifications.
12. Keep a rollback plan for application deployment and a separate data
    recovery plan. Never assume reverting code automatically reverses a
    database migration.
13. Document final environment bindings and operational procedures
    without exposing secrets.

**Deliverables:** Staging sign-off, production release record, rollback
plan, smoke-test report and operations runbook.

**Exit gate:** Production checks pass and the project owner approves
release.

------------------------------------------------------------------------

## 6. API and integration expectations

The exact route names must follow the repository's existing conventions.
The following are logical API capabilities, not instructions to create
duplicate routes if equivalent endpoints already exist.

### Student-facing capabilities

-   Student registration / verification / login / logout / session.
-   Student profile read/update.
-   Student dashboard summary.
-   Enrolled programmes/courses.
-   Curriculum modules and lessons.
-   Lesson detail with safe metadata.
-   Playback authorisation / secure streaming.
-   Progress update / resume position.
-   Lesson completion.
-   Live sessions available to the student.
-   Support/help resources.

### Admin capabilities

-   Course/programme CRUD or existing equivalent.
-   Module CRUD and ordering.
-   Lesson CRUD and ordering.
-   Video upload authorisation and upload completion.
-   Video asset metadata management.
-   Publish/unpublish/archive.
-   Student enrolment and access management.
-   Progress and completion reporting.
-   Live session management where needed.
-   Audit logs.

### Integration contract rules

-   One canonical D1 record for each entity.
-   Validate all input at the edge/server.
-   Authorise every protected request server-side.
-   Return only fields needed by the current user.
-   Use consistent status codes and structured error responses.
-   Avoid leaking whether another student's account exists.
-   Use pagination for lists.
-   Make retries safe with idempotency where appropriate.
-   Log security-relevant events without logging tokens, secrets or
    sensitive personal data.
-   Never trust frontend-only role flags or access checks.

------------------------------------------------------------------------

## 7. Video protection --- specific engineering requirements

The audit says the current player uses public YouTube iframe URLs and
that the existing secure-video function is not connected to the
frontend. Therefore, **the current student video experience must not be
described as securely protected** until the implementation is verified.

### Required target behaviour

1.  Admin uploads a video through an authenticated admin workflow.
2.  The server authorises the upload and creates a safe, unique object
    key.
3.  The video is stored privately in R2 (or an explicitly approved video
    platform).
4.  D1 stores metadata and the relationship between asset, lesson and
    course.
5.  Admin reviews and publishes the lesson.
6.  Student opens the lesson.
7.  Server verifies session, active entitlement, publication and release
    status.
8.  Server issues short-lived playback authorisation or securely
    proxies/streams the object.
9.  Player requests only the authorised lesson asset.
10. Progress is periodically persisted and completion is recorded
    according to policy.

### Explicitly prohibited

-   Public R2 bucket for protected course videos.
-   Permanent public video URLs embedded in HTML or JavaScript.
-   Hardcoded public YouTube IDs as production lesson content.
-   Trusting a lesson ID or student ID from the browser without
    server-side checks.
-   A "Protected Stream" badge without actual protection.
-   Treating disabled right-click or hidden download buttons as video
    security.
-   Claiming that browser playback prevents screen recording.

### Architecture decision required

Evaluate whether R2 direct signed access, Worker-mediated byte-range
streaming, Cloudflare Stream, or another managed video service is the
best fit. Compare security, transcoding, adaptive bitrate, playback
compatibility, bandwidth/egress, storage cost, implementation effort and
operational complexity. Recommend one approach with evidence and obtain
approval before introducing a paid service or material architecture
change.

------------------------------------------------------------------------

## 8. Product rules that require explicit confirmation

Do not block repository inspection or safe groundwork while these are
being clarified. Record them as decisions and use conservative defaults
only in local development.

1.  **Daily lesson release:** Is it exactly one lesson per day, one
    after completion, or a scheduled programme? What timezone should
    govern it? Is it required for every programme?
2.  **Completion rule:** Does a student manually mark complete, must
    they watch a percentage, or both?
3.  **Access model:** Does a 1/3/6-month membership grant access to all
    disciplines, selected programmes, or a specific course?
4.  **Expiry:** When access expires, can students see their previous
    progress and course titles, but not play lessons?
5.  **Live classes:** Is the current shared Google Meet room the
    intended permanent model?
6.  **Notifications:** Which email provider and sender domain are
    approved? Is automated WhatsApp required now or later?
7.  **Video platform:** Is R2-only storage acceptable, or is a managed
    streaming/transcoding service preferred if cost and protection
    justify it?
8.  **Student identity:** Is email verification available for every
    student, or must phone/WhatsApp-based verification be supported?

Do not invent answers. Prepare a short decision list for the project
owner.

------------------------------------------------------------------------

## 9. Definition of Done

A feature is **DONE** only when all applicable criteria are met:

-   [ ] Requirements and acceptance criteria documented.
-   [ ] UI matches the approved design system and works responsively.
-   [ ] Backend endpoint exists and validates input.
-   [ ] Database persistence and constraints work.
-   [ ] Server-side authentication and authorisation work.
-   [ ] Admin workflow is integrated where applicable.
-   [ ] Student workflow is integrated where applicable.
-   [ ] Loading, empty, error and restricted states are handled.
-   [ ] Unit tests pass.
-   [ ] Integration tests pass.
-   [ ] End-to-end tests pass.
-   [ ] Security review passes.
-   [ ] Accessibility review is complete.
-   [ ] Existing regression suites pass.
-   [ ] Documentation and operational notes are updated.
-   [ ] Independent reviewer approves the change.

A visual mockup, hardcoded sample, localStorage entry, unconnected API,
or untested route is **NOT DONE**.

------------------------------------------------------------------------

## 10. Progress tracking and reporting

Maintain a live implementation tracker in the repository. If the project
owner specifically requires this single Markdown file to remain the only
new planning document, keep the tracker as a clearly updated section in
this file instead of creating a separate tracker file.

For every task, record:

-   Phase and task ID.
-   Owner agent.
-   Status: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `IN_REVIEW`,
    `PASSED`, or `FAILED`.
-   Files changed.
-   Tests run and exact result.
-   Dependencies.
-   Blockers and decisions needed.
-   Evidence links, commit IDs or test output references.

### Required progress report format

At the end of every work session, report:

1.  What was inspected.
2.  What was changed.
3.  What now works end to end.
4.  What is still incomplete.
5.  Tests run and exact pass/fail counts.
6.  Security findings.
7.  Files and migrations changed.
8.  Decisions needed from the project owner.
9.  The next three concrete tasks.

Never report a task as complete based only on code generation. Verify
the running application and test the relevant user journey.

------------------------------------------------------------------------

## 11. First execution instruction

Begin with **Phase 0 only**.

-   Discover and inspect the installed skills.
-   Read the supplied audit and uploaded FLODE/FitneSS references.
-   Inspect the actual repository and deployment configuration.
-   Trace the current admin, student, payment, enrolment, Google Meet
    and video flows.
-   Run the existing tests without modifying application code.
-   Produce the baseline audit, route/data map, security baseline, skill
    register, risk register and decision list.

Then present the Phase 0 findings and a proposed Phase 1 plan. Do not
begin schema changes, package installation, application-code edits,
production migrations or deployments until the baseline has been
reviewed and the project owner has approved the implementation
direction.

After Phase 0 approval, execute the remaining phases in order,
parallelising independent work where safe. Keep the Lead Architect
responsible for integration and ensure each phase passes its exit gate.

**Final instruction:** Build a coherent, maintainable, secure Bhuvan
Maps Wellness learning platform---not a collection of disconnected
pages. The existing website, admin dashboard, registrations, payments,
enrolments, live classes, video storage and student learning experience
must operate as one integrated product.
