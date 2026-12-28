#!/usr/bin/env python3
"""
Generates 12 static, fully indexable, SEO/AEO-hardened HTML pages at
public/blogs/<slug>/index.html from window.__INITIAL_ARTICLES__ in public/blogs/index.html.
"""
import html
import json
import os
import re

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLOGS_INDEX = os.path.join(ROOT_DIR, "public", "blogs", "index.html")
BLOGS_DIR = os.path.join(ROOT_DIR, "public", "blogs")

# Carefully crafted 50-60 char <title> and 145-155 char <meta name="description"> per slug
SEO_META = {
    "hatha-yoga-asana-alignment-principles": (
        "Classical Mysore Hatha Yoga Alignment | Bhuvan Maps Wellness",
        "Master Sthira Sukham alignment in classical Mysore Hatha Yoga. Learn Pada Bandha rooting, pelvic neutral mechanics, and joint-safe posture stacking."
    ),
    "pranayama-breathwork-mastery-nervous-system": (
        "Pranayama Breathwork & Nervous System | Bhuvan Maps Wellness",
        "Discover how classical Pranayama—Nadi Shodhana, Bhramari, and Ujjayi—elevates HRV, stimulates vagal tone, and rewires chronic stress responses."
    ),
    "meditation-mindfulness-dharana-to-dhyana": (
        "From Dharana to Dhyana Meditation | Bhuvan Maps Wellness",
        "Explore the neuroscience and Patanjali framework of yogic meditation from Dharana focus to effortless Dhyana absorption for lasting mental clarity."
    ),
    "sound-healing-vibrational-therapy-nada-yoga": (
        "Sound Healing & Nada Yoga Science | Bhuvan Maps Wellness",
        "Learn how Tibetan singing bowls, Nada Yoga resonance, and harmonic frequencies synchronize brainwaves into theta relaxation and restore balance."
    ),
    "corporate-wellness-ergonomics-desk-workers": (
        "Yogic Ergonomics for Desk Workers | Bhuvan Maps Wellness",
        "Reverse tech neck, rounded shoulders, and hip flexor compression with targeted Mysore yoga ergonomics and micro-mobility sequences for desk workers."
    ),
    "therapeutic-yoga-lumbar-spine-injury-recovery": (
        "Therapeutic Yoga for Lower Back Pain | Bhuvan Maps Wellness",
        "Clinically structured therapeutic yoga for lumbar decompression, core bracing, and safe sciatic recovery rooted in classical Mysore alignment."
    ),
    "ayurvedic-nutrition-ahara-dinacharya-vitality": (
        "Ayurvedic Nutrition & Dinacharya Guide | Bhuvan Maps Wellness",
        "Harmonize your yoga sadhana with Ayurvedic Ahara, Sattvic nutrition, circadian Dinacharya rhythms, and digestive Agni optimization for vitality."
    ),
    "yogic-anatomy-fascia-nadis-prana-flow": (
        "Yogic Anatomy: Fascia & Nadis Flow | Bhuvan Maps Wellness",
        "Bridge modern myofascial meridians with classical yogic Nadis and Prana flow. Understand how Yin and Hatha postures hydrate connective tissue."
    ),
    "stress-management-mental-clarity-yoga-nidra": (
        "Yoga Nidra for Deep Sleep & Calm | Bhuvan Maps Wellness",
        "Experience NSDR and classical Yoga Nidra to quiet the amygdala, lower cortisol, and restore deep delta sleep without years of meditation training."
    ),
    "womens-wellness-hormonal-balance-cycle-syncing": (
        "Yoga for Women's Hormonal Balance | Bhuvan Maps Wellness",
        "Support endocrine resilience and menstrual cycle syncing with phase-specific Mysore Hatha postures, restorative inversions, and calming Pranayama."
    ),
    "beginners-guide-daily-morning-yoga-practice": (
        "21-Day Morning Yoga Guide for Beginners | Bhuvan Maps",
        "Build an unbreakable 5:45 AM daily yoga habit in 21 days. Step-by-step beginner morning routine for joint mobility, breath awareness, and energy."
    ),
    "yoga-philosophy-ancient-wisdom-patanjali-eight-limbs": (
        "Patanjali's Eight Limbs of Yoga | Bhuvan Maps Wellness",
        "Live Ashtanga beyond the mat through Patanjali's Eight Limbs, Yamas, and Niyamas. Practical modern ethics for clarity, peace, and discipline."
    ),
}


