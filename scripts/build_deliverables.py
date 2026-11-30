"""
Script: build_deliverables.py
Compiles 20 high-quality articles into:
1. public/data/articles.json
2. seed_articles.sql
3. public/sitemap.xml (and sitemap.xml)
Author: Bhuvan Maps Wellness Version 4.0
"""

import sys
import os
import json
from datetime import datetime

sys.path.append('.')

from scripts.articles_data_batch1 import ARTICLES_BATCH_1
from scripts.articles_data_batch2 import ARTICLES_BATCH_2
from scripts.articles_data_batch3 import ARTICLES_BATCH_3
from scripts.articles_data_batch4 import ARTICLES_BATCH_4

all_articles = ARTICLES_BATCH_1 + ARTICLES_BATCH_2 + ARTICLES_BATCH_3 + ARTICLES_BATCH_4
print(f"Loaded {len(all_articles)} articles.")

# 1. Output to public/data/articles.json
os.makedirs("public/data", exist_ok=True)
json_path = "public/data/articles.json"
with open(json_path, "w", encoding="utf-8") as f:
    json.dump(all_articles, f, indent=2, ensure_ascii=False)
    f.flush()

file_size_kb = os.path.getsize(json_path) / 1024
print(f"Created {json_path} ({file_size_kb:.2f} KB)")


# 2. Category mapping and descriptions
CATEGORY_METADATA = {
    "Hatha & Foundational Yoga": {
        "id": "cat_hatha",
        "slug": "hatha-foundational-yoga",
        "description": "Classical Mysore posture alignment, foundational biomechanics, and Patanjali Hatha lineage."
    },
    "Pranayama & Breath Science": {
        "id": "cat_pranayama",
        "slug": "pranayama-breath-science",
        "description": "Scientific breathwork, respiratory sinus arrhythmia, and nervous system regulation."
    },
    "Pain Management & Yoga Therapy": {
        "id": "cat_pain_mgmt",
        "slug": "pain-management-yoga-therapy",
        "description": "Evidence-based therapeutic protocols for chronic lower back pain, morning stiffness, and spinal disc relief."
    },
    "Sound Therapy & Frequency Healing": {
        "id": "cat_sound",
        "slug": "sound-therapy-frequency-healing",
        "description": "Tibetan singing bowl harmonics, brainwave entrainment, and classical Nada Yoga."
    },
    "Postural Ergonomics & Spinal Health": {
        "id": "cat_posture",
        "slug": "postural-ergonomics-spinal-health",
        "description": "Reversing Upper Crossed Syndrome, desk-slump, tech-neck, and functional spinal twist mechanics."
    },
    "Tantric & Kundalini Philosophy": {
        "id": "cat_kundalini",
        "slug": "tantric-kundalini-philosophy",
        "description": "Classical Tantra, Nadi purification, Sushumna energy flow, and dispelling modern myths."
    },
    "Yoga Nidra & Sleep Restoration": {
        "id": "cat_nidra",
        "slug": "yoga-nidra-sleep-restoration",
        "description": "Conscious yogic sleep, hypnagogic delta states, Sankalpa reprogramming, and chronic insomnia cure."
    },
    "Ayurveda & Yogic Nutrition": {
        "id": "cat_ayurveda",
        "slug": "ayurveda-yogic-nutrition",
        "description": "Sattvic nutrition, Charaka Samhita Ahara rules, digestive Agni, and dosha balance."
    },
    "Nervous System & Polyvagal Science": {
        "id": "cat_nervous_system",
        "slug": "nervous-system-polyvagal-science",
        "description": "Vagus nerve activation, Stephen Porges Polyvagal theory, Om chanting, and fascial viscoelasticity."
    },
    "Corporate & Executive Wellness": {
        "id": "cat_corporate",
        "slug": "corporate-executive-wellness",
        "description": "Quantifiable corporate wellness ROI, eliminating presenteeism, and remote team health."
    },
    "Women's Health & Hormonal Vitality": {
        "id": "cat_womens_health",
        "slug": "womens-health-hormonal-vitality",
        "description": "Regulating menstrual cycles, PCOS management, perimenopausal transition, and HPO axis harmony."
    },
    "Yogic Philosophy, Ethics & Mindful Living": {
        "id": "cat_philosophy",
        "slug": "yogic-philosophy-ethics",
        "description": "Living Patanjali's Yamas in corporate life, Yogic Dhyana vs Mindfulness, and sacred home Vastu spaces."
    }
}

