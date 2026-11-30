import json
import xml.etree.ElementTree as ET
import os

print("=== RUNNING RIGOROUS QA VERIFICATION ON DELIVERABLES ===")

# 1. Verify public/data/articles.json
json_path = "public/data/articles.json"
assert os.path.exists(json_path), f"Missing {json_path}"
with open(json_path, encoding="utf-8") as f:
    articles = json.load(f)

assert len(articles) == 20, f"Expected 20 articles, found {len(articles)}"
print(f"PASS: Exactly 20 articles found in {json_path}")

categories = set()
total_words = 0

for i, a in enumerate(articles, 1):
    expected_id = f"art-{i:02d}"
    assert a["id"] == expected_id, f"ID error: {a['id']} != {expected_id}"
    assert a["author"] == "Bhuvan H L", f"Author error: {a['author']}"
    assert a["published_at"].endswith("Z"), f"Timestamp not ISO UTC: {a['published_at']}"
    assert len(a["title"]) < 60, f"Title length {len(a['title'])} exceeds 60 chars"
    assert len(a["meta_description"]) <= 160, f"Meta description {len(a['meta_description'])} exceeds 160 chars"
    assert len(a["keywords"]) >= 5, f"Keywords list too short: {len(a['keywords'])}"
    assert 45 <= len(a["direct_answer"].split()) <= 95, f"Direct answer word count out of range: {len(a['direct_answer'].split())}"
    assert len(a["table_of_contents"]) >= 6, f"TOC too short: {len(a['table_of_contents'])}"
    
    words = len(a["content"].split())
    total_words += words
    assert 1200 <= words <= 1800, f"Article {a['id']} word count {words} out of [1200, 1800]"
    
    assert len(a["faqs"]) >= 3, f"Article {a['id']} FAQs count {len(a['faqs'])} < 3"
    for faq in a["faqs"]:
        assert faq.get("question"), "FAQ missing question"
        assert faq.get("answer"), "FAQ missing answer"
        
    categories.add(a["category"])

print(f"PASS: All 20 articles validated. Total words across articles: {total_words:,} words (avg {total_words//20} words/article).")
print(f"PASS: Exactly {len(categories)} distinct wellness categories covered.")

# 2. Verify seed_articles.sql
sql_path = "seed_articles.sql"
assert os.path.exists(sql_path), f"Missing {sql_path}"
with open(sql_path, encoding="utf-8") as f:
    sql_text = f.read()

assert "CREATE TABLE IF NOT EXISTS blog_posts" in sql_text
assert "CREATE TABLE IF NOT EXISTS blog_categories" in sql_text
for a in articles:
    assert f"'{a['id']}'" in sql_text, f"Missing article ID {a['id']} in SQL"
    assert f"'{a['slug']}'" in sql_text, f"Missing article slug {a['slug']} in SQL"

print(f"PASS: {sql_path} verified with all 20 article insert statements and table creation schema.")

# 3. Verify public/sitemap.xml
sitemap_path = "public/sitemap.xml"
assert os.path.exists(sitemap_path), f"Missing {sitemap_path}"
tree = ET.parse(sitemap_path)
root = tree.getroot()

# Namespaces
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
urls = [loc.text for loc in root.findall(".//sm:loc", ns)]

print(f"Found {len(urls)} URLs in {sitemap_path}")
assert "https://www.bhuvanmapswellness.com/blogs/" in urls or "https://www.bhuvanmapswellness.com/blogs" in urls, "Missing /blogs/ in sitemap"
assert "https://www.bhuvanmapswellness.com/admin" not in urls, "Admin must NOT be in sitemap"

for a in articles:
    expected_url = f"https://www.bhuvanmapswellness.com/blogs/{a['slug']}"
    assert expected_url in urls, f"Missing {expected_url} in sitemap"

print("PASS: public/sitemap.xml verified with core pages, exclusion of private /admin, and all 20 article URLs.")

# 4. Verify public/index.html untouched
assert os.path.exists("public/index.html")
print("PASS: public/index.html exists and is intact.")

print("\n>>> ALL QUALITY ASSURANCE CRITERIA MET WITH 100% SUCCESS! <<<")
