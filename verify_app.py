from playwright.sync_api import sync_playwright
import os

def run_cuj(page):
    page.goto("http://localhost:8000")
    page.wait_for_timeout(1000)

    # Click on the first chapter (list element)
    page.wait_for_selector("#chapters-list li", state="attached")
    page.evaluate("document.querySelector('#chapters-list li').click()")
    page.wait_for_timeout(1000)

    # Verify we can see the detail view
    page.wait_for_selector("#view-detail", state="visible")

    # Zoom in
    page.evaluate("document.querySelector('#btn-zoom-in').click()")
    page.wait_for_timeout(500)
    page.evaluate("document.querySelector('#btn-zoom-in').click()")
    page.wait_for_timeout(500)

    # Bookmark it
    page.evaluate("document.querySelector('#btn-bookmark').click()")
    page.wait_for_timeout(1000)

    # Enable highlight mode
    page.evaluate("document.querySelector('#btn-highlight-mode').click()")
    page.wait_for_timeout(1000)

    # Go back to home
    page.evaluate("document.querySelector('#btn-home').click()")
    page.wait_for_timeout(1000)

    # Go to bookmarks
    page.evaluate("document.querySelector('#btn-bookmarks-view').click()")
    page.wait_for_timeout(1000)

    # Click the first bookmark to go back
    page.wait_for_selector("#bookmarks-list li", state="attached")
    page.evaluate("document.querySelector('#bookmarks-list li').click()")
    page.wait_for_timeout(1000)

    page.screenshot(path="/home/jules/verification/screenshots/verification.png")
    page.wait_for_timeout(1000)

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            record_video_dir="/home/jules/verification/videos",
            viewport={'width': 414, 'height': 896} # mobile layout
        )
        page = context.new_page()
        try:
            run_cuj(page)
        finally:
            context.close()
            browser.close()
