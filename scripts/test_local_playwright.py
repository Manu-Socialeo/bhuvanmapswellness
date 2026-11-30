import asyncio
from playwright.async_api import async_playwright

async def main():
    print("Testing local preview http://localhost:3000 ...")
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        errors = []
        page.on("pageerror", lambda err: errors.append(f"PAGE ERROR: {err}"))
        page.on("console", lambda msg: print(f"[{msg.type.upper()}]: {msg.text}") if msg.type in ['error', 'warning'] else None)

        resp = await page.goto("http://localhost:3000", wait_until="networkidle")
        print("Status:", resp.status)

        root_html = await page.inner_html("#root")
        print("Root innerHTML length:", len(root_html))
        print("Errors detected:", len(errors))
        for err in errors:
            print(err)

        if len(root_html) > 500:
            print("SUCCESS! React mounted properly. Root contains rendered sections.")
            await page.screenshot(path="playwright_local_success.png", full_page=True)
            print("Saved screenshot to playwright_local_success.png")

        await browser.close()

asyncio.run(main())

