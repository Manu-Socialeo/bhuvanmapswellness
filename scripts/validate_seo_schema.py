#!/usr/bin/env python3
"""
SEO & Schema Integrity Validator for 'Yoga with Bhuvan'
Validates index.html against:
  1. Title tag exact match
  2. OpenGraph metadata tags
  3. Twitter Card metadata tags
  4. JSON-LD Schema syntax and semantic structure (@graph: WebSite, YogaStudio, Course, FAQPage)
  5. WhatsApp links across index.html (verifying phone number 916364215251)
  6. Floating WhatsApp button accessibility and target attributes
"""

import sys
import re
import json
import os
from html.parser import HTMLParser

class SEOSchemaValidator:
    def __init__(self, html_path="index.html"):
        self.html_path = html_path
        with open(html_path, "r", encoding="utf-8") as f:
            self.content = f.read()
        self.results = []
        self.errors = []
        self.warnings = []

    def log_success(self, check_name, detail):
        self.results.append((True, check_name, detail))

    def log_failure(self, check_name, detail):
        self.results.append((False, check_name, detail))
        self.errors.append(f"[{check_name}] {detail}")

    def log_warning(self, check_name, detail):
        self.warnings.append(f"[{check_name}] {detail}")

    def check_title(self):
        expected_title = "Bhuvan Maps Wellness | Authentic Mysore Yoga by Bhuvan H L (Mysuru)"
        match = re.search(r"<title>(.*?)</title>", self.content, re.IGNORECASE | re.DOTALL)
        if not match:
            self.log_failure("Page Title", "No <title> tag found in HTML")
            return
        actual_title = match.group(1).strip()
        if actual_title == expected_title:
            self.log_success("Page Title", f"Exact match: '{actual_title}'")
        else:
            self.log_failure("Page Title", f"Mismatch: expected '{expected_title}', found '{actual_title}'")

    def check_opengraph(self):
        og_checks = {
            "og:site_name": "Bhuvan Maps Wellness",
            "og:title": "Bhuvan Maps Wellness | Authentic Mysore Yoga by Bhuvan H L (Mysuru)",
            "og:description": None,  # Check presence and brand alignment
            "og:image": None         # Check presence and accessibility
        }
        
        # Extract all og meta tags
        og_pattern = re.compile(r'<meta\s+property=["\'](og:[^"\']+)["\']\s+content=["\'](.*?)["\']', re.IGNORECASE)
        found_og = dict(og_pattern.findall(self.content))
        
        # Check reverse attribute order if any: <meta content="..." property="og:..." />
        og_rev_pattern = re.compile(r'<meta\s+content=["\'](.*?)["\']\s+property=["\'](og:[^"\']+)["\']', re.IGNORECASE)
        for val, prop in og_rev_pattern.findall(self.content):
            found_og[prop] = val

        for tag, expected_val in og_checks.items():
            if tag not in found_og:
                self.log_failure("OpenGraph", f"Missing <meta property='{tag}'>")
                continue
            
            actual_val = found_og[tag]
            if expected_val:
                if actual_val == expected_val:
                    self.log_success("OpenGraph", f"{tag} matches: '{actual_val}'")
                elif expected_val.lower() in actual_val.lower() or "bhuvan maps wellness" in actual_val.lower():
                    self.log_success("OpenGraph", f"{tag} contains expected text: '{actual_val}'")
                else:
                    self.log_failure("OpenGraph", f"{tag} mismatch: expected '{expected_val}', found '{actual_val}'")
            else:
                if "Bhuvan Maps Wellness" in actual_val or "Yoga with Bhuvan" in actual_val or tag == "og:image":
                    self.log_success("OpenGraph", f"{tag} present: '{actual_val[:60]}...'")
                else:
                    self.log_warning("OpenGraph", f"{tag} does not contain 'Bhuvan Maps Wellness': '{actual_val}'")

    def check_twitter_cards(self):
        expected = {
            "twitter:card": "summary_large_image",
            "twitter:site": "@bhuvanmapswellness",
            "twitter:creator": "@bhuvanmapswellness"
        }
        # Find meta name="twitter:..."
        tw_pattern = re.compile(r'<meta\s+(?:name|property)=["\'](twitter:[^"\']+)["\']\s+content=["\'](.*?)["\']', re.IGNORECASE)
        found_tw = dict(tw_pattern.findall(self.content))
        
        # Reverse order
        tw_rev_pattern = re.compile(r'<meta\s+content=["\'](.*?)["\']\s+(?:name|property)=["\'](twitter:[^"\']+)["\']', re.IGNORECASE)
        for val, prop in tw_rev_pattern.findall(self.content):
            found_tw[prop] = val

        for tag, exp in expected.items():
            if tag not in found_tw:
                self.log_failure("Twitter Card", f"Missing meta tag: {tag}")
            elif found_tw[tag] != exp:
                self.log_failure("Twitter Card", f"{tag} mismatch: expected '{exp}', got '{found_tw[tag]}'")
            else:
                self.log_success("Twitter Card", f"{tag} matches: '{found_tw[tag]}'")

    def check_json_ld(self):
        scripts = re.findall(r'<script\s+type=["\']application/ld\+json["\']>(.*?)</script>', self.content, re.DOTALL)
        if not scripts:
            self.log_failure("JSON-LD", "No <script type='application/ld+json'> tags found")
            return

        for idx, script_content in enumerate(scripts):
            try:
                data = json.loads(script_content)
                self.log_success("JSON-LD Syntax", f"Block {idx+1} parsed successfully as valid JSON")
            except json.JSONDecodeError as e:
                self.log_failure("JSON-LD Syntax", f"Block {idx+1} JSON decode error: {e}")
                continue

            # Validate @context and @graph
            if data.get("@context") != "https://schema.org":
                self.log_failure("JSON-LD @context", f"Expected 'https://schema.org', got {data.get('@context')}")
            else:
                self.log_success("JSON-LD @context", "Valid @context 'https://schema.org'")

            if "@graph" not in data or not isinstance(data["@graph"], list):
                self.log_failure("JSON-LD @graph", "Missing @graph array")
                continue

            graph = data["@graph"]
            types_found = {}
            for item in graph:
                if isinstance(item, dict):
                    t = item.get("@type")
                    if isinstance(t, list):
                        for sub_t in t:
                            types_found[sub_t] = item
                    elif isinstance(t, str):
                        types_found[t] = item
            
            required_types = ["WebSite", "YogaStudio", "Course", "FAQPage"]
            for req_type in required_types:
                if req_type in types_found:
                    self.log_success("JSON-LD Entity", f"Entity type '{req_type}' found")
                else:
                    self.log_failure("JSON-LD Entity", f"Entity type '{req_type}' missing in @graph")

            # Check YogaStudio details
            if "YogaStudio" in types_found:
                studio = types_found["YogaStudio"]
                name = studio.get("name")
                tel = studio.get("telephone")
                logo = studio.get("logo")

                if name in ["Bhuvan Maps Wellness", "Yoga with Bhuvan"]:
                    self.log_success("JSON-LD YogaStudio", f"Studio name is correct: '{name}'")
                else:
                    self.log_failure("JSON-LD YogaStudio", f"Expected name 'Bhuvan Maps Wellness', found '{name}'")

                if tel == "+916364215251":
                    self.log_success("JSON-LD YogaStudio", f"Studio telephone is correct: '{tel}'")
                else:
                    self.log_failure("JSON-LD YogaStudio", f"Expected telephone '+916364215251', found '{tel}'")

                # Check logo
                if logo and ("logo_badge.png" in logo or "logo" in logo.lower()):
                    self.log_success("JSON-LD YogaStudio", f"Studio logo path present: '{logo}'")
                    # Check if local file exists if local url
                    local_match = re.search(r"/(images/[^\"\']+)", logo)
                    if local_match:
                        local_path = local_match.group(1)
                        if os.path.exists(local_path):
                            self.log_success("JSON-LD Logo File", f"Local logo file exists at '{local_path}'")
                        else:
                            self.log_warning("JSON-LD Logo File", f"Referenced local path '{local_path}' not found on disk")
                else:
                    self.log_failure("JSON-LD YogaStudio", f"Logo missing or invalid: '{logo}'")

            # Check Course entity
            if "Course" in types_found:
                course = types_found["Course"]
                if course.get("name") and course.get("offers"):
                    self.log_success("JSON-LD Course", f"Course valid: '{course.get('name')}', {len(course.get('offers', []))} offers")
                else:
                    self.log_warning("JSON-LD Course", "Course missing name or offers")

            # Check FAQPage entity
            if "FAQPage" in types_found:
                faq = types_found["FAQPage"]
                entities = faq.get("mainEntity", [])
                if entities and len(entities) > 0:
                    self.log_success("JSON-LD FAQPage", f"FAQPage valid with {len(entities)} questions")
                else:
                    self.log_failure("JSON-LD FAQPage", "FAQPage mainEntity is empty")

    def check_whatsapp_links(self):
        # Match all wa.me and whatsapp links in href
        # Also check javascript variables or strings if any
        href_matches = re.findall(r'href=["\']([^"\']*(?:wa\.me|whatsapp)[^"\']*)["\']', self.content, re.IGNORECASE)
        
        target_phone = "916364215251"
        target_phone_formatted = "+916364215251"

        if not href_matches:
            self.log_failure("WhatsApp Links", "No WhatsApp links found in document")
            return

        self.log_success("WhatsApp Links Count", f"Found {len(href_matches)} WhatsApp href links")

        for idx, link in enumerate(href_matches):
            if "wa.me/" in link:
                # check number following wa.me/
                phone_part = link.split("wa.me/")[1].split("?")[0].replace("+", "").replace("-", "").replace(" ", "")
                if phone_part == target_phone:
                    self.log_success("WhatsApp Link Phone", f"Link #{idx+1} uses correct phone '{phone_part}' ({link[:60]}...)")
                else:
                    self.log_failure("WhatsApp Link Phone", f"Link #{idx+1} uses wrong phone '{phone_part}': {link}")
            elif "phone=" in link:
                phone_param = re.search(r'phone=([^&"\']+)', link)
                if phone_param:
                    p = phone_param.group(1).replace("+", "").replace("-", "").replace(" ", "")
                    if p == target_phone:
                        self.log_success("WhatsApp Link Phone", f"Link #{idx+1} uses correct phone '{p}'")
                    else:
                        self.log_failure("WhatsApp Link Phone", f"Link #{idx+1} uses wrong phone '{p}': {link}")

        # Also search for any stray references to old whatsapp number if any exists in script / HTML
        old_numbers = ["918660309990", "8660309990", "919876543210"]
        for old in old_numbers:
            if old in self.content:
                self.log_failure("Old Phone Detected", f"Found obsolete phone reference '{old}' in index.html!")

    def check_floating_whatsapp_button(self):
        # Look for floating WhatsApp button
        # Usually contains fixed bottom- right- or z-50 with wa.me or floating
        floating_matches = re.findall(r'<a\s+[^>]*href=["\'][^"\']*wa\.me[^"\']*["\'][^>]*>', self.content, re.IGNORECASE)
        
        found_floating = False
        for tag in floating_matches:
            # Check for floating classes (fixed, bottom, right, z-50, etc.)
            if "fixed" in tag or "floating" in tag or "z-50" in tag or "z-40" in tag:
                found_floating = True
                has_aria_label = 'aria-label=' in tag
                has_target = 'target="_blank"' in tag or "target='_blank'" in tag
                has_rel = 'rel=' in tag and 'noopener' in tag

                aria_val = re.search(r'aria-label=["\'](.*?)["\']', tag)
                aria_text = aria_val.group(1) if aria_val else ""

                if has_aria_label and aria_text:
                    self.log_success("Floating WA Button", f"aria-label attribute present: '{aria_text}'")
                else:
                    self.log_failure("Floating WA Button", "Missing or empty aria-label attribute on floating WhatsApp button")

                if has_target:
                    self.log_success("Floating WA Button", "target='_blank' attribute present")
                else:
                    self.log_failure("Floating WA Button", "Missing target='_blank' attribute on floating WhatsApp button")

                if has_rel:
                    self.log_success("Floating WA Button", "rel attribute includes 'noopener' for security")
                else:
                    self.log_warning("Floating WA Button", "rel='noopener noreferrer' recommended on target='_blank'")

        if not found_floating:
            self.log_failure("Floating WA Button", "Could not locate a floating WhatsApp button with fixed positioning")

    def check_all_phone_occurrences(self):
        # Scan for any phone numbers or whatsapp references
        phone_matches = set(re.findall(r'(\+?91[\d\s-]{10,14}|\b[6-9]\d{9}\b)', self.content))
        self.log_success("Phone Scan", f"Detected potential phone tokens: {sorted(list(phone_matches))}")
        for p in phone_matches:
            clean = re.sub(r'[\s\-\+]', '', p)
            if clean in ["916364215251", "6364215251"]:
                self.log_success("Phone Match", f"Verified active number token: '{p}'")
            elif len(clean) == 10 or (len(clean) == 12 and clean.startswith("91")):
                self.log_warning("Phone Check", f"Found other phone-like sequence: '{p}'")

    def run_all(self):
        print("="*60)
        print("  YOGA WITH BHUVAN - SEO & SCHEMA INTEGRITY AUDIT")
        print("="*60)
        
        self.check_title()
        self.check_opengraph()
        self.check_twitter_cards()
        self.check_json_ld()
        self.check_whatsapp_links()
        self.check_floating_whatsapp_button()
        self.check_all_phone_occurrences()

        print("\n--- AUDIT RESULTS ---")
        for success, check, detail in self.results:
            status = "PASS" if success else "FAIL"
            print(f"[{status}] {check}: {detail}")

        if self.warnings:
            print("\n--- WARNINGS ---")
            for w in self.warnings:
                print(f"[WARN] {w}")

        print("\n" + "="*60)
        print(f"Total Checks: {len(self.results)} | Passed: {len([r for r in self.results if r[0]])} | Failed: {len(self.errors)} | Warnings: {len(self.warnings)}")
        print("="*60)
        return len(self.errors) == 0

if __name__ == "__main__":
    target_files = [sys.argv[1]] if len(sys.argv) > 1 else ["index.html", "public/index.html"]
    all_passed = True
    for target in target_files:
        if os.path.exists(target):
            print(f"\nScanning: {target}")
            validator = SEOSchemaValidator(target)
            success = validator.run_all()
            if not success:
                all_passed = False
    sys.exit(0 if all_passed else 1)
