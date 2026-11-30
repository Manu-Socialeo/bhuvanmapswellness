import sys
import json
sys.path.append('.')

from scripts.articles_data_batch1 import ARTICLES_BATCH_1
from scripts.articles_data_batch2 import ARTICLES_BATCH_2
from scripts.articles_data_batch3 import ARTICLES_BATCH_3
from scripts.articles_data_batch4 import ARTICLES_BATCH_4

all_articles = ARTICLES_BATCH_1 + ARTICLES_BATCH_2 + ARTICLES_BATCH_3 + ARTICLES_BATCH_4
print(f"Total articles loaded: {len(all_articles)}")

required_keys = [
    "id", "slug", "title", "category", "read_time", "author", "published_at",
    "meta_title", "meta_description", "keywords", "excerpt", "direct_answer",
    "table_of_contents", "content", "faqs", "image_url"
]

all_passed = True
categories = set()

for idx, a in enumerate(all_articles):
    art_id = a.get("id")
    words = len(a["content"].split())
    da_words = len(a["direct_answer"].split())
    title_len = len(a["title"])
    meta_desc_len = len(a["meta_description"])
    cat = a["category"]
    categories.add(cat)
    
    # Check keys
    missing_keys = [k for k in required_keys if k not in a]
    if missing_keys:
        print(f"ERROR: {art_id} missing keys: {missing_keys}")
        all_passed = False
        
    # Check word count
    if not (1200 <= words <= 1800):
        print(f"FAIL word count: {art_id} has {words} words (expected 1200-1800)")
        all_passed = False
        
    # Check direct answer word count
    if not (45 <= da_words <= 95):
        print(f"WARNING direct answer: {art_id} has {da_words} words (target 60-80 words)")
        
    # Check title len
    if title_len > 60:
        print(f"FAIL title length: {art_id} title is {title_len} chars (expected < 60)")
        all_passed = False
        
    # Check meta description len
    if meta_desc_len > 160:
        print(f"FAIL meta description length: {art_id} meta_description is {meta_desc_len} chars (expected < 160)")
        all_passed = False
        
    print(f"[{a['id']}] {words}w | DA: {da_words}w | T: {title_len}c | M: {meta_desc_len}c | Category: {cat}")

print("\n--- Summary ---")
print(f"Total categories: {len(categories)}")
for c in sorted(categories):
    count = sum(1 for a in all_articles if a["category"] == c)
    print(f"  • {c} ({count} articles)")

if all_passed:
    print("\n>>> ALL VALIDATION CHECKS PASSED PERFECTLY! <<<")
else:
    print("\n>>> VALIDATION FAILED! <<<")