# 3. Create seed_articles.sql
def escape_sql(text):
    if text is None:
        return "NULL"
    return "'" + str(text).replace("'", "''") + "'"

sql_lines = [
    "-- ========================================================",
    "-- Bhuvan Maps Wellness Version 4.0",
    "-- Comprehensive Blog Posts & Categories Seed Script",
    f"-- Generated: {datetime.utcnow().isoformat()}Z",
    "-- Total Articles: 20 | Total Categories: 12",
    "-- ========================================================\n",
    "-- 1. Ensure Tables Exist in Cloudflare D1",
    "CREATE TABLE IF NOT EXISTS blog_categories (",
    "    id TEXT PRIMARY KEY,",
    "    name TEXT UNIQUE NOT NULL,",
    "    slug TEXT UNIQUE NOT NULL,",
    "    description TEXT,",
    "    count INTEGER DEFAULT 0",
    ");\n",
    "CREATE TABLE IF NOT EXISTS blog_posts (",
    "    id TEXT PRIMARY KEY,",
    "    title TEXT NOT NULL,",
    "    slug TEXT UNIQUE NOT NULL,",
    "    excerpt TEXT,",
    "    content TEXT NOT NULL,",
    "    featured_image TEXT,",
    "    author TEXT DEFAULT 'Bhuvan H L',",
    "    category TEXT DEFAULT 'Asana & Alignment',",
    "    tags TEXT,                           -- Comma-separated tags",
    "    read_time TEXT DEFAULT '5 min read',",
    "    meta_title TEXT,",
    "    meta_description TEXT,",
    "    keywords TEXT,",
    "    is_published BOOLEAN DEFAULT 1,",
    "    published_at DATETIME DEFAULT CURRENT_TIMESTAMP,",
    "    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,",
    "    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP",
    ");\n",
    "-- 2. Seed Blog Categories"
]

for cat_name, meta in CATEGORY_METADATA.items():
    cat_count = sum(1 for a in all_articles if a["category"] == cat_name)
    sql_lines.append(
        f"INSERT OR REPLACE INTO blog_categories (id, name, slug, description, count) "
        f"VALUES ({escape_sql(meta['id'])}, {escape_sql(cat_name)}, {escape_sql(meta['slug'])}, {escape_sql(meta['description'])}, {cat_count});"
    )

sql_lines.append("\n-- 3. Seed 20 Comprehensive Blog Posts\n")

for a in all_articles:
    tags = ", ".join(a["keywords"][:5])
    keywords_str = ", ".join(a["keywords"])
    
    sql_lines.append(f"-- [{a['id']}] {a['title']}")
    sql_lines.append("INSERT OR REPLACE INTO blog_posts (")
    sql_lines.append("    id, title, slug, excerpt, content, featured_image, author, category,")
    sql_lines.append("    tags, read_time, meta_title, meta_description, keywords, is_published, published_at, created_at, updated_at")
    sql_lines.append(") VALUES (")
    sql_lines.append(f"    {escape_sql(a['id'])},")
    sql_lines.append(f"    {escape_sql(a['title'])},")
    sql_lines.append(f"    {escape_sql(a['slug'])},")
    sql_lines.append(f"    {escape_sql(a['excerpt'])},")
    sql_lines.append(f"    {escape_sql(a['content'])},")
    sql_lines.append(f"    {escape_sql(a['image_url'])},")
    sql_lines.append(f"    {escape_sql(a['author'])},")
    sql_lines.append(f"    {escape_sql(a['category'])},")
    sql_lines.append(f"    {escape_sql(tags)},")
    sql_lines.append(f"    {escape_sql(a['read_time'])},")
    sql_lines.append(f"    {escape_sql(a['meta_title'])},")
    sql_lines.append(f"    {escape_sql(a['meta_description'])},")
    sql_lines.append(f"    {escape_sql(keywords_str)},")
    sql_lines.append("    1,")
    sql_lines.append(f"    {escape_sql(a['published_at'])},")
    sql_lines.append(f"    {escape_sql(a['published_at'])},")
    sql_lines.append(f"    {escape_sql(a['published_at'])}")
    sql_lines.append(");\n")

