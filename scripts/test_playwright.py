import asyncio
from playwright.async_api import async_playwright

async def main():
    print("Launching Playwright...")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        # Capture console messages
        page.on("console", lambda msg: print(f"[CONSOLE {msg.type.upper()}]: {msg.text}"))
        page.on("pageerror", lambda err: print(f"[PAGE ERROR]: {err}"))

        print("Navigating to https://bhuvan-maps-wellness.pages.dev ...")
        resp = await page.goto("https://bhuvan-maps-wellness.pages.dev", wait_until="networkidle")
        print("Status:", resp.status)

        # Get #root innerHTML
        root_html = await page.inner_html("#root")
        print("Root innerHTML length:", len(root_html))
        if len(root_html) > 0:
            print("Snippet:", root_html[:200])
        else:
            print("ROOT IS EMPTY! Checking page body:")
            body_html = await page.inner_html("body")
            print("Body snippet:", body_html[:300])

        await page.screenshot(path="playwright_live.png", full_page=True)
        print("Screenshot saved to playwright_live.png")
        await browser.close()

asyncio.run(main())

