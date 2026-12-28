#!/usr/bin/env python3
"""
Generates 6 dedicated, SEO/AEO-hardened static product landing pages at root-level slugs:
  /beginner-yoga-online/
  /vinyasa-flow-classes/
  /classical-hatha-yoga/
  /power-yoga-online/
  /3-day-alternative-yoga-track/
  /custom-yoga-transformation/
Includes Yoga Alliance / YACEP credentials, Authentic Mysore Lineage & Training
(Dr. Balasundara Srinatha), and Person + Course + FAQPage + BreadcrumbList JSON-LD.
"""
import html
import json
import os

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(ROOT_DIR, "public")

PRODUCTS = [
    {
        "slug": "beginner-yoga-online",
        "old_slug": "beginner-yoga",
        "title": "Beginner Yoga Online (Arambha Yoga)",
        "seo_title": "Beginner Yoga Online Classes | Bhuvan Maps Wellness",
        "seo_desc": "Join beginner-friendly online Mysore yoga classes (Mon–Fri 5:45 AM IST) with 500-hr YTTC teacher Bhuvan H L. Safe alignment, breathwork & 24/7 LMS.",
        "subtitle": "Arambha Yoga • Foundations of Alignment & Breath",
        "level": "Beginner Friendly",
        "duration": "60 Mins • Mon to Fri",
        "schedule": "Morning 5:45 AM - 6:45 AM IST",
        "image": "/images/class_beginner.jpg",
        "description": "Fundamental postures, gentle breath awareness, posture corrections, and progressive joint mobilization. Designed safely for complete beginners or anyone returning to yoga with zero intimidation.",
        "highlights": [
            "Step-by-step joint mobilization (Sukshma Vyayama)",
            "Safe foundational alignment principles to protect wrists, knees & spine",
            "Gentle introduction to classical Pranayama (Dirgha & Nadi Shodhana)",
            "Live verbal cues & camera adjustments tailored to your current flexibility",
        ],
        "syllabus": [
            ("Week 1", "Joint Loosening & Spinal Articulation", "Gentle warm-ups, cat-cow, seated side bends, and breath synchronization."),
            ("Week 2", "Foundational Standing Balance & Foot Rooting", "Tadasana, Vrksasana (tree pose), gentle warrior poses with block support."),
            ("Week 3", "Pelvic Opening & Gentle Lumbar Decompression", "Baddha Konasana, supported bridge, and restorative hip openers."),
            ("Week 4", "Rhythmic Flow Integration & Guided Yoga Nidra", "Linking 5 foundational postures with smooth breath and deep relaxation."),
        ],
        "faqs": [
            ("Do I need prior flexibility to join Beginner Yoga Online?", "No. Every posture is taught from foundational joint mobilization with blocks, straps, and live camera adjustments on Google Meet."),
            ("What if I miss the 5:45 AM IST live session?", "Every active student receives 24/7 access to the LMS Video Vault with full structured beginner recordings."),
        ],
        "props": "Non-slip yoga mat, 2 yoga blocks (or thick books), cotton yoga strap/belt",
        "whatsapp_msg": "Hi Bhuvan, I would like to enroll in the Beginner Yoga Online batch on Google Meet.",
        "related_blog": ("/blogs/beginners-guide-daily-morning-yoga-practice/", "Read: 21-Day Morning Yoga Guide for Beginners"),
    },
    {
        "slug": "vinyasa-flow-classes",
        "old_slug": "vinyasa-flow",
        "title": "Vinyasa Flow Classes Online",
        "seo_title": "Vinyasa Flow Classes Online | Bhuvan Maps Wellness",
        "seo_desc": "Practice breath-synchronized Vinyasa Flow classes live on Google Meet (Mon–Fri 5:45 AM IST) with Bhuvan H L. Build stamina, core strength & mobility.",
        "subtitle": "Vinyasa Krama • Breath-Synchronized Dynamic Sequences",
        "level": "All Levels & Enthusiasts",
        "duration": "60 Mins • Mon to Fri",
        "schedule": "Morning 5:45 AM - 6:45 AM IST",
        "image": "/images/class_vinyasa.jpg",
        "description": "Dynamic, breath-linked sequences inspired by classical Mysore transitions. Synchronize continuous inhales and exhales with rhythmic asana waves to build cardiovascular endurance, core activation, athletic stamina, and fluid mobility.",
        "highlights": [
            "Rhythmic Surya Namaskar A & B waves with seamless breath links",
            "Deep core stabilization, pelvic floor engagement, and shoulder mobility",
            "Fluid transitions that dissolve mental rigidity and elevate prana",
            "Culminates with cooling floor postures and nervous system recalibration",
        ],
        "syllabus": [
            ("Phase 1", "The Ujjayi Breath-Motion Bridge", "Continuous oceanic breathing matched with sun salutation variations."),
            ("Phase 2", "Standing Balance Waves & Lateral Chains", "Dynamic Warrior II, Extended Side Angle, and Half Moon transitions."),
            ("Phase 3", "Core Power & Arm Integration", "Plank to Chaturanga biomechanics, boat pose holds, and flow stamina."),
            ("Phase 4", "Fluid Apex Asanas & Restorative Descent", "Graceful hip openers, gentle backbends, and full Savasana surrender."),
        ],
        "faqs": [
            ("How is Mysore Vinyasa Flow different from gym cardio?", "Vinyasa Krama links every transition to conscious Ujjayi breathing, building stamina and core strength without joint impact or nervous system exhaustion."),
            ("Are modifications offered during fast flow transitions?", "Yes. Bhuvan H L cues progressive options for Chaturanga, lunges, and standing balances in real time."),
        ],
        "props": "Yoga mat, water bottle, small sweat towel, 2 blocks optional",
        "whatsapp_msg": "Hi Bhuvan, I want to join the Vinyasa Flow Classes batch at Bhuvan Maps Wellness.",
        "related_blog": ("/blogs/yogic-anatomy-fascia-nadis-prana-flow/", "Read: Yogic Anatomy, Fascia & Prana Flow"),
    },
    {
        "slug": "classical-hatha-yoga",
        "old_slug": "classical-hatha",
        "title": "Classical Hatha Yoga Online",
        "seo_title": "Classical Hatha Yoga Online | Bhuvan Maps Wellness",
        "seo_desc": "Authentic Mysore Classical Hatha Yoga live online (Mon–Fri 5:45 AM IST). Master Sthira Sukham static holds, spinal decompression & Nadi balance.",
        "subtitle": "Sthira Sukham • Authentic Mysore Static Holds & Nadi Harmony",
        "level": "Beginner to Intermediate",
        "duration": "60 Mins • Mon to Fri",
        "schedule": "Morning 5:45 AM - 6:45 AM IST",
        "image": "/images/class_hatha.jpg",
        "description": "Authentic Mysore-rooted practice focusing on classical static holds, chakra alignment, deep alignment principles, and restorative relaxation. Balances solar (Ha) and lunar (Tha) energies within the body for unshakeable mental steadiness.",
        "highlights": [
            "Patanjali's Sthira Sukham holds (45 to 90 seconds per posture)",
            "Spinal axial decompression and corrective posture biomechanics",
            "Classical Nadi purification through Anulom Vilom and Bhramari",
            "Deep restorative Yoga Nidra integration at the end of each practice",
        ],
        "syllabus": [
            ("Module 1", "Grounding (Prithvi) & Structural Stacking", "Joint-by-joint alignment from soles to cervical spine."),
            ("Module 2", "Equilibrium (Sthiti) & Pelvic Neutrality", "Trikonasana, Parsvakonasana, and classical standing asanas."),
            ("Module 3", "Inward Absorption (Pratyahara)", "Paschimottanasana, Janu Sirsasana, and posterior chain release."),
            ("Module 4", "Pranayama & Chakral Centering", "Systematic breath retentions (Kumbhaka) and guided Yoga Nidra."),
        ],
        "faqs": [
            ("What does Sthira Sukham mean in Classical Hatha Yoga?", "Derived from Patanjali Yoga Sutra 2.46, it means cultivating steadiness (Sthira) and ease (Sukham) in every static posture hold."),
            ("Does Classical Hatha include Pranayama?", "Yes. Every class integrates Nadi Shodhana, Ujjayi, and closing guided relaxation to balance the nervous system."),
        ],
        "props": "Yoga mat, 1 yoga blanket or bolster, 2 blocks",
        "whatsapp_msg": "Hi Bhuvan, I am interested in the Classical Hatha Yoga online batch.",
        "related_blog": ("/blogs/hatha-yoga-asana-alignment-principles/", "Read: Precision Alignment in Classical Mysore Hatha Yoga"),
    },
    {
        "slug": "power-yoga-online",
        "old_slug": "power-yoga",
        "title": "Power Yoga Online (Agni Conditioning)",
        "seo_title": "Power Yoga Online Classes | Bhuvan Maps Wellness",
        "seo_desc": "High-intensity online Power Yoga (Agni Yoga) with 500-hr YTTC Bhuvan H L. Build functional core strength, arm balances & stamina Mon–Fri 5:45 AM IST.",
        "subtitle": "Agni Yoga • High-Intensity Yogic Conditioning & Stamina",
        "level": "Intermediate to Advanced",
        "duration": "60 Mins • Mon to Fri",
        "schedule": "Morning 5:45 AM - 6:45 AM IST",
        "image": "/images/class_power.jpg",
        "description": "High-intensity yogic strength conditioning that stokes the internal metabolic fire (Agni). Focuses on full-body functional strength, upper-body stability, arm balances, core endurance, and controlled calisthenic postures.",
        "highlights": [
            "Calisthenic arm balances (Bakasana, Koundinyasana) & inversion prep",
            "High-cadence metabolic conditioning without joint impact",
            "Isometric muscular endurance holds targeting deep stabilizing muscles",
            "Mental resilience, grit, and cardiovascular stamina conditioning",
        ],
        "syllabus": [
            ("Week 1", "Core Cylinder & Scapular Push Strength", "High-plank variations, chaturanga drills, and navasana ladders."),
            ("Week 2", "Leg Power & Dynamic Standing Sequences", "Deep yogic squats (Malasana), lunges, and warrior stamina holds."),
            ("Week 3", "Arm Balances & Weight Transfer Mechanics", "Crow pose (Bakasana) foundation, wrists prehab, and center of gravity."),
            ("Week 4", "Agni Intensity & High-Burn Flow Cycles", "Full power sequence blending breath mastery with sustained muscular load."),
        ],
        "faqs": [
            ("Is Power Yoga Online suitable for weight loss and strength?", "Yes. High-cadence sun salutations, isometric core holds, and arm-balance drills stimulate metabolic Agni and lean muscular endurance."),
            ("Do I need dumbbells or gym gear?", "No. All conditioning uses bodyweight leverage, breath control, and optional yoga blocks."),
        ],
        "props": "Yoga mat, 2 dense cork or foam blocks, sweat towel, water",
        "whatsapp_msg": "Hi Bhuvan, I want to enroll in the Power Yoga Online batch.",
        "related_blog": ("/blogs/therapeutic-yoga-lumbar-spine-injury-recovery/", "Read: Therapeutic Yoga & Core Stability"),
    },
    {
        "slug": "3-day-alternative-yoga-track",
        "old_slug": "alternative-days",
        "title": "3-Day Alternative Yoga Track",
        "seo_title": "3-Day Alternative Yoga Track | Bhuvan Maps Wellness",
        "seo_desc": "Flexible 3-day weekly online yoga (Mon/Wed/Fri or Tue/Thu/Sat) for busy professionals. Morning 5:45 AM or Evening 6:00 PM IST on Google Meet + LMS.",
        "subtitle": "3-Day Flexible Google Meet Track for Busy Professionals",
        "level": "Working Professionals & Entrepreneurs",
        "duration": "60 Mins • 3 Days/Week (Mon/Wed/Fri or Tue/Thu/Sat)",
        "schedule": "Morning 5:45 AM - 6:45 AM IST or Evening 6:00 PM - 7:00 PM IST",
        "image": "/images/about_studio_interior.jpg",
        "description": "Flexible 3-day weekly live Google Meet schedule designed specifically for busy working professionals, executives, and entrepreneurs seeking consistent discipline without daily fatigue. Includes live posture corrections and 24/7 class recordings.",
        "highlights": [
            "Choose your track: Mon/Wed/Fri OR Tue/Thu/Sat",
            "Dual slots available: Morning (5:45 AM IST) or Evening (6:00 PM IST)",
            "100% live Google Meet interactive room with camera posture corrections",
            "Full access to 24/7 LMS Video Vault to replay any missed classes",
        ],
        "syllabus": [
            ("Session 1 (Day 1)", "Postural Reset & De-Stressing the Tech Neck", "Reversing upper crossed syndrome, thoracic mobility, and deep diaphragm opening."),
            ("Session 2 (Day 2)", "Spine & Hip Mobility for Desk Workers", "Decompressing lumbar discs, releasing tight hip flexors and psoas muscles."),
            ("Session 3 (Day 3)", "Strength, Balance & Restorative Nervous System Reset", "Full-body tone, gentle balancing postures, and 15 mins of guided Yoga Nidra."),
        ],
        "faqs": [
            ("Can I switch between Morning 5:45 AM and Evening 6:00 PM slots?", "Yes. The 3-Day Alternative Track gives working professionals flexibility across Mon/Wed/Fri or Tue/Thu/Sat cohorts."),
            ("Does it include 24/7 recorded classes?", "Yes. Full LMS Video Vault access is included so you can practice on travel days or weekends."),
        ],
        "props": "Yoga mat, 2 blocks (optional for desk stiffness), comfortable clothes",
        "whatsapp_msg": "Hi Bhuvan, I am interested in the 3-Day Alternative Yoga Track for working professionals.",
        "related_blog": ("/blogs/corporate-wellness-ergonomics-desk-workers/", "Read: Desk Bound to Body Free: Yogic Ergonomics"),
    },
    {
        "slug": "custom-yoga-transformation",
        "old_slug": "custom-transformation",
        "title": "Custom 1-on-1 Yoga Transformation",
        "seo_title": "Custom 1-on-1 Yoga Coaching Online | Bhuvan Maps",
        "seo_desc": "Bespoke 1-on-1 online yoga coaching with Bhuvan H L (500-hr YTTC Mysuru). Posture diagnostic, therapeutic asana, Pranayama & Ayurvedic Dinacharya.",
        "subtitle": "Bespoke 1-on-1 Holistic Coaching with Master Bhuvan H L",
        "level": "Tailored to Individual Biomechanics",
        "duration": "Personalized Schedule & 1-on-1 Sessions",
        "schedule": "Flexible Bespoke Google Meet Slots Coordinated Directly",
        "image": "/images/pricing_vip.jpg",
        "description": "Bespoke 1-on-1 private holistic coaching with Bhuvan H L. Includes individualized anatomical posture assessment, custom daily asana prescriptions, targeted breathwork protocol, personalized Ayurvedic nutrition guidelines, and weekly progress check-ins.",
        "highlights": [
            "In-depth 1-on-1 anatomical posture assessment & kinetic chain mapping",
            "Personalized daily asana prescription tailored to injuries or lifestyle goals",
            "Targeted therapeutic breathwork & nervous system regulation protocols",
            "Holistic Ayurvedic nutrition & yogic Dinacharya daily habits schedule",
            "Direct WhatsApp VIP communication line & weekly progress recalibration",
        ],
        "syllabus": [
            ("Phase 1: Assessment", "Comprehensive Biomechanical Diagnostic", "Posture screening, spinal range of motion test, stress markers evaluation, and goal setting."),
            ("Phase 2: Custom Blueprint", "Prescription of Personalized Asanas & Breathwork", "Curated sequence addressing your specific imbalances (e.g. sciatica, insomnia, anxiety)."),
            ("Phase 3: Integration", "Ayurvedic Dinacharya & Nutrition Synchronization", "Meal timing, circadian alignment, hydration protocol, and sleep optimization."),
            ("Phase 4: Transformation", "Weekly 1-on-1 Optimization & Progress Tracking", "Iterative adjustments, mastering advanced postures safely, and lifelong vitality habits."),
        ],
        "faqs": [
            ("Who is Custom 1-on-1 Yoga Transformation designed for?", "Individuals recovering from lower back/neck strain, managing hormonal or stress imbalances, or seeking private scheduling with Bhuvan H L."),
            ("How are private session timings scheduled?", "Timings are coordinated directly via WhatsApp (+91 63642 15251) to match your time zone and weekly routine."),
        ],
        "props": "Yoga mat, blocks, strap, bolster (custom equipment recommended post-diagnostic)",
        "whatsapp_msg": "Hi Bhuvan, I would like to consult for the Custom 1-on-1 Yoga Transformation program.",
        "related_blog": ("/blogs/ayurvedic-nutrition-ahara-dinacharya-vitality/", "Read: Ahara & Dinacharya: Ayurvedic Nutrition"),
    },
]


