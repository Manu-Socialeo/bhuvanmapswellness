# Product Requirements Document (PRD) — Bhuvan Maps Wellness

**Document Version:** 2.0.0  
**Product:** Bhuvan Maps Wellness Digital Platform  
**Target Environment:** Cloudflare Pages (Jamstack Edge)  
**Primary Users:** Yoga students, international Shala seekers, studio administrators, instructors  

---

## 1. Product Vision & Goals

Bhuvan Maps Wellness aims to provide the premier digital representation of traditional yogic learning in Mysuru, India. The platform bridges sacred classical traditions (Patanjali Ashtanga, Hatha Pradipika) with contemporary clinical anatomy and seamless digital accessibility.

### Primary Objectives:
1. **Authentic Representation**: Evoke the calm, tranquil, and sacred atmosphere of a traditional Mysore Yoga Shala through editorial typography and organic earthy aesthetics.
2. **Frictionless Enrollment**: Allow practitioners across India and worldwide to explore courses, inspect syllabi, verify prerequisites, and register with native local/international currencies.
3. **24/7 Intelligent Guidance**: Provide instant, knowledgeable answers regarding class levels, teacher training, Mysore travel, and shala etiquette via an integrated multilingual AI chatbot.
4. **Autonomous Studio Administration**: Empower the Shala director and staff with an edge-secured backoffice to manage student cohorts, track attendance, issue invoices, and publish research articles.
5. **Rock-Solid Edge Security**: Maintain an enterprise-grade posture against web exploits, spam, credential leakage, and data tampering.

---

## 2. User Personas

| Persona | Archetype | Primary Needs | Key Touchpoints |
|---|---|---|---|
| **Elena (International Traveler)** | Intermediate Ashtanga practitioner traveling to India from Europe | Wants to verify teacher lineage, syllabus, daily schedule, accommodation options, and pay in EUR/USD. | Hero, Classes Catalog, Syllabus Modal, AI Concierge, WhatsApp Integration |
| **Arjun (Local Resident)** | Beginner student looking for Mysore evening classes to manage desk fatigue | Wants class timings, beginner friendliness, fee structure in INR, and quick UPI booking. | About Section, Benefits Grid, Class Pricing, UPI QR Modal, Live Weather Footer |
| **Bhuvan (Shala Director)** | Master Teacher & Studio Owner | Wants to manage student batches, approve payment receipts, publish yoga articles, and track studio metrics. | Admin Portal (`/admin/`), Student Directory, Invoice Generator, Blog Editor |
| **Studio Administrator** | Front Desk & Student Support Staff | Verifies incoming payment screenshots, answers WhatsApp queries, and logs attendance. | Attendance Tracker, Registration Queue, WhatsApp Live Widget |

---

## 3. Functional Requirements

### 3.1 Home Page (`/`)
- **Hero Section**: High-resolution image of Bhuvan in deep meditation, compelling serif headline, primary and secondary CTA buttons ("Explore Classes", "Book a Class").
- **Stats Bar**: Verified studio metrics (10+ Years Experience, 5,000+ Students Taught, 15+ Expert Instructors, 200+ Workshops Hosted).
- **About Us & Feature Badges**:
  - Detailed narrative of Bhuvan's lineage, studio philosophy, and Mysuru heritage.
  - Three vector-rendered feature badges: *Experienced Instructors*, *Inclusive Community*, and *Holistic Approach* with arched backgrounds, icons, and editable Cormorant Garamond small-caps titles.
- **Benefits Section**: 6-point yogic wellness grid (*Enhance Flexibility*, *Build Strength*, *Reduce Stress*, *Boost Energy*, *Improve Focus*, *Promote Well-Being*) flanking an authentic central backbend posture image.
- **Class Teaser & Pricing Table**: Tiered memberships (*Foundation*, *Advanced Sadhana*, *Teacher Immersion*) with interactive currency switcher.
- **Testimonials Carousel**: Authentic student reviews with star ratings and location metadata.
- **FAQ Accordion**: Expandable answers to common practitioner questions.
- **Live Footer**: Contact information, Mysore address, email, phone, and dynamic live Mysuru weather temperature and IST time widget.

### 3.2 Classes Catalog (`/classes/`)
- **Filterable Grid**: Filter by style (*Ashtanga*, *Hatha*, *Vinyasa*, *Pranayama*, *Yin / Nidra*).
- **Interactive Modals**: Detailed syllabus breakdown, recommended prerequisites, instructor bios, and class schedules.
- **Enrollment Action**: Deep-linked CTA opening registration modal with course pre-selected.

### 3.3 Workshop Gallery (`/gallery/`)
- **Categorized Masonry Grid**: Filter by *All*, *Workshops*, *Studio*, *Asanas*, and *Community*.
- **Lightbox Inspection**: Full-screen retina image preview with zoom, captions, and keyboard navigation.

### 3.4 Blog Engine (`/blogs/`)
- **Article Archive**: 20 evidence-based, rich articles covering yogic science, anatomy, breathing techniques, and lifestyle.
- **Reader Experience**: Smooth slide-over drawer reader, reading time estimations, category tags, and social share links.

### 3.5 Administrative Portal (`/admin/`)
- **Secure Login Guard**: Blocked by default; requires authenticated HMAC-SHA256 JWT session.
- **Overview Dashboard**: High-level KPI cards (Total Students, Monthly Revenue, Active Courses, Pending Verifications).
- **Student Manager**: Full CRUD on student records, searchable by name, email, or plan.
- **Class Scheduler**: Real-time batch and slot management.
- **Invoice & Receipt Generator**: PDF-ready branded invoices with tax breakdown.

### 3.6 Multilingual AI Chatbot Assistant
- Floating widget accessible across all pages with custom minimized/expanded states.
- Pre-loaded suggestion chips ("What classes are best for beginners?", "Do you provide accommodation in Mysore?", "How to enroll?").
- Rate-limited and prompt-sanitized backend proxying to Groq / Gemini 2.0.

---

## 4. Non-Functional Requirements (NFR)

1. **Performance**: First Contentful Paint (FCP) < 1.0s; Lighthouse Performance score >= 90; edge-cached static assets with immutable cache-control headers.
2. **Security**: Enforce HTTPS with HSTS preload; zero external script injection; CSRF origin validation; sliding-window rate limiting on all dynamic APIs; timing-safe cryptographic comparisons.
3. **Accessibility**: WCAG 2.1 AA compliant contrast ratios; semantic HTML5 elements; accessible aria-labels on icon buttons and modals.
4. **Mobile Responsiveness**: 100% fluid layouts across mobile (320px–428px), tablet (768px–1024px), and desktop (1280px–1920px).
5. **SEO & Structured Data**: Comprehensive JSON-LD schemas (`YogaStudio`, `LocalBusiness`, `FAQPage`, `Article`, `Course`) on all applicable views.

