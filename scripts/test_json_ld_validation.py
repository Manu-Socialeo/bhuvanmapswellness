#!/usr/bin/env python3
"""
JSON-LD Syntax and Schema.org semantic validation script.
Validates index.html and public/index.html.
"""

import json
import re
import sys
import os

EXPECTED_OG_IMAGE = "https://www.bhuvanmapswellness.com/images/og_share.jpg?v=4"

def validate_file(filepath):
    print(f"=== Validating {filepath} ===")
    assert os.path.exists(filepath), f"File not found: {filepath}"
    
    with open(filepath, "r", encoding="utf-8") as f:
        html = f.read()

    # Verify Title
    title_match = re.search(r"<title>(.*?)</title>", html)
    assert title_match, "Title tag missing!"
    expected_title = "Bhuvan Maps Wellness | Authentic Mysore Yoga by Bhuvan H L (Mysuru)"
    assert title_match.group(1).strip() == expected_title, f"Title mismatch: got '{title_match.group(1).strip()}'"
    print(f"  [OK] <title>: {title_match.group(1).strip()}")

    # Verify Meta Description
    desc_match = re.search(r'<meta\s+name="description"\s+content="(.*?)"', html)
    assert desc_match, "Meta description missing!"
    assert "Bhuvan Maps Wellness" in desc_match.group(1)
    print(f"  [OK] <meta name=\"description\">: {desc_match.group(1)[:70]}...")

    # Verify Keywords
    kw_match = re.search(r'<meta\s+name="keywords"\s+content="(.*?)"', html)
    assert kw_match, "Meta keywords missing!"
    assert "Bhuvan Maps Wellness" in kw_match.group(1)
    print(f"  [OK] <meta name=\"keywords\">: {kw_match.group(1)[:70]}...")

    # Verify Apple mobile web app title
    apple_match = re.search(r'<meta\s+name="apple-mobile-web-app-title"\s+content="(.*?)"', html)
    assert apple_match, "apple-mobile-web-app-title missing!"
    assert apple_match.group(1) == "Bhuvan Maps Wellness"
    print(f"  [OK] apple-mobile-web-app-title: {apple_match.group(1)}")

    # Verify OpenGraph tags
    og_site = re.search(r'<meta\s+property="og:site_name"\s+content="(.*?)"', html)
    assert og_site and og_site.group(1) == "Bhuvan Maps Wellness"
    og_title = re.search(r'<meta\s+property="og:title"\s+content="(.*?)"', html)
    assert og_title and "Bhuvan Maps Wellness" in og_title.group(1)
    og_url = re.search(r'<meta\s+property="og:url"\s+content="(.*?)"', html)
    assert og_url and og_url.group(1) == "https://www.bhuvanmapswellness.com/"
    
    # Verify OpenGraph WhatsApp image tags
    og_img = re.search(r'<meta\s+property="og:image"\s+content="(.*?)"', html)
    assert og_img and og_img.group(1) == EXPECTED_OG_IMAGE, f"og:image mismatch: {og_img.group(1) if og_img else None}"
    og_sec = re.search(r'<meta\s+property="og:image:secure_url"\s+content="(.*?)"', html)
    assert og_sec and og_sec.group(1) == EXPECTED_OG_IMAGE
    og_type = re.search(r'<meta\s+property="og:image:type"\s+content="(.*?)"', html)
    assert og_type and og_type.group(1) == "image/jpeg"
    og_w = re.search(r'<meta\s+property="og:image:width"\s+content="(.*?)"', html)
    assert og_w and og_w.group(1) == "1200"
    og_h = re.search(r'<meta\s+property="og:image:height"\s+content="(.*?)"', html)
    assert og_h and og_h.group(1) == "630"
    og_alt = re.search(r'<meta\s+property="og:image:alt"\s+content="(.*?)"', html)
    assert og_alt and "Bhuvan Maps Wellness" in og_alt.group(1)
    print("  [OK] OpenGraph tags (including WhatsApp og:image specifications) verified.")

    # Verify Twitter
    tw_title = re.search(r'<meta\s+name="twitter:title"\s+content="(.*?)"', html)
    assert tw_title and "Bhuvan Maps Wellness" in tw_title.group(1)
    tw_img = re.search(r'<meta\s+name="twitter:image"\s+content="(.*?)"', html)
    assert tw_img and tw_img.group(1) == EXPECTED_OG_IMAGE
    print("  [OK] Twitter Card tags verified.")

    # Extract JSON-LD
    matches = re.findall(r'<script\s+type=["\']application/ld\+json["\']>(.*?)</script>', html, re.DOTALL)
    assert matches, "No JSON-LD script found!"
    print(f"  Found {len(matches)} JSON-LD blocks.")

    for i, m in enumerate(matches):
        data = json.loads(m.strip())
        print(f"  Block {i+1} parsed successfully as 100% valid JSON! @context = {data.get('@context')}")
        assert "@graph" in data, "Missing @graph"
        graph = data["@graph"]
        print(f"  @graph contains {len(graph)} top-level entities:")
        
        entities_by_type = {}
        for entity in graph:
            t = entity.get("@type")
            if isinstance(t, list):
                key = "/".join(t)
            else:
                key = str(t)
            entities_by_type.setdefault(key, []).append(entity)
            name_val = entity.get("name", entity.get("@id"))
            print(f"    - {key}: {name_val}")

        # 1. Verify WebSite
        assert "WebSite" in entities_by_type
        ws = entities_by_type["WebSite"][0]
        assert ws["name"] == "Bhuvan Maps Wellness"
        assert ws["url"] == "https://www.bhuvanmapswellness.com/"
        assert ws["image"] == EXPECTED_OG_IMAGE
        print("    [PASSED] WebSite verified (including image).")

        # 2. Verify Studio/LocalBusiness/YogaStudio
        studio_key = [k for k in entities_by_type if "YogaStudio" in k][0]
        studio = entities_by_type[studio_key][0]
        assert studio["name"] == "Bhuvan Maps Wellness"
        assert studio["telephone"] == "+916364215251"
        assert studio["email"] == "bhuvanyoga@bhuvanmapswellness.com"
        assert studio["image"] == EXPECTED_OG_IMAGE
        assert studio["geo"]["latitude"] == 12.2958 and studio["geo"]["longitude"] == 76.6394
        assert "1,499" in studio["priceRange"]
        assert "INR" in studio["currenciesAccepted"]
        print("    [PASSED] YogaStudio / HealthAndBeautyBusiness / LocalBusiness verified (including image).")

        # 3. Verify Person
        assert "Person" in entities_by_type
        person = entities_by_type["Person"][0]
        assert person["name"] == "Bhuvan H L"
        assert person["telephone"] == "+916364215251"
        assert person["email"] == "bhuvanyoga@bhuvanmapswellness.com"
        assert person["image"] == EXPECTED_OG_IMAGE
        print("    [PASSED] Person (Bhuvan H L) verified (including image).")

        # 4. Verify Course
        course_key = [k for k in entities_by_type if "Course" in k][0]
        course = entities_by_type[course_key][0]
        assert any(term in course["name"] for term in ["Google Meet", "Zoom"])
        assert len(course["offers"]) == 2
        print("    [PASSED] Course / EducationalOccupationalProgram verified.")

        # 5. Verify 5 VideoObjects
        assert "VideoObject" in entities_by_type
        vids = entities_by_type["VideoObject"]
        assert len(vids) == 5, f"Expected 5 VideoObjects, found {len(vids)}"
        for v in vids:
            print(f"      * {v['name']} (duration: {v['duration']}, embed: {v['embedUrl']})")
        print("    [PASSED] 5 LMS VideoObjects verified.")

        # 6. Verify FAQPage
        assert "FAQPage" in entities_by_type
        faq = entities_by_type["FAQPage"][0]
        faqs = faq.get("mainEntity", [])
        assert len(faqs) == 7, f"Expected 7 FAQs, found {len(faqs)}"
        for q in faqs:
            assert q["@type"] == "Question"
            assert q["acceptedAnswer"]["@type"] == "Answer"
            assert len(q["acceptedAnswer"]["text"]) > 10
        print(f"    [PASSED] FAQPage verified with {len(faqs)} rich QA entities.")

        # 7. Verify BreadcrumbList
        assert "BreadcrumbList" in entities_by_type
        crumbs = entities_by_type["BreadcrumbList"][0]
        assert len(crumbs["itemListElement"]) == 5
        print("    [PASSED] BreadcrumbList verified with 5 breadcrumb items.")

    print(f"\n>>> ALL CHECKS PASSED FOR {filepath}!\n")

def check_og_image_file():
    print("=== Checking OG Image File on Disk for WhatsApp Unfurling ===")
    paths = ["images/og_share.jpg", "public/images/og_share.jpg"]
    for p in paths:
        assert os.path.exists(p), f"Missing {p}"
        size_bytes = os.path.getsize(p)
        size_kb = size_bytes / 1024
        print(f"  {p}: {size_kb:.1f} KB")
        # WhatsApp requirement: strictly under 300KB
        assert size_kb < 300, f"File {p} is {size_kb:.1f} KB which exceeds WhatsApp 300KB limit!"
    print("  [PASSED] OG Image exists and is < 300KB for instant WhatsApp unfurling.\n")

if __name__ == "__main__":
    check_og_image_file()
    validate_file("index.html")
    validate_file("public/index.html")
    print("ALL JSON-LD, OPENGRAPH & WHATSAPP UNFURLING SPECS ARE 100% SATISFIED!")