def esc(t):
    return html.escape(str(t or ""), quote=True)


def webp_img_attrs(img_path):
    base = os.path.splitext(img_path)[0]
    src = f"{base}.webp"
    p480 = os.path.join(PUBLIC_DIR, (base + "-480w.webp").lstrip("/"))
    p800 = os.path.join(PUBLIC_DIR, (base + "-800w.webp").lstrip("/"))
    parts = []
    if os.path.exists(p480):
        parts.append(f"{base}-480w.webp 480w")
    if os.path.exists(p800):
        parts.append(f"{base}-800w.webp 800w")
    parts.append(f"{src} 1200w")
    srcset = ", ".join(parts)
    return src, srcset


def render_page(p):
    slug = p["slug"]
    canonical = f"https://www.bhuvanmapswellness.com/{slug}/"
    img_src, img_srcset = webp_img_attrs(p["image"])
    img_url = f"https://www.bhuvanmapswellness.com{img_src}"
    wa_url = f"https://wa.me/916364215251?text={html.escape(p['whatsapp_msg'])}"

    ld_graph = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Person",
                "@id": "https://www.bhuvanmapswellness.com/#bhuvan",
                "name": "Bhuvan H L",
                "jobTitle": "Independent Mysore Yoga Teacher (500-hr YTTC & YACEP)",
                "alumniOf": {
                    "@type": "EducationalOrganization",
                    "name": "Yoga with Srinatha Mysuru (Dr. Balasundara Srinatha)",
                },
                "hasCredential": [
                    {"@type": "EducationalOccupationalCredential", "name": "500-hour Yoga Teacher Training Certificate (YTTC)"},
                    {"@type": "EducationalOccupationalCredential", "name": "Yoga Alliance RYT-500 & YACEP Continuing Education Provider"},
                ],
                "url": "https://www.bhuvanmapswellness.com/",
                "sameAs": [
                    "https://www.instagram.com/bhuvan_maps_wellness",
                    "https://www.youtube.com/@bhuvanmapswellness",
                    "https://www.linkedin.com/in/bhuvanmapswellness/",
                    "https://bhuvanmapswellness.medium.com/",
                    "https://substack.com/@bhuvanhl",
                    "https://www.quora.com/profile/Bhuvan-HL-1",
                    "https://www.reddit.com/user/bhuvanmapswellness/"
                ]
            },
            {
                "@type": "Course",
                "name": p["title"],
                "description": p["description"],
                "provider": {
                    "@type": "Person",
                    "@id": "https://www.bhuvanmapswellness.com/#bhuvan",
                },
                "hasCourseInstance": {
                    "@type": "CourseInstance",
                    "courseMode": "online",
                    "instructor": {"@id": "https://www.bhuvanmapswellness.com/#bhuvan"},
                },
                "offers": [
                    {"@type": "Offer", "name": "1-Month Membership", "price": "2000", "priceCurrency": "INR", "availability": "https://schema.org/InStock"},
                    {"@type": "Offer", "name": "3-Month Membership", "price": "5000", "priceCurrency": "INR", "availability": "https://schema.org/InStock"},
                    {"@type": "Offer", "name": "6-Month Membership", "price": "8000", "priceCurrency": "INR", "availability": "https://schema.org/InStock"},
                ],
            },
            {
                "@type": "FAQPage",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a},
                    }
                    for q, a in p["faqs"]
                ],
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.bhuvanmapswellness.com/"},
                    {"@type": "ListItem", "position": 2, "name": "Classes", "item": "https://www.bhuvanmapswellness.com/classes/"},
                    {"@type": "ListItem", "position": 3, "name": p["title"], "item": canonical},
                ],
            },
        ],
    }

    highlights_html = "".join(
        f'<li class="flex items-start gap-2.5"><span class="text-[#10B981] font-bold mt-0.5">&#10003;</span><span>{esc(h)}</span></li>'
        for h in p["highlights"]
    )
    syllabus_html = "".join(
        f"""<div class="bg-white rounded-2xl p-5 border border-[#DCE8DD] space-y-1.5">
          <p class="text-xs font-bold uppercase tracking-wider text-[#538466]">{esc(phase)}</p>
          <h3 class="font-serif text-xl font-bold text-[#162E21]">{esc(stitle)}</h3>
          <p class="text-sm text-[#3F644E]">{esc(details)}</p>
        </div>"""
        for phase, stitle, details in p["syllabus"]
    )
    faqs_html = "".join(
        f"""<div class="bg-white rounded-2xl p-5 border border-[#DCE8DD]">
          <h3 class="font-serif text-lg font-bold text-[#162E21]">{esc(q)}</h3>
          <p class="text-sm text-[#3F644E] mt-1">{esc(a)}</p>
        </div>"""
        for q, a in p["faqs"]
    )
    other_links = "".join(
        f'<a href="/{esc(op["slug"])}/" class="px-4 py-2 rounded-full bg-white border border-[#DCE8DD] hover:border-[#162E21] text-xs font-semibold text-[#162E21] transition-colors">{esc(op["title"])}</a>'
        for op in PRODUCTS if op["slug"] != slug
    )
    blog_href, blog_label = p["related_blog"]

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{esc(p['seo_title'])}</title>
  <meta name="description" content="{esc(p['seo_desc'])}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="{esc(canonical)}" />
  <link rel="icon" type="image/png" sizes="32x32" href="/images/favicon.png" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content="{esc(p['seo_title'])}" />
  <meta property="og:description" content="{esc(p['seo_desc'])}" />
  <meta property="og:url" content="{esc(canonical)}" />
  <meta property="og:image" content="{esc(img_url)}" />
  <meta property="og:site_name" content="Bhuvan Maps Wellness" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/css/styles.min.css" />
  <script type="application/ld+json">{json.dumps(ld_graph, ensure_ascii=False)}</script>