def esc(text):
    return html.escape(str(text or ""), quote=True)


def render_article_page(art, all_articles_by_slug):
    slug = art["slug"]
    canonical = f"https://www.bhuvanmapswellness.com/blogs/{slug}/"
    seo_title, seo_desc = SEO_META.get(
        slug,
        (f"{art['title'][:45]} | Bhuvan Maps", art["summary"][:154])
    )
    img_path = art.get("image", "/images/class_hatha.jpg")
    if not img_path.startswith("/"):
        img_path = "/" + img_path
    base_img = os.path.splitext(img_path)[0]
    webp_src = base_img + ".webp"
    srcset_parts = []
    for tw in (480, 800):
        cand = os.path.join(ROOT_DIR, "public", (f"{base_img}-{tw}w.webp").lstrip("/"))
        if os.path.exists(cand):
            srcset_parts.append(f"{base_img}-{tw}w.webp {tw}w")
    srcset_parts.append(f"{webp_src} 1200w")
    img_srcset = ", ".join(srcset_parts)
    img_url = f"https://www.bhuvanmapswellness.com{webp_src}"

    aeo = art.get("aeoSummary") or {}
    scripture = art.get("scriptureReference") or {}
    anatomy = art.get("anatomicalFocus") or {}
    steps = art.get("steps") or []
    caution = art.get("cautionBox") or {}
    sections = art.get("contentSections") or []
    faqs = art.get("faqs") or []
    tags = art.get("tags") or []
    related_slugs = art.get("relatedSlugs") or []

    # JSON-LD
    article_ld = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": art["title"],
        "description": seo_desc,
        "image": img_url,
        "datePublished": art.get("isoDate", "2026-10-14"),
        "dateModified": "2026-12-09",
        "author": {
            "@type": "Person",
            "name": art.get("author", "Bhuvan H L"),
            "url": "https://www.bhuvanmapswellness.com/",
        },
        "publisher": {
            "@type": "Organization",
            "name": "Bhuvan Maps Wellness",
            "logo": {
                "@type": "ImageObject",
                "url": "https://www.bhuvanmapswellness.com/images/logo_badge.png",
            },
        },
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": canonical,
        },
    }

    breadcrumb_ld = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.bhuvanmapswellness.com/"},
            {"@type": "ListItem", "position": 2, "name": "Blogs", "item": "https://www.bhuvanmapswellness.com/blogs/"},
            {"@type": "ListItem", "position": 3, "name": art["title"], "item": canonical},
        ],
    }

    faq_ld = None
    if faqs:
        faq_ld = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": f["question"],
                    "acceptedAnswer": {"@type": "Answer", "text": f["answer"]},
                }
                for f in faqs
            ],
        }

    takeaways_html = "".join(
        f'<li class="flex items-start gap-2.5"><span class="text-[#10B981] font-bold mt-0.5">&#10003;</span><span>{esc(t)}</span></li>'
        for t in aeo.get("keyTakeaways", [])
    )

    sections_html = ""
    for sec in sections:
        sections_html += f"""
        <section id="{esc(sec.get('id', ''))}" class="space-y-4 pt-4">
          <h2 class="font-serif text-2xl sm:text-3xl font-bold text-[#162E21]">{esc(sec.get('heading', ''))}</h2>
          <div class="space-y-4 text-[#2C4E3A] leading-relaxed text-base">{sec.get('body', '')}</div>
        </section>"""

    steps_html = ""
    if steps:
        items = ""
        for st in steps:
            items += f"""
            <div class="bg-white rounded-2xl p-5 border border-[#DCE8DD] shadow-sm space-y-2">
              <div class="flex items-center gap-3">
                <span class="w-8 h-8 rounded-full bg-[#162E21] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{esc(st.get('stepNumber', ''))}</span>
                <h3 class="font-serif text-xl font-bold text-[#162E21]">{esc(st.get('title', ''))}</h3>
              </div>
              <p class="text-sm text-[#2C4E3A] leading-relaxed">{esc(st.get('instruction', ''))}</p>
              <p class="text-xs text-[#538466]"><strong>Breath Cue:</strong> {esc(st.get('breathCue', ''))}</p>
              <p class="text-xs text-[#3F644E]"><strong>Alignment Note:</strong> {esc(st.get('alignmentNote', ''))}</p>
            </div>"""
        steps_html = f"""
        <section id="step-by-step" class="space-y-4 pt-6">
          <h2 class="font-serif text-2xl sm:text-3xl font-bold text-[#162E21]">Step-by-Step Mysore Practice Sequence</h2>
          <div class="space-y-4">{items}</div>
        </section>"""

    scripture_html = ""
    if scripture.get("sanskrit"):
        scripture_html = f"""
        <aside class="bg-[#162E21] text-[#FAFAF7] rounded-3xl p-6 sm:p-8 space-y-2 my-6">
          <p class="text-xs uppercase tracking-[0.2em] text-[#C2DDD0] font-semibold">Classical Scripture Reference</p>
          <p class="font-serif text-2xl text-white">{esc(scripture.get('sanskrit'))}</p>
          <p class="text-sm italic text-[#C2DDD0]">{esc(scripture.get('transliteration'))}</p>
          <p class="text-sm text-white/90 pt-1">{esc(scripture.get('translation'))}</p>
          <p class="text-xs text-[#C2DDD0]/80 pt-1">&mdash; {esc(scripture.get('source'))}</p>
        </aside>"""

    anatomy_html = ""
    if anatomy.get("biomechanicalAction"):
        muscles = ", ".join(anatomy.get("targetMuscles", []))
        anatomy_html = f"""
        <div class="bg-[#EAF1E9] rounded-2xl p-5 border border-[#C3D8C4] space-y-2 text-sm text-[#162E21]">
          <p class="font-bold uppercase tracking-wider text-xs text-[#3F644E]">Anatomical &amp; Fascial Focus</p>
          <p><strong>Target Muscles:</strong> {esc(muscles)}</p>
          <p><strong>Biomechanical Action:</strong> {esc(anatomy.get('biomechanicalAction'))}</p>
          <p><strong>Myofascial Meridian:</strong> {esc(anatomy.get('fasciaLine'))}</p>
        </div>"""

    caution_html = ""
    if caution.get("warningText"):
        contras = "".join(f"<li>{esc(c)}</li>" for c in caution.get("contraindications", []))
        mods = "".join(f"<li>{esc(m)}</li>" for m in caution.get("modifications", []))
        caution_html = f"""
        <section id="contraindications" class="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-3 mt-6">
          <h2 class="font-serif text-2xl font-bold text-amber-950">Clinical Contraindications &amp; Safety</h2>
          <p class="text-sm text-amber-900">{esc(caution.get('warningText'))}</p>
          <div class="grid sm:grid-cols-2 gap-4 text-xs text-amber-900 pt-2">
            <div><p class="font-bold mb-1">Contraindications:</p><ul class="list-disc pl-4 space-y-1">{contras}</ul></div>
            <div><p class="font-bold mb-1">Safe Modifications:</p><ul class="list-disc pl-4 space-y-1">{mods}</ul></div>
          </div>
        </section>"""

    faqs_html = ""
    if faqs:
        faq_items = "".join(
            f"""<div class="bg-white rounded-2xl p-5 border border-[#DCE8DD] space-y-2">
              <h3 class="font-serif text-lg font-bold text-[#162E21]">{esc(f['question'])}</h3>
              <p class="text-sm text-[#2C4E3A] leading-relaxed">{esc(f['answer'])}</p>
            </div>"""
            for f in faqs
        )
        faqs_html = f"""
        <section id="faq-section" class="space-y-4 pt-6">
          <h2 class="font-serif text-2xl sm:text-3xl font-bold text-[#162E21]">Frequently Asked Questions</h2>
          <div class="space-y-3">{faq_items}</div>
        </section>"""

    related_html = ""
    if related_slugs:
        cards = ""
        for rslug in related_slugs:
            rel = all_articles_by_slug.get(rslug)
            if not rel:
                continue
            cards += f"""
            <a href="/blogs/{esc(rel['slug'])}/" class="block bg-white rounded-2xl p-4 border border-[#DCE8DD] hover:border-[#538466] transition-colors">
              <p class="text-xs font-semibold text-[#538466]">{esc(rel.get('category', ''))}</p>
              <h3 class="font-serif text-lg font-bold text-[#162E21] mt-1">{esc(rel.get('title', ''))}</h3>
              <p class="text-xs text-[#3F644E] mt-1">{esc(rel.get('readTime', ''))}</p>
            </a>"""
        if cards:
            related_html = f"""
            <section class="pt-8 border-t border-[#DCE8DD] space-y-4">
              <h2 class="font-serif text-2xl font-bold text-[#162E21]">Related Yogic Research</h2>
              <div class="grid sm:grid-cols-3 gap-4">{cards}</div>
            </section>"""

    tags_html = "".join(
        f'<span class="px-3 py-1 rounded-full bg-[#EAF1E9] text-[#2C4E3A] text-xs font-medium">{esc(t)}</span>'
        for t in tags
    )

    faq_script = f'<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>' if faq_ld else ""

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{esc(seo_title)}</title>
  <meta name="description" content="{esc(seo_desc)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="{esc(canonical)}" />
  <link rel="icon" type="image/png" sizes="32x32" href="/images/favicon.png" />

  <meta property="og:type" content="article" />
  <meta property="og:title" content="{esc(seo_title)}" />
  <meta property="og:description" content="{esc(seo_desc)}" />
  <meta property="og:url" content="{esc(canonical)}" />
  <meta property="og:image" content="{esc(img_url)}" />
  <meta property="og:site_name" content="Bhuvan Maps Wellness" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{esc(seo_title)}" />
  <meta name="twitter:description" content="{esc(seo_desc)}" />
  <meta name="twitter:image" content="{esc(img_url)}" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/css/styles.min.css" />

  <script type="application/ld+json">{json.dumps(article_ld, ensure_ascii=False)}</script>
  <script type="application/ld+json">{json.dumps(breadcrumb_ld, ensure_ascii=False)}</script>
  {faq_script}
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
        <a href="/classes/" class="hover:text-[#C2DDD0] transition-colors">Classes</a>
        <a href="/gallery/" class="hover:text-[#C2DDD0] transition-colors">Gallery</a>
        <a href="/blogs/" class="text-[#C2DDD0] font-semibold">Blogs</a>
        <a href="/portal/" class="px-4 py-2 rounded-full bg-[#2C4E3A] hover:bg-[#3A644B] text-[#FAFAF7] transition-colors">Student Portal</a>
      </nav>
    </div>
  </header>

  <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
    <nav aria-label="Breadcrumb" class="text-xs text-[#538466] flex items-center gap-2 flex-wrap">
      <a href="/" class="hover:underline">Home</a>
      <span>/</span>
      <a href="/blogs/" class="hover:underline">Blogs</a>
      <span>/</span>
      <span class="text-[#162E21] font-medium">{esc(art.get('category', 'Article'))}</span>
    </nav>

    <article class="space-y-6">
      <header class="space-y-4">
        <div class="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#538466]">
          <span class="px-3 py-1 rounded-full bg-[#EAF1E9] text-[#2C4E3A]">{esc(art.get('category', ''))}</span>
          <span>{esc(art.get('readTime', ''))}</span>
          <span>&bull;</span>
          <time datetime="{esc(art.get('isoDate', ''))}">{esc(art.get('publishedDate', ''))}</time>
        </div>

        <h1 class="font-serif text-3xl sm:text-5xl font-bold text-[#162E21] leading-tight">{esc(art['title'])}</h1>
        <p class="text-base sm:text-lg text-[#3F644E] leading-relaxed">{esc(art.get('subtitle', ''))}</p>

        <div class="flex items-center gap-3 pt-2">
          <img src="/images/hero_bhuvan_meditation.webp" alt="{esc(art.get('author', 'Bhuvan H L'))}" width="44" height="44" loading="lazy" decoding="async" class="w-11 h-11 rounded-full object-cover border border-[#C3D8C4]" />
          <div>
            <p class="text-sm font-bold text-[#162E21]">{esc(art.get('author', 'Bhuvan H L'))}</p>
            <p class="text-xs text-[#538466]">{esc(art.get('authorRole', 'Founder & Lead Instructor'))}</p>
          </div>
        </div>
      </header>

      <div class="rounded-3xl overflow-hidden border border-[#DCE8DD] shadow-sm">
        <img src="{esc(webp_src)}" srcset="{esc(img_srcset)}" sizes="(max-width: 1024px) 100vw, 896px" alt="{esc(art['title'])}" width="1200" height="675" fetchpriority="high" decoding="async" class="w-full h-64 sm:h-96 object-cover" />
      </div>

      {f'''<section class="bg-white rounded-3xl p-6 sm:p-8 border border-[#DCE8DD] shadow-sm space-y-4">
        <p class="text-xs font-bold uppercase tracking-[0.2em] text-[#538466]">Evidence-Based Summary</p>
        <p class="text-sm sm:text-base text-[#162E21] leading-relaxed font-medium">{esc(aeo.get('directAnswer', ''))}</p>
        <ul class="space-y-2 text-sm text-[#2C4E3A] pt-1">{takeaways_html}</ul>
      </section>''' if aeo.get('directAnswer') else ''}

      {scripture_html}
      {anatomy_html}
      {sections_html}
      {steps_html}
      {caution_html}
      {faqs_html}

      <div class="flex flex-wrap gap-2 pt-4">{tags_html}</div>
    </article>

    <section class="bg-[#162E21] text-white rounded-3xl p-8 text-center space-y-4">
      <h2 class="font-serif text-2xl sm:text-3xl font-bold">Practice Live with Bhuvan H L (5:45 AM IST)</h2>
      <p class="text-sm text-[#C2DDD0] max-w-xl mx-auto">
        Join our live classical Mysore yoga sessions on Google Meet (Mon–Fri, 5:45 AM – 6:45 AM IST) with personalized posture guidance and 24/7 LMS recordings.
      </p>
      <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <a href="/classes/" class="px-6 py-3 rounded-full bg-[#10B981] hover:bg-emerald-600 text-white text-sm font-bold transition-colors">Explore All Classes &rarr;</a>
        <a href="/" class="px-6 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors">View Plans &amp; Join</a>
      </div>
    </section>

    {related_html}
  </main>

  <footer class="bg-[#162E21] text-[#C2DDD0] py-10 px-4 mt-12">
    <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
      <p>&copy; 2026 Bhuvan Maps Wellness &middot; Classical Mysore Yoga &middot; Mysuru, Karnataka, India</p>
      <div class="flex flex-wrap items-center gap-4">
        <a href="/" class="hover:text-white">Home</a>
        <a href="/classes/" class="hover:text-white">Classes</a>
        <a href="/gallery/" class="hover:text-white">Gallery</a>
        <a href="/blogs/" class="hover:text-white">Blogs</a>
        <a href="/terms/" class="hover:text-white">Terms</a>
        <a href="/privacy/" class="hover:text-white">Privacy</a>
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
    with open(BLOGS_INDEX, "r", encoding="utf-8") as f:
        content = f.read()

    m = re.search(r"window\.__INITIAL_ARTICLES__\s*=\s*(\[.*?\]);\s*</script>", content, re.S)
    if not m:
        raise RuntimeError("Could not find window.__INITIAL_ARTICLES__ in public/blogs/index.html")

    articles = json.loads(m.group(1))
    by_slug = {a["slug"]: a for a in articles}

    for art in articles:
        slug = art["slug"]
        out_dir = os.path.join(BLOGS_DIR, slug)
        os.makedirs(out_dir, exist_ok=True)
        out_file = os.path.join(out_dir, "index.html")
        page_html = render_article_page(art, by_slug)
        with open(out_file, "w", encoding="utf-8") as f:
            f.write(page_html)
        print(f"Generated: public/blogs/{slug}/index.html ({len(page_html)} bytes)")

    print(f"Successfully generated {len(articles)} static blog pages.")


if __name__ == "__main__":
    main()