sql_content = "\n".join(sql_lines)
with open("seed_articles.sql", "w", encoding="utf-8") as f:
    f.write(sql_content)

sql_size_kb = os.path.getsize("seed_articles.sql") / 1024
print(f"Created seed_articles.sql ({sql_size_kb:.2f} KB)")


# 4. Update public/sitemap.xml and root sitemap.xml
BASE_URL = "https://www.bhuvanmapswellness.com"
CURRENT_DATE = "2026-11-06"

sitemap_entries = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    '  <!-- Core Landing Pages -->',
    '  <url>',
    f'    <loc>{BASE_URL}/</loc>',
    f'    <lastmod>{CURRENT_DATE}</lastmod>',
    '    <changefreq>weekly</changefreq>',
    '    <priority>1.0</priority>',
    '    <image:image>',
    f'      <image:loc>{BASE_URL}/images/og_share.jpg</image:loc>',
    '      <image:title>Bhuvan Maps Wellness Mysore Yoga Practice</image:title>',
    '      <image:caption>Authentic Mysore yoga morning batch on Zoom with Bhuvan H L</image:caption>',
    '    </image:image>',
    '  </url>',
    '  <url>',
    f'    <loc>{BASE_URL}/#classes</loc>',
    f'    <lastmod>{CURRENT_DATE}</lastmod>',
    '    <changefreq>monthly</changefreq>',
    '    <priority>0.8</priority>',
    '  </url>',
    '  <url>',
    f'    <loc>{BASE_URL}/#pricing</loc>',
    f'    <lastmod>{CURRENT_DATE}</lastmod>',
    '    <changefreq>weekly</changefreq>',
    '    <priority>0.9</priority>',
    '  </url>',
    '  <url>',
    f'    <loc>{BASE_URL}/#about</loc>',
    f'    <lastmod>{CURRENT_DATE}</lastmod>',
    '    <changefreq>monthly</changefreq>',
    '    <priority>0.8</priority>',
    '  </url>',
    '  <url>',
    f'    <loc>{BASE_URL}/#lms</loc>',
    f'    <lastmod>{CURRENT_DATE}</lastmod>',
    '    <changefreq>daily</changefreq>',
    '    <priority>0.8</priority>',
    '  </url>',
    '  <!-- Blog Index & Admin Portal -->',
    '  <url>',
    f'    <loc>{BASE_URL}/blogs</loc>',
    f'    <lastmod>{CURRENT_DATE}</lastmod>',
    '    <changefreq>daily</changefreq>',
    '    <priority>0.9</priority>',
    '  </url>',
    '  <url>',
    f'    <loc>{BASE_URL}/admin</loc>',
    f'    <lastmod>{CURRENT_DATE}</lastmod>',
    '    <changefreq>monthly</changefreq>',
    '    <priority>0.5</priority>',
    '  </url>',
    '  <!-- 20 Comprehensive Published Blog Articles -->'
]

import html

for a in all_articles:
    img_loc = f"{BASE_URL}{a['image_url']}"
    esc_title = html.escape(a["title"])
    esc_caption = html.escape(a["excerpt"])
    sitemap_entries.extend([
        '  <url>',
        f'    <loc>{BASE_URL}/blogs/{a["slug"]}</loc>',
        f'    <lastmod>{CURRENT_DATE}</lastmod>',
        '    <changefreq>weekly</changefreq>',
        '    <priority>0.8</priority>',
        '    <image:image>',
        f'      <image:loc>{img_loc}</image:loc>',
        f'      <image:title>{esc_title}</image:title>',
        f'      <image:caption>{esc_caption}</image:caption>',
        '    </image:image>',
        '  </url>'
    ])

sitemap_entries.append('</urlset>\n')
sitemap_content = '\n'.join(sitemap_entries)

with open("public/sitemap.xml", "w", encoding="utf-8") as f:
    f.write(sitemap_content)
print(f"Updated public/sitemap.xml ({len(sitemap_content)} bytes)")

with open("sitemap.xml", "w", encoding="utf-8") as f:
    f.write(sitemap_content)
print(f"Updated root sitemap.xml ({len(sitemap_content)} bytes)")

print("\n>>> All deliverables compiled successfully! <<<")
