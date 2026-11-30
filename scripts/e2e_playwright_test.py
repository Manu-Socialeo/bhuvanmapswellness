import asyncio
import os
import sys
import json
from playwright.async_api import async_playwright

BASE_URL = "http://localhost:3000"
SCREENSHOTS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "screenshots"))
os.makedirs(SCREENSHOTS_DIR, exist_ok=True)

async def run_tests():
    print("=" * 70)
    print("  BHUVAN MAPS WELLNESS - E2E PLAYWRIGHT TEST SUITE")
    print("=" * 70)
    print(f"Target URL: {BASE_URL}")

    test_results = {
        "summary": {"total": 0, "passed": 0, "failed": 0},
        "tests": [],
        "console_errors": [],
        "console_warnings": [],
        "failed_requests": [],
        "screenshots": []
    }

    def record_result(name, passed, details="", error=""):
        test_results["summary"]["total"] += 1
        if passed:
            test_results["summary"]["passed"] += 1
            status = "PASS"
        else:
            test_results["summary"]["failed"] += 1
            status = "FAIL"
        
        entry = {
            "test": name,
            "status": status,
            "details": details,
            "error": error
        }
        test_results["tests"].append(entry)
        marker = " [✓] PASS: " if passed else " [✗] FAIL: "
        print(f"{marker}{name}")
        if details:
            print(f"       Details: {details}")
        if error:
            print(f"       Error:   {error}")

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            viewport={"width": 1440, "height": 900},
            device_scale_factor=2
        )
        page = await context.new_page()

        # Capture console messages
        page.on("console", lambda msg: (
            test_results["console_errors"].append(f"[{msg.type.upper()}] {msg.text}")
            if msg.type == "error" else (
                test_results["console_warnings"].append(f"[{msg.type.upper()}] {msg.text}")
                if msg.type == "warning" else None
            )
        ))
        page.on("pageerror", lambda err: test_results["console_errors"].append(f"[UNCAUGHT] {err}"))

        # Capture failed requests
        page.on("requestfailed", lambda req: (
            test_results["failed_requests"].append(f"{req.url} - {req.failure}")
            if not req.url.endswith("favicon.ico") else None
        ))

        # -----------------------------------------------------------------
        # TEST 1: Page Load & HTTP Status
        # -----------------------------------------------------------------
        try:
            resp = await page.goto(BASE_URL, wait_until="networkidle", timeout=30000)
            status = resp.status if resp else 0
            # Wait for React to render
            await page.wait_for_selector("#root > div", timeout=10000)
            record_result("Page Load & Status 200", status == 200, f"HTTP Status: {status}")
        except Exception as e:
            record_result("Page Load & Status 200", False, error=str(e))
            await browser.close()
            return test_results

        # -----------------------------------------------------------------
        # TEST 2: Page Title
        # -----------------------------------------------------------------
        try:
            title = await page.title()
            has_brand = "Bhuvan Maps Wellness" in title
            record_result("Page Title Contains 'Bhuvan Maps Wellness'", has_brand, f"Title: '{title}'")
        except Exception as e:
            record_result("Page Title Contains 'Bhuvan Maps Wellness'", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 3: Single-line Header with Brand, Nav Links & LMS Button
        #         (No MYSURU subtext, No green announcement bar)
        # -----------------------------------------------------------------
        try:
            header = page.locator("header").first
            header_visible = await header.is_visible()
            
            # Check bounding box height (single-line header should be ~60-80px, < 100px)
            box = await header.bounding_box()
            is_single_line = box is not None and box["height"] < 100

            # Brand name check
            header_text = await header.inner_text()
            has_brand_in_header = "BHUVAN" in header_text and "MAPS" in header_text and "WELLNESS" in header_text
            
            # Subtext check: NO 'MYSURU' in header brand
            # Brand link text specifically
            brand_link = header.locator("a[href='#']").first
            brand_text = await brand_link.inner_text() if await brand_link.count() > 0 else header_text
            no_mysuru_in_brand = "MYSURU" not in brand_text.upper()

            # No green announcement bar above header
            # Check if there is any banner element preceding header
            preceding_sibling_count = await page.evaluate("""() => {
                const header = document.querySelector('header');
                if (!header) return 0;
                let count = 0;
                let el = header.previousElementSibling;
                while (el) {
                    if (el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') count++;
                    el = el.previousElementSibling;
                }
                return count;
            }""")
            no_announcement_bar = preceding_sibling_count == 0

            # Nav links
            nav = header.locator("nav").first
            nav_links = await nav.locator("a").all_inner_texts()
            has_home = any("Home" in t for t in nav_links)
            has_about = any("About" in t for t in nav_links)
            has_classes = any("Classes" in t for t in nav_links)
            has_benefits = any("Benefits" in t for t in nav_links)
            has_lms = any("LMS" in t for t in nav_links)

            # LMS button check
            lms_button = header.locator("#btn-nav-lms, a[href='#lms'], button:has-text('LMS')").first
            lms_exists = await lms_button.count() > 0 and await lms_button.is_visible()

            all_header_pass = (
                header_visible and is_single_line and has_brand_in_header and
                no_mysuru_in_brand and no_announcement_bar and has_home and
                has_about and has_classes and has_benefits and has_lms and lms_exists
            )
            details = (
                f"Height: {box['height'] if box else 'N/A'}px | Single-line: {is_single_line} | "
                f"No MYSURU: {no_mysuru_in_brand} | No Announce Bar: {no_announcement_bar} | "
                f"LMS Button visible: {lms_exists} | Nav links: {nav_links}"
            )
            record_result("Header Layout, Brand, Nav & LMS Button Verification", all_header_pass, details)
        except Exception as e:
            record_result("Header Layout, Brand, Nav & LMS Button Verification", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 4: Core Sections Visibility
        # -----------------------------------------------------------------
        sections = [
            ("Hero Section", "#home, section:has-text('Your Journey')"),
            ("About Us Section", "#about"),
            ("Schedule Section", "#schedule, section:has-text('5:45 AM')"),
            ("Courses / Classes Section", "#classes, #courses"),
            ("Benefits of Yoga Section", "#benefits"),
            ("Video Vault / LMS Section", "#lms, #video-vault"),
            ("Footer Section", "footer, #footer")
        ]
        for name, selector in sections:
            try:
                el = page.locator(selector).first
                count = await el.count()
                visible = await el.is_visible() if count > 0 else False
                record_result(f"Section Presence: {name}", count > 0 and visible, f"Selector: {selector}")
            except Exception as e:
                record_result(f"Section Presence: {name}", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 5: Benefits Center Arch Image loads images/benefits_prayer_pose.jpg
        # -----------------------------------------------------------------
        try:
            benefits_img = page.locator("#benefits img[src*='benefits_prayer_pose.jpg']").first
            b_exists = await benefits_img.count() > 0
            if b_exists:
                await benefits_img.scroll_into_view_if_needed()
                await page.wait_for_timeout(600)
                img_state = await page.evaluate("""() => {
                    const img = document.querySelector("#benefits img[src*='benefits_prayer_pose.jpg']");
                    if (!img) return null;
                    return {
                        src: img.src,
                        naturalWidth: img.naturalWidth,
                        naturalHeight: img.naturalHeight,
                        complete: img.complete
                    };
                }""")
                loaded = img_state and img_state["complete"] and img_state["naturalWidth"] > 0
                record_result(
                    "Benefits Arch Image Loads (benefits_prayer_pose.jpg)",
                    loaded,
                    f"naturalWidth: {img_state.get('naturalWidth') if img_state else 0}px, naturalHeight: {img_state.get('naturalHeight') if img_state else 0}px"
                )
            else:
                record_result("Benefits Arch Image Loads (benefits_prayer_pose.jpg)", False, error="Image element not found in #benefits")
        except Exception as e:
            record_result("Benefits Arch Image Loads (benefits_prayer_pose.jpg)", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 6: About Us Tall Arch Image loads images/about_bhuvan_studio.jpg
        # -----------------------------------------------------------------
        try:
            about_img = page.locator("#about img[src*='about_bhuvan_studio.jpg']").first
            a_exists = await about_img.count() > 0
            if a_exists:
                await about_img.scroll_into_view_if_needed()
                await page.wait_for_timeout(600)
                img_state = await page.evaluate("""() => {
                    const img = document.querySelector("#about img[src*='about_bhuvan_studio.jpg']");
                    if (!img) return null;
                    return {
                        src: img.src,
                        naturalWidth: img.naturalWidth,
                        naturalHeight: img.naturalHeight,
                        complete: img.complete
                    };
                }""")
                loaded = img_state and img_state["complete"] and img_state["naturalWidth"] > 0
                record_result(
                    "About Us Tall Arch Image Loads (about_bhuvan_studio.jpg)",
                    loaded,
                    f"naturalWidth: {img_state.get('naturalWidth') if img_state else 0}px, naturalHeight: {img_state.get('naturalHeight') if img_state else 0}px"
                )
            else:
                record_result("About Us Tall Arch Image Loads (about_bhuvan_studio.jpg)", False, error="Image element not found in #about")
        except Exception as e:
            record_result("About Us Tall Arch Image Loads (about_bhuvan_studio.jpg)", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 7: VIP 6-Month Card Image loads images/pricing_vip.jpg?v=6 (1200x900)
        # -----------------------------------------------------------------
        try:
            vip_img = page.locator("img[src*='pricing_vip.jpg']").first
            v_exists = await vip_img.count() > 0
            if v_exists:
                await vip_img.scroll_into_view_if_needed()
                await page.wait_for_timeout(800)
                img_state = await page.evaluate("""() => {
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
                loaded = (
                    img_state and img_state["complete"] and
                    img_state["naturalWidth"] == 1200 and
                    img_state["naturalHeight"] == 900 and
                    img_state["has_v6"]
                )
                record_result(
                    "VIP 6-Month Card Image Loads (pricing_vip.jpg?v=6, 1200x900)",
                    loaded,
                    f"naturalWidth: {img_state.get('naturalWidth') if img_state else 0}px, naturalHeight: {img_state.get('naturalHeight') if img_state else 0}px, has v=6: {img_state.get('has_v6') if img_state else False}"
                )
            else:
                record_result("VIP 6-Month Card Image Loads (pricing_vip.jpg?v=6, 1200x900)", False, error="Image element not found")
        except Exception as e:
            record_result("VIP 6-Month Card Image Loads (pricing_vip.jpg?v=6, 1200x900)", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 7b: CountUpNumber in Stats Bar (0 -> 10+, 5,000+, 15+, 200+)
        # -----------------------------------------------------------------
        try:
            stats_sec = page.locator("section:has-text('Happy Clients')").first
            await stats_sec.scroll_into_view_if_needed()
            await page.wait_for_timeout(1800)
            nums = stats_sec.locator("span.font-serif")
            n_count = await nums.count()
            vals = [await nums.nth(i).inner_text() for i in range(min(n_count, 4))]
            has_10 = any("10" in v for v in vals)
            has_5000 = any("5,000" in v or "5000" in v for v in vals)
            has_15 = any("15" in v for v in vals)
            has_200 = any("200" in v for v in vals)
            stats_pass = has_10 and has_5000 and has_15 and has_200
            record_result(
                "Stats Bar CountUpNumber Dynamic Counting (10+, 5,000+, 15+, 200+)",
                stats_pass,
                f"Observed values: {vals}"
            )
        except Exception as e:
            record_result("Stats Bar CountUpNumber Dynamic Counting (10+, 5,000+, 15+, 200+)", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 8: WhatsApp OG Image (og_share.jpg) verification
        # -----------------------------------------------------------------
        try:
            og_meta = await page.evaluate("""() => {
                const tag = document.querySelector("meta[property='og:image']");
                return tag ? tag.content : null;
            }""")
            has_og = og_meta is not None and "og_share.jpg" in og_meta

            # Verify image loads directly via fetch/page evaluation
            img_status = await page.evaluate("""async () => {
                try {
                    const res = await fetch('images/og_share.jpg');
                    return { status: res.status, ok: res.ok };
                } catch (e) {
                    return { status: 0, error: e.toString() };
                }
            }""")
            og_ok = has_og and img_status.get("ok", False)
            record_result(
                "WhatsApp OG Image (og_share.jpg) referenced and accessible",
                og_ok,
                f"Meta content: {og_meta} | Fetch status: {img_status.get('status')}"
            )
        except Exception as e:
            record_result("WhatsApp OG Image (og_share.jpg) referenced and accessible", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 9: Floating WhatsApp Button & Pulsing Dot
        # -----------------------------------------------------------------
        try:
            wa_btn = page.locator("#floating-whatsapp-btn, a[href*='wa.me/916364215251']").last
            wa_visible = await wa_btn.is_visible()
            wa_href = await wa_btn.get_attribute("href")
            has_correct_link = wa_href is not None and "https://wa.me/916364215251" in wa_href

            # Verify badge image
            wa_img = wa_btn.locator("img[src*='whatsapp_logo.png']").first
            wa_img_loaded = False
            if await wa_img.count() > 0:
                wa_img_state = await page.evaluate("""(el) => {
                    return {
                        src: el.src,
                        naturalWidth: el.naturalWidth,
                        complete: el.complete
                    };
                }""", await wa_img.element_handle())
                wa_img_loaded = wa_img_state and wa_img_state["complete"] and wa_img_state["naturalWidth"] > 0

            # Verify pulsing indicator dot
            ping_dot = wa_btn.locator(".animate-ping").first
            has_pulse = await ping_dot.count() > 0

            wa_all_pass = wa_visible and has_correct_link and wa_img_loaded and has_pulse
            details = f"Link: {wa_href} | Image naturalWidth > 0: {wa_img_loaded} | Pulsing Dot: {has_pulse}"
            record_result("Floating WhatsApp Button, Badge & Pulsing Dot", wa_all_pass, details)
        except Exception as e:
            record_result("Floating WhatsApp Button, Badge & Pulsing Dot", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 10: Checkout Drawer Launch via 'Enroll Now' or 'Book Class'
        # -----------------------------------------------------------------
        try:
            # Locate an 'Enroll Now' or 'Book Class' button
            enroll_btn = page.locator("button:has-text('Enroll Now'), button:has-text('Book Class')").first
            btn_text = await enroll_btn.inner_text()
            print(f"       Clicking button: '{btn_text}' to open checkout drawer...")
            await enroll_btn.click()

            # Wait for modal/drawer to appear
            drawer = page.locator(".fixed.inset-0:has-text('Begin Your Yoga Journey'), .fixed:has-text('YouPI-PG')").first
            await drawer.wait_for(state="visible", timeout=5000)
            drawer_visible = await drawer.is_visible()

            # Verify QR code
            qr_img = page.locator("#payment-qr-image").first
            qr_loaded = False
            if await qr_img.count() > 0:
                try:
                    await page.wait_for_function(
                        "() => { const img = document.querySelector('#payment-qr-image'); return img && img.complete && img.naturalWidth > 0; }",
                        timeout=5000
                    )
                except Exception:
                    pass
                qr_state = await page.evaluate("""() => {
                    const img = document.querySelector('#payment-qr-image');
                    if (!img) return null;
                    return { src: img.src, naturalWidth: img.naturalWidth, complete: img.complete };
                }""")
                qr_loaded = qr_state and qr_state["complete"] and qr_state["naturalWidth"] > 0

            # Verify VPA
            vpa_el = page.locator("#upi-vpa-text").first
            vpa_text = await vpa_el.inner_text() if await vpa_el.count() > 0 else ""
            has_correct_vpa = "bhuvanhl2000-2@okhdfcbank" in vpa_text

            # Verify 1-tap mobile UPI buttons
            btn_gpay = page.locator("#btn-pay-gpay").first
            btn_phonepe = page.locator("#btn-pay-phonepe").first
            btn_paytm = page.locator("#btn-pay-paytm").first
            btn_upi = page.locator("#btn-pay-upi").first

            has_gpay = await btn_gpay.count() > 0 and await btn_gpay.is_visible()
            has_phonepe = await btn_phonepe.count() > 0 and await btn_phonepe.is_visible()
            has_paytm = await btn_paytm.count() > 0 and await btn_paytm.is_visible()
            has_upi = await btn_upi.count() > 0 and await btn_upi.is_visible()
            all_upi_buttons = has_gpay and has_phonepe and has_paytm and has_upi

            # Verify UTR input
            utr_input = page.locator("#input-utr").first
            has_utr = await utr_input.count() > 0 and await utr_input.is_visible()

            # Verify WhatsApp Confirmation button in drawer
            wa_drawer_btn = page.locator("#btn-whatsapp-drawer-confirm").first
            has_wa_drawer_btn = await wa_drawer_btn.count() > 0 and await wa_drawer_btn.is_visible()

            drawer_all_pass = (
                drawer_visible and qr_loaded and has_correct_vpa and
                all_upi_buttons and has_utr and has_wa_drawer_btn
            )
            details = (
                f"Drawer open: {drawer_visible} | QR loaded: {qr_loaded} | VPA: '{vpa_text}' | "
                f"1-Tap buttons (GPay={has_gpay}, PhonePe={has_phonepe}, Paytm={has_paytm}, UPI={has_upi}) | "
                f"UTR input: {has_utr} | WhatsApp confirm button: {has_wa_drawer_btn}"
            )
            record_result("Checkout Drawer (YouPI-PG Gateway & 1-Tap UPI Elements)", drawer_all_pass, details)

            # Screenshot open drawer
            drawer_screenshot = os.path.join(SCREENSHOTS_DIR, "checkout_drawer_youpi.png")
            await page.screenshot(path=drawer_screenshot)
            test_results["screenshots"].append(drawer_screenshot)
            print(f"       Saved drawer screenshot: {drawer_screenshot}")

            # -------------------------------------------------------------
            # TEST 11: 1-Tap UPI Intent Invocation
            # -------------------------------------------------------------
            # Click Google Pay button to verify intent generated without JavaScript error
            await btn_gpay.click()
            last_intent = await page.evaluate("() => window.__lastYouPiIntent || ''")
            intent_valid = "gpay://upi/pay" in last_intent and "bhuvanhl2000-2@okhdfcbank" in last_intent
            record_result("1-Tap UPI Intent Generation (Google Pay)", intent_valid, f"Intent URL: {last_intent}")

            # -------------------------------------------------------------
            # TEST 12: Registration Form Submission & Success Confirmation
            # -------------------------------------------------------------
            # Fill form inputs
            await page.fill("input[placeholder='Enter your name']", "Priya Sharma")
            await page.fill("input[type='email']", "priya.sharma.test@gmail.com")
            await page.fill("input[placeholder='12-60']", "28")
            await page.fill("input[placeholder='kg']", "58")
            await page.fill("input[placeholder='+91 9876543210']", "+919876543210")
            await page.fill("#textarea-goal, textarea[placeholder*='Sleep disturbances']", "Stiffness relief and morning routine")
            await page.fill("#input-utr", "123456789012")

            # Submit form
            submit_btn = page.locator("#btn-submit-registration").first
            await submit_btn.click()

            # Wait for success view
            success_view = page.locator(":has-text('Registration Received!')").first
            await success_view.wait_for(state="visible", timeout=5000)
            has_success = await success_view.is_visible()

            # Verify post-submit WhatsApp confirmation button
            wa_confirm_btn = page.locator("#btn-whatsapp-confirm").first
            has_confirm_btn = await wa_confirm_btn.count() > 0 and await wa_confirm_btn.is_visible()

            record_result(
                "Form Submission & Post-Registration WhatsApp Confirmation",
                has_success and has_confirm_btn,
                f"Success view: {has_success} | Instant WhatsApp button visible: {has_confirm_btn}"
            )

            # Screenshot success modal
            success_screenshot = os.path.join(SCREENSHOTS_DIR, "registration_success.png")
            await page.screenshot(path=success_screenshot)
            test_results["screenshots"].append(success_screenshot)

            # Close drawer
            close_btn = page.locator("button:has-text('Done / Back to Website')").first
            if await close_btn.count() > 0:
                await close_btn.click()

            # -------------------------------------------------------------
            # TEST 12b: Explicit 'Book Class' Button Drawer Trigger
            # -------------------------------------------------------------
            book_class_btn = page.locator("button:has-text('Book Class')").first
            b_count = await book_class_btn.count()
            if b_count > 0:
                await book_class_btn.scroll_into_view_if_needed()
                await book_class_btn.click()
                drawer2 = page.locator(".fixed.inset-0:has-text('Begin Your Yoga Journey')").first
                await drawer2.wait_for(state="visible", timeout=5000)
                reopened = await drawer2.is_visible()
                record_result("'Book Class' Button Opens Checkout Drawer", reopened, "Triggered from Schedule / Courses")
                # Close modal
                x_btn = page.locator(".fixed.inset-0 button:has-text('✕'), .fixed.inset-0 button:has(i[data-lucide='x']), .fixed.inset-0 button[class*='rounded-full']").first
                if await x_btn.count() > 0:
                    await x_btn.click()
            else:
                record_result("'Book Class' Button Opens Checkout Drawer", False, error="'Book Class' button not found")

        except Exception as e:
            record_result("Checkout Drawer & Form Flow", False, error=str(e))

        # -----------------------------------------------------------------
        # TEST 13: Browser Console Cleanliness (Zero Uncaught Errors)
        # -----------------------------------------------------------------
        # Filter benign warnings/errors (e.g. YouTube iframe cross-origin, extension noise)
        critical_errors = [
            err for err in test_results["console_errors"]
            if not any(ign in err for ign in ["favicon.ico", "youtube.com", "doubleclick.net", "google-analytics"])
        ]
        no_critical_errors = len(critical_errors) == 0
        record_result(
            "Browser Console Cleanliness (Zero Critical Page Errors)",
            no_critical_errors,
            f"Total console errors: {len(test_results['console_errors'])}, Critical: {len(critical_errors)}"
        )

        # Full page screenshot
        full_screenshot = os.path.join(SCREENSHOTS_DIR, "full_page_e2e_verified.png")
        await page.screenshot(path=full_screenshot, full_page=True)
        test_results["screenshots"].append(full_screenshot)
        print(f"       Saved full page screenshot: {full_screenshot}")

        await browser.close()

    print("=" * 70)
    print(f"  TESTS COMPLETE: {test_results['summary']['passed']}/{test_results['summary']['total']} PASSED "
          f"({test_results['summary']['failed']} FAILED)")
    print("=" * 70)

    # Save results to json
    results_path = os.path.join(SCREENSHOTS_DIR, "e2e_results.json")
    with open(results_path, "w", encoding="utf-8") as f:
        json.dump(test_results, f, indent=2)
    print(f"Saved test results JSON to {results_path}")

    return test_results

if __name__ == "__main__":
    asyncio.run(run_tests())
