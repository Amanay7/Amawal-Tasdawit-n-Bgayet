from playwright.sync_api import sync_playwright
import time
import os

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()

        # We need to serve the cordova app locally.
        # Since it's built with standard web tech, we can serve `app/arbaeen/www` directly.

        # Start python server in background
        import subprocess
        server_process = subprocess.Popen(["python3", "-m", "http.server", "8000", "-d", "app/arbaeen/www"])

        try:
            time.sleep(2) # wait for server

            # Start recording
            context = browser.new_context(record_video_dir=".")
            page = context.new_page()

            page.goto('http://localhost:8000/index.html')
            time.sleep(2) # wait for data to load

            # test zoom
            page.click("#zoomInBtn")
            page.click("#zoomInBtn")
            time.sleep(1)

            # test bookmark
            page.click(".bookmark-btn") # click first one
            time.sleep(1)

            # view bookmarks
            page.click("#viewBookmarksBtn")
            time.sleep(2)

            # take screenshot
            page.screenshot(path="frontend_screenshot.png")

            context.close()

        finally:
            server_process.terminate()
            browser.close()

if __name__ == "__main__":
    run()