</head>
<body class="bg-[#FAFAF7] text-[#162E21] font-sans antialiased">
  <header class="w-full bg-[#162E21] text-white border-b border-white/10 sticky top-0 z-40">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
      <a href="/" class="flex items-center gap-3">
        <img src="/images/logo_badge.png?v=3" alt="Bhuvan Maps Wellness Emblem" width="44" height="44" class="w-11 h-11 rounded-full object-cover border border-white/20" />
        <span class="font-serif text-lg sm:text-xl tracking-widest uppercase font-semibold text-[#C2DDD0]">BHUVAN MAPS WELLNESS</span>
      </a>
      <nav class="hidden md:flex items-center gap-7 text-sm font-medium text-white/90">
        <a href="/" class="hover:text-[#C2DDD0] transition-colors">Home</a>
        <a href="/classes/" class="text-[#C2DDD0] font-semibold">Classes</a>
        <a href="/gallery/" class="hover:text-[#C2DDD0] transition-colors">Gallery</a>
        <a href="/blogs/" class="hover:text-[#C2DDD0] transition-colors">Blogs</a>
        <a href="/portal/" class="px-4 py-2 rounded-full bg-[#2C4E3A] hover:bg-[#3A644B] text-[#FAFAF7] transition-colors">Student Portal</a>
      </nav>
    </div>
  </header>

  <main class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
    <nav aria-label="Breadcrumb" class="text-xs text-[#538466] flex items-center gap-2">
      <a href="/" class="hover:underline">Home</a><span>/</span>
      <a href="/classes/" class="hover:underline">Classes</a><span>/</span>
      <span class="text-[#162E21] font-medium">{esc(p['title'])}</span>
    </nav>

    <section class="grid lg:grid-cols-12 gap-8 items-center">
      <div class="lg:col-span-7 space-y-4">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-3 py-1 rounded-full bg-[#162E21] text-[#C2DDD0] text-[11px] font-bold tracking-wider uppercase">Yoga Alliance RYT-500</span>
          <span class="px-3 py-1 rounded-full bg-[#EAF1E9] text-[#162E21] text-[11px] font-bold tracking-wider uppercase border border-[#C3D8C4]">YACEP Certified Teacher</span>
        </div>
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-[#538466]">{esc(p['subtitle'])}</p>
        <h1 class="font-serif text-4xl sm:text-5xl font-bold text-[#162E21] leading-tight">{esc(p['title'])}</h1>
        <div class="flex flex-wrap gap-3 text-xs font-semibold text-[#2C4E3A]">
          <span class="px-3 py-1 rounded-full bg-[#EAF1E9]">{esc(p['level'])}</span>
          <span class="px-3 py-1 rounded-full bg-[#EAF1E9]">{esc(p['duration'])}</span>
          <span class="px-3 py-1 rounded-full bg-[#EAF1E9]">{esc(p['schedule'])}</span>
        </div>
        <p class="text-base text-[#2C4E3A] leading-relaxed">{esc(p['description'])}</p>
        <div class="flex flex-wrap gap-3 pt-2">
          <a href="/#pricing" class="px-6 py-3 rounded-full bg-[#162E21] hover:bg-[#2C4E3A] text-white text-sm font-bold transition-colors">Enroll Now &rarr;</a>
          <a href="{esc(wa_url)}" target="_blank" rel="noopener noreferrer" class="px-6 py-3 rounded-full border border-[#162E21]/25 hover:border-[#162E21] text-[#162E21] text-sm font-semibold transition-colors">Inquire on WhatsApp</a>
        </div>
      </div>
      <div class="lg:col-span-5">
        <img src="{esc(img_src)}" srcset="{esc(img_srcset)}" sizes="(max-width: 1024px) 100vw, 42vw" alt="{esc(p['title'])}" width="800" height="600" fetchpriority="high" decoding="async" class="w-full h-72 sm:h-80 object-cover rounded-3xl border border-[#DCE8DD] shadow-sm" />
      </div>
    </section>

    <!-- E-E-A-T Authentic Mysore Lineage & Training Section -->
    <section class="bg-[#EAF1E9] rounded-3xl p-6 sm:p-8 border border-[#C3D8C4] flex flex-col sm:flex-row items-center gap-6">
      <img src="/images/hero_bhuvan_meditation.webp" alt="Bhuvan H L — 500-hr YTTC Mysore Teacher" width="96" height="96" loading="lazy" decoding="async" class="w-24 h-24 rounded-full object-cover border-2 border-[#162E21] flex-shrink-0" />
      <div class="space-y-2">
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-[#538466]">Teacher E-E-A-T &amp; Credentials</p>
        <h2 class="font-serif text-2xl sm:text-3xl font-bold text-[#162E21]">Authentic Mysore Lineage &amp; Training</h2>
        <p class="text-sm text-[#2C4E3A] leading-relaxed">
          Taught personally by <strong>Bhuvan H L</strong>, who completed his <strong>500-hour YTTC directly under Dr. Balasundara Srinatha (Yoga with Srinatha, Mysuru)</strong>. Bhuvan Maps Wellness brings the accessible, live-online continuation of this established Mysore tradition straight to your home with real-time Google Meet alignment guidance.
        </p>
        <div class="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#162E21] pt-1">
          <span>&#10003; Yoga Alliance RYT-500 &amp; YACEP</span>
          <span>&#10003; Mysuru Traditional Lineage</span>
          <a href="https://www.yogaalliance.org/" target="_blank" rel="noopener noreferrer" class="underline text-[#538466] hover:text-[#162E21]">Verify Yoga Alliance Registry &rarr;</a>
        </div>
      </div>
    </section>

    <section class="bg-white rounded-3xl p-6 sm:p-8 border border-[#DCE8DD] space-y-4">
      <h2 class="font-serif text-2xl sm:text-3xl font-bold text-[#162E21]">Key Practice Highlights</h2>
      <ul class="grid sm:grid-cols-2 gap-3 text-sm text-[#2C4E3A]">{highlights_html}</ul>
      <p class="text-xs text-[#538466] pt-2"><strong>Props Needed:</strong> {esc(p['props'])}</p>
    </section>

    <section class="space-y-5">
      <h2 class="font-serif text-2xl sm:text-3xl font-bold text-[#162E21]">Structured Curriculum &amp; Syllabus</h2>
      <div class="grid sm:grid-cols-2 gap-4">{syllabus_html}</div>
    </section>

    <section class="bg-[#162E21] text-white rounded-3xl p-8 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="font-serif text-2xl sm:text-3xl font-bold">Membership Plans (INR)</h2>
          <p class="text-sm text-[#C2DDD0] mt-1">Includes Live Google Meet Sessions + 24/7 LMS Video Vault Recordings</p>
        </div>
        <a href="/#pricing" class="px-6 py-3 rounded-full bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-bold transition-colors self-start">View Plans &amp; Join &rarr;</a>
      </div>
      <div class="grid sm:grid-cols-3 gap-4 text-sm">
        <div class="bg-white/10 rounded-2xl p-4"><p class="font-serif text-lg font-bold">1-Month Foundation</p><p class="text-xl font-bold text-[#C2DDD0] mt-1">&#8377;2,000</p></div>
        <div class="bg-white/15 rounded-2xl p-4 border border-[#C2DDD0]/30"><p class="font-serif text-lg font-bold">3-Month Transformation</p><p class="text-xl font-bold text-[#C2DDD0] mt-1">&#8377;5,000</p></div>
        <div class="bg-white/10 rounded-2xl p-4"><p class="font-serif text-lg font-bold">6-Month Yogic Living</p><p class="text-xl font-bold text-[#C2DDD0] mt-1">&#8377;8,000</p></div>
      </div>
    </section>

    <section class="space-y-4">
      <h2 class="font-serif text-2xl sm:text-3xl font-bold text-[#162E21]">Frequently Asked Questions</h2>
      <div class="space-y-3">{faqs_html}</div>
    </section>

    <section class="space-y-4 pt-2">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="font-serif text-2xl font-bold text-[#162E21]">Explore Other Programs</h2>
        <a href="{esc(blog_href)}" class="text-xs font-semibold text-[#538466] hover:underline">{esc(blog_label)} &rarr;</a>
      </div>
      <div class="flex flex-wrap gap-2.5">{other_links}</div>
    </section>
  </main>

  <footer class="bg-[#162E21] text-[#C2DDD0] py-10 px-4 mt-12">
    <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
      <p>&copy; 2026 Bhuvan Maps Wellness &middot; Mysuru, Karnataka, India</p>
      <div class="flex flex-wrap items-center gap-4">
        <a href="/" class="hover:text-white">Home</a>
        <a href="/classes/" class="hover:text-white">Classes</a>
        <a href="/gallery/" class="hover:text-white">Gallery</a>
        <a href="/blogs/" class="hover:text-white">Blogs</a>
        <a href="https://www.instagram.com/bhuvan_maps_wellness" target="_blank" rel="noopener noreferrer" class="hover:text-white">Instagram</a>
        <a href="https://www.youtube.com/@bhuvanmapswellness" target="_blank" rel="noopener noreferrer" class="hover:text-white">YouTube</a>
        <a href="https://www.linkedin.com/in/bhuvanmapswellness/" target="_blank" rel="noopener noreferrer" class="hover:text-white">LinkedIn</a>
        <a href="https://bhuvanmapswellness.medium.com/" target="_blank" rel="noopener noreferrer" class="hover:text-white">Medium</a>
        <a href="https://substack.com/@bhuvanhl" target="_blank" rel="noopener noreferrer" class="hover:text-white">Substack</a>
        <a href="https://www.quora.com/profile/Bhuvan-HL-1" target="_blank" rel="noopener noreferrer" class="hover:text-white">Quora</a>
        <a href="https://www.reddit.com/user/bhuvanmapswellness/" target="_blank" rel="noopener noreferrer" class="hover:text-white">Reddit</a>
      </div>
    </div>
  </footer>
</body>
</html>
"""


def main():
    for p in PRODUCTS:
        out_dir = os.path.join(PUBLIC_DIR, p["slug"])
        os.makedirs(out_dir, exist_ok=True)
        out_file = os.path.join(out_dir, "index.html")
        html_str = render_page(p)
        with open(out_file, "w", encoding="utf-8") as f:
            f.write(html_str)
        print(f"Generated: public/{p['slug']}/index.html ({len(html_str)} bytes)")


if __name__ == "__main__":
    main()
