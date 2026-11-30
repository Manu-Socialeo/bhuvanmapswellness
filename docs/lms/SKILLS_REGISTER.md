# Agent Skills Register: Bhuvan Maps Wellness LMS

**Document Version:** 1.0  
**Audit Date:** November 29, 2026  
**Project:** Bhuvan Maps Wellness Platform  
**Purpose:** Enumerate and register agentic AI skills discovered in the environment, documenting their specific role, phase usage, and expected outputs.

---

## 1. Discovered Skills Overview

A systematic discovery of pre-installed skills in `C:\Users\manpr\.gemini\config\skills` identified 1,178 total available skill packages. From these, 10 primary specialist skills have been selected and mapped to the LMS implementation phases.

| Skill Name / Folder | Primary Capability | Assigned Phase | Target Deliverable / Output |
|:---|:---|:---|:---|
| **`image-to-code-skill`** | Deep visual reference analysis, section extraction, bento layouts, UI component generation from FLODE & FitneSS | Phase 1 & Phase 4 | Design system tokens, extracted component hierarchy, responsive student portal UI |
| **`design-taste-frontend`** | Modern design taste, aesthetic restraint, typography hierarchy, avoid AI clichés | Phase 1 & Phase 4 | Editorial polish, serif/sans contrast, calm sanctuary feel |
| **`high-end-visual-design`** | Fine art-direction, subtle borders, shadows, organic palette harmonization | Phase 1 & Phase 4 | Sacred Indian mineral tones (`#162E21`, `#2C4E3A`, `#C2DDD0`, `#FAFAF7`) |
| **`agency-backend-architect`** | Scalable edge API design, serverless state handling, Cloudflare Pages Functions | Phase 2, 3, 5, 6 | Target architecture, API contracts, D1 data access layer |
| **`cloudflare-security-audit`** | Cloudflare Pages, D1, R2, and edge functions security analysis | Phase 0, 2, 6, 10 | R2 token validation, CSRF verification, rate limiting, security headers |
| **`agency-application-security-engineer`** | Threat modeling, cryptographic auth verification, HMAC-SHA256 signature auditing | Phase 0, 3, 6, 10 | Security baseline, token replay resistance, object-key traversal prevention |
| **`agency-accessibility-auditor`** | WCAG 2.1 AA auditing, keyboard navigation, focus indicators, screen reader semantics | Phase 4, 10 | Accessibility audit report, ARIA landmarks, visible focus states |
| **`webapp-testing`** | End-to-end integration and Playwright browser test design | Phase 0, 10 | Automated test suites, regression test matrix, smoke tests |
| **`agency-code-reviewer`** | Independent diff review, security vetting, code smell detection | Phase 10 | Independent code review report, sign-off certification |
| **`full-output-enforcement`** | Anti-truncation, exhaustive code and documentation delivery | All Phases | Complete, non-truncated deliverables and reports |

---

## 2. Mandatory Skill Verification: `image-to-code`

As mandated by Section 2 and Section 4 of the master implementation brief:
- **Skill Path:** `C:\Users\manpr\.gemini\config\skills\image-to-code-skill\SKILL.md`
- **Frontmatter Verification:**
  ```yaml
  name: image-to-code
  description: Elite website image-to-code skill for Codex...
  ```
- **Configuration Defaults:**
  - `DESIGN_VARIANCE`: 8 (Highly art-directed)
  - `VISUAL_DENSITY`: 3 (Airy / calm / spacious)
  - `ART_DIRECTION`: 8 (Bold creative statement)
  - `IMPLEMENTATION_CLARITY`: 9 (Highly buildable UI reference)
  - `ANALYSIS_PRECISION`: 10 (Deep extraction of design details)
- **Application to Reference Images:**
  1. `media_1795964716535_f6c148e5.jpg` (FLODE - Primary Reference):
     - Analyzed for bento grid, upcoming class hero card, radial progress gauge, daily wisdom widget, activity chart.
  2. `media_1795964716535_a98d6cae.jpg` (FitneSS - Secondary Reference 1):
     - Analyzed for training library card grid, level/duration badges, category filter chips.
  3. `media_1795964716535_1c864997.jpg` (FitneSS - Secondary Reference 2):
     - Analyzed for student profile presentation, completed workout list with checkmarks, account settings layout.

---

## 3. Skills Utilization Register (Phase-by-Phase)

| Phase | Skill(s) Employed | Execution Method | Verification Criteria |
|:---|:---|:---|:---|
| **Phase 0** | `cloudflare-security-audit`, `agency-application-security-engineer`, `webapp-testing` | Local code inspection & automated test suites | Zero regressions, baseline audit complete |
| **Phase 1** | `image-to-code-skill`, `design-taste-frontend`, `high-end-visual-design` | Deep reference image extraction & component design | Design system documented in `docs/lms/DESIGN_SYSTEM.md` |
| **Phase 2** | `agency-backend-architect`, `cloudflare-security-audit` | Data model review & API contract specification | Formal OpenAPI / JSON schema contracts approved |
| **Phase 3** | `agency-application-security-engineer`, `agency-backend-architect` | Edge function & D1 migration implementation | Student auth & entitlement tests exit code 0 |
| **Phase 4** | `image-to-code-skill`, `agency-accessibility-auditor` | Frontend React/Tailwind portal assembly | Responsive desktop & mobile verification, WCAG AA compliance |
| **Phase 5** | `agency-backend-architect` | Admin backoffice curriculum extension | Persistent D1 CRUD without `localStorage` |
| **Phase 6** | `cloudflare-security-audit`, `agency-backend-architect` | Cloudflare R2 binding & HMAC-SHA256 token streaming | Range playback verified, zero public URLs exposed |
| **Phase 7** | `agency-backend-architect` | Learning progress & completion tracking | Idempotent progress updates, resume playback |
| **Phase 8** | `agency-backend-architect` | Live Google Meet integration & notifications | Scheduled sessions displayed only to enrolled students |
| **Phase 9** | `agency-backend-architect` | Admin LMS reporting & operational metrics | Metrics match D1 records, GST billing unaffected |
| **Phase 10** | `agency-code-reviewer`, `webapp-testing`, `agency-accessibility-auditor` | End-to-end multi-agent review & regression test | All test suites pass, zero critical security findings |
| **Phase 11** | `cloudflare-security-audit` | Cloudflare Pages deployment & rollback plan | Staging smoke tests pass, production release approved |

---
*Register certified. No skills were fabricated or simulated.*
