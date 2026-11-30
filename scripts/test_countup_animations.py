import asyncio
import os
import sys
import json
import time
from playwright.async_api import async_playwright

BASE_URL = "http://localhost:3000"
SCREENSHOTS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "screenshots"))
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

async def test_countup_and_animations():
    print("=" * 70)
    print("  VERIFY COUNTUPNUMBER, ANIMATIONS & VIP IMAGE V6")
    print("=" * 70)

    results = {
        "stats_countup": False,
        "stats_final_values": {},
        "intermediate_values_observed": False,
        "layout_shift_score": 0.0,
        "console_errors": [],
        "vip_image_v6": False,
        "vip_dimensions": {},
        "screenshots": []
    }

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            viewport={"width": 1440, "height": 900},
            device_scale_factor=2
        )
        page = await context.new_page()

        page.on("console", lambda msg: (
            results["console_errors"].append(f"[{msg.type.upper()}] {msg.text}")
            if msg.type == "error" else None
        ))
        page.on("pageerror", lambda err: results["console_errors"].append(f"[UNCAUGHT] {err}"))

        print(f"Loading {BASE_URL}...")
        resp = await page.goto(BASE_URL, wait_until="networkidle", timeout=30000)
        await page.wait_for_selector("#root > div", timeout=10000)

        # Setup CLS listener
        await page.evaluate("""() => {
            window.__cls_score = 0;
            try {
                const observer = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (!entry.hadRecentInput) {
                            window.__cls_score += entry.value;
                        }
                    }
                });
                observer.observe({ type: 'layout-shift', buffered: true });
            } catch (e) {
                console.warn('CLS observer error:', e);
            }
        }""")

        # -------------------------------------------------------------
        # 1. Inspect Stats Bar before & during scroll
        # -------------------------------------------------------------
        print("\n--- [CHECK 1] Stats Bar & CountUpNumber ---")
        stats_section = page.locator("section:has-text('Happy Clients'), section:has-text('Years of Experience')").first
        has_stats = await stats_section.count() > 0

        if has_stats:
            # Query the 4 number elements
            num_locators = stats_section.locator("span.font-serif")
            num_count = await num_locators.count()
            print(f"Found {num_count} number containers in stats section.")

            initial_texts = [await num_locators.nth(i).inner_text() for i in range(min(num_count, 4))]
            print(f"Pre-scroll numbers: {initial_texts}")

            # Scroll into view
            print("Scrolling stats section into view...")
            await stats_section.scroll_into_view_if_needed()

            # Sample numbers across 2.5 seconds to detect count-up progression
            samples = []
            start_time = time.time()
            for _ in range(12):
                await page.wait_for_timeout(200)
                current_texts = [await num_locators.nth(i).inner_text() for i in range(min(num_count, 4))]
                samples.append(current_texts)
            
            final_texts = [await num_locators.nth(i).inner_text() for i in range(min(num_count, 4))]
            print(f"Post-scroll final numbers: {final_texts}")
            print(f"Sample progression: {samples[:4]} ... {samples[-2:]}")

            results["stats_final_values"] = {
                "stat_10": final_texts[0] if len(final_texts) > 0 else "",
                "stat_5000": final_texts[1] if len(final_texts) > 1 else "",
                "stat_15": final_texts[2] if len(final_texts) > 2 else "",
                "stat_200": final_texts[3] if len(final_texts) > 3 else ""
            }

            # Check if intermediate values differed from final or initial (indicating animation)
            all_first_vals = [s[0] for s in samples if len(s) > 0]
            dynamic_count = len(set(all_first_vals)) > 1 or (len(initial_texts) > 0 and initial_texts[0] != final_texts[0])
            results["intermediate_values_observed"] = dynamic_count

            # Verify final values match requirements: 10+, 5,000+, 15+, 200+
            val_10_ok = "10" in results["stats_final_values"]["stat_10"]
            val_5000_ok = ("5,000" in results["stats_final_values"]["stat_5000"] or "5000" in results["stats_final_values"]["stat_5000"])
            val_15_ok = "15" in results["stats_final_values"]["stat_15"]
            val_200_ok = "200" in results["stats_final_values"]["stat_200"]

            results["stats_countup"] = val_10_ok and val_5000_ok and val_15_ok and val_200_ok
            print(f"Stats values valid: {results['stats_countup']} (Dynamic animation detected: {dynamic_count})")

            # Capture stats screenshot
            stats_shot = os.path.join(SCREENSHOTS_DIR, "stats_bar_countup.png")
            await stats_section.screenshot(path=stats_shot)
            results["screenshots"].append(stats_shot)
            print(f"Saved stats bar screenshot: {stats_shot}")
        else:
            print("ERROR: Stats section not found!")

        # -------------------------------------------------------------
        # 2. Cumulative Layout Shift (CLS)
        # -------------------------------------------------------------
        print("\n--- [CHECK 2] Cumulative Layout Shift & Smoothness ---")
        cls_score = await page.evaluate("() => window.__cls_score || 0")
        results["layout_shift_score"] = float(cls_score)
        print(f"Cumulative Layout Shift Score: {cls_score:.4f} (Ideal: < 0.05)")

        # -------------------------------------------------------------
        # 3. VIP Image v6 Verification (pricing_vip.jpg?v=6)
        # -------------------------------------------------------------
        print("\n--- [CHECK 3] VIP Card Image images/pricing_vip.jpg?v=6 ---")
        vip_img = page.locator("img[src*='pricing_vip.jpg']").first
        if await vip_img.count() > 0:
            await vip_img.scroll_into_view_if_needed()
            await page.wait_for_timeout(800)
            img_data = await page.evaluate("""() => {
                const img = document.querySelector("img[src*='pricing_vip.jpg']");
                if (!img) return null;
                return {
                    src: img.src,
                    has_v6: img.src.includes('v=6'),
                    naturalWidth: img.naturalWidth,
                    naturalHeight: img.naturalHeight,
                    complete: img.complete
                };
            }""")
            print("VIP Image data:", json.dumps(img_data, indent=2))
            if img_data:
                results["vip_dimensions"] = {
                    "naturalWidth": img_data["naturalWidth"],
                    "naturalHeight": img_data["naturalHeight"],
                    "has_v6": img_data["has_v6"]
                }
                results["vip_image_v6"] = (
                    img_data["has_v6"] and
                    img_data["naturalWidth"] == 1200 and
                    img_data["naturalHeight"] == 900
                )
                print(f"VIP Image v6 verified (1200x900): {results['vip_image_v6']}")

                # Screenshot VIP card
                pricing_card = page.locator(".arch-card:has(img[src*='pricing_vip.jpg'])").first
                if await pricing_card.count() > 0:
                    vip_shot = os.path.join(SCREENSHOTS_DIR, "pricing_vip_v6_card.png")
                    await pricing_card.screenshot(path=vip_shot)
                    results["screenshots"].append(vip_shot)
                    print(f"Saved VIP card screenshot: {vip_shot}")
        else:
            print("ERROR: VIP image element not found!")

        # Filter critical console errors
        critical_errors = [
            err for err in results["console_errors"]
            if not any(ign in err for ign in ["favicon.ico", "youtube.com", "doubleclick.net", "google-analytics"])
        ]
        results["critical_console_errors"] = critical_errors
        print(f"\nCritical console errors: {len(critical_errors)}")
        for err in critical_errors:
            print(f"  [ERROR] {err}")

        await browser.close()

    print("\n" + "=" * 70)
    print("  SUMMARY OF RESULTS")
    print("=" * 70)
    print(f"1. Stats CountUp values: {results['stats_final_values']}")
    print(f"   Dynamic animation detected: {results['intermediate_values_observed']}")
    print(f"2. Layout Shift Score: {results['layout_shift_score']:.4f}")
    print(f"3. VIP Image v6 (1200x900): {results['vip_image_v6']} -> {results['vip_dimensions']}")
    print(f"4. Console errors: {len(results.get('critical_console_errors', []))}")
    print("=" * 70)

    # Save results
    out_path = os.path.join(SCREENSHOTS_DIR, "countup_verification.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2)
    print(f"Saved results to {out_path}")

    return results

if __name__ == "__main__":
    asyncio.run(test_countup_and_animations())
