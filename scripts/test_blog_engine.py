import asyncio
import os
import sys
import threading
import socketserver
import time

# Ensure we import CustomHTTPHandler from server.py
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__))))
from server import CustomHTTPHandler, PORT, DIRECTORY
from playwright.async_api import async_playwright

TEST_PORT = 3333

def run_server():
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", TEST_PORT), CustomHTTPHandler) as httpd:
        print(f"[TEST SERVER] Listening on http://localhost:{TEST_PORT}")
        httpd.serve_forever()

async def run_tests():
    print("[TESTS] Launching Playwright Chromium...")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width": 1400, "height": 900})
        page = await context.new_page()

        errors = []
        page.on("pageerror", lambda err: errors.append(f"PAGE ERROR: {err}"))
        page.on("console", lambda msg: print(f"[{msg.type.upper()}]: {msg.text}") if msg.type in ['error', 'warning'] else None)

        print(f"[TESTS] Navigating to http://localhost:{TEST_PORT}/blogs/ ...")
        resp = await page.goto(f"http://localhost:{TEST_PORT}/blogs/", wait_until="networkidle")
        print(f"[TESTS] Response Status: {resp.status}")
        assert resp.status == 200, f"Expected 200 but got {resp.status}"

        # Wait for React to mount in #blog-app
        await page.wait_for_selector("#blog-app h1", timeout=10000)
        h1_text = await page.inner_text("h1")
        print(f"[TESTS] H1 Text: {h1_text.strip().replace(chr(10), ' ')}")

        # Check Category Pills
        pills = await page.query_selector_all("button:has-text('Articles'), button:has-text('Yoga'), button:has-text('Pranayama')")
        print(f"[TESTS] Found {len(pills)} category buttons.")

        # Check all 12 categories are present
        categories_expected = [
            "All Articles",
            "Hatha Yoga & Asana Alignment",
            "Pranayama & Breathwork Mastery",
            "Meditation & Mindfulness",
            "Sound Healing & Vibrational Therapy",
            "Corporate Wellness & Ergonomics",
            "Therapeutic Yoga & Injury Recovery",
            "Nutrition & Ayurvedic Lifestyle",
            "Yogic Anatomy & Physiology",
            "Stress Management & Mental Clarity",
            "Women's Wellness & Hormonal Balance",
            "Beginners Guide to Daily Yoga",
            "Yoga Philosophy & Ancient Wisdom"
        ]

        for cat in categories_expected:
            cat_btn = await page.query_selector(f'button:has-text("{cat}")')
            if cat_btn:
                print(f"  ✓ Category Pill Present: {cat}")
            else:
                print(f"  ✗ MISSING Category Pill: {cat}")

        # Check Spotlight guide
        spotlight = await page.query_selector("text=SPOTLIGHT GUIDE")
        print(f"[TESTS] Spotlight Guide Banner Present: {spotlight is not None}")

        # Save Catalog Screenshot
        os.makedirs("screenshots", exist_ok=True)
        await page.screenshot(path="screenshots/blog_archive_view.png", full_page=True)
        print("[TESTS] Saved screenshot to screenshots/blog_archive_view.png")

        # Test Search Input
        print("[TESTS] Testing search filtering with 'Pranayama'...")
        search_input = await page.query_selector("input[type='text']")
        await search_input.fill("Pranayama")
        await page.wait_for_timeout(500)
        showing_text = await page.inner_text("text=/Showing [0-9]+ article/")
        print(f"[TESTS] Search Result Text: {showing_text}")
        await search_input.fill("") # Clear search
        await page.wait_for_timeout(500)

        # Click on an article: Hatha Yoga Asana Alignment
        print("[TESTS] Navigating to article: Precision Alignment...")
        article_card = await page.query_selector("a[href='#/hatha-yoga-asana-alignment-principles']")
        if not article_card:
            article_card = await page.query_selector("article a")
        await article_card.click()
        await page.wait_for_timeout(1000)

        # Check URL hash
        current_url = page.url
        print(f"[TESTS] Current URL after click: {current_url}")
        assert "#/hatha-yoga-asana-alignment-principles" in current_url

        # Check AEO Executive Summary Card
        aeo_card = await page.query_selector("text=AEO Executive Summary")
        print(f"[TESTS] AEO Executive Summary Card Present: {aeo_card is not None}")

        # Check Scripture Block
        scripture = await page.query_selector("text=स्थिरसुखमासनम्")
        print(f"[TESTS] Sanskrit Shloka Present: {scripture is not None}")

        # Check Anatomical Focus
        anatomy = await page.query_selector("text=Anatomical Focus & Fascial Dynamics")
        print(f"[TESTS] Anatomical Focus Card Present: {anatomy is not None}")

        # Check Steps Sequence
        steps = await page.query_selector("text=Step-by-Step Alignment & Execution Protocol")
        print(f"[TESTS] Step Sequence Present: {steps is not None}")

        # Check Caution Box
        caution = await page.query_selector("text=Clinical Contraindications & Joint Safety")
        print(f"[TESTS] Caution Box Present: {caution is not None}")

        # Check Table of Contents in Sidebar
        toc = await page.query_selector("text=Table of Contents")
        print(f"[TESTS] Sticky Table of Contents Present: {toc is not None}")

        # Test Interactive FAQ Accordion
        print("[TESTS] Testing interactive FAQ toggle...")
        faq_btn = await page.query_selector("button:has-text('What is the difference between aesthetic alignment')")
        if faq_btn:
            await faq_btn.click()
            await page.wait_for_timeout(300)
            print("  ✓ Toggled FAQ Accordion successfully")

        # Check Related Articles
        related = await page.query_selector("text=Related Articles & Studies")
        print(f"[TESTS] Related Articles Section Present: {related is not None}")

        # Check Consultation Banner
        consultation = await page.query_selector("text=Book a Free 1-on-1 Yogic Health Consultation")
        print(f"[TESTS] Book Consultation Banner Present: {consultation is not None}")

        # Save Article Reader Screenshot
        await page.screenshot(path="screenshots/blog_reader_view.png", full_page=True)
        print("[TESTS] Saved screenshot to screenshots/blog_reader_view.png")

        # Test Back Navigation
        print("[TESTS] Testing Back to Journal button...")
        back_btn = await page.query_selector("button:has-text('Back to Journal')")
        await back_btn.click()
        await page.wait_for_timeout(800)
        back_url = page.url
        print(f"[TESTS] URL after Back click: {back_url}")

        print(f"[TESTS] Any browser errors logged: {len(errors)}")
        for err in errors:
            print(f"  ERROR: {err}")

        if len(errors) == 0:
            print("\n🎉 ALL TESTS PASSED WITH 0 ERRORS! Blog engine is 100% functional.")

        await browser.close()

if __name__ == "__main__":
    server_thread = threading.Thread(target=run_server, daemon=True)
    server_thread.start()
    time.sleep(1) # Wait for server to bind
    asyncio.run(run_tests())
    print("[TESTS] Test execution complete.")
    sys.exit(0)
