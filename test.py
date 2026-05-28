from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

import time
import sys

options = Options()
options.add_argument('--headless')
options.add_argument('--no-sandbox')
options.add_argument('--disable-dev-shm-usage')

try:
    driver = webdriver.Chrome(options=options)
    driver.get("http://localhost:8000")

    # Wait for JS to load data and render list
    wait = WebDriverWait(driver, 5)
    list_items = wait.until(EC.presence_of_all_elements_located((By.CSS_SELECTOR, "#chapters-list li")))

    if len(list_items) != 2:
        print(f"Test failed: Expected 2 chapters, found {len(list_items)}")
        sys.exit(1)

    print(f"Test passed: Found {len(list_items)} chapters on home page.")

    # Click the first chapter
    list_items[0].click()

    # Check if detail view is active
    detail_view = driver.find_element(By.ID, "view-detail")
    if "active" not in detail_view.get_attribute("class"):
        print("Test failed: Detail view not active after clicking chapter.")
        sys.exit(1)

    print("Test passed: Detail view activated successfully.")

    # Verify title and content
    title = driver.find_element(By.ID, "detail-title").text
    if "إنما الأعمال بالنيات" not in title:
        print("Test failed: Title not updated correctly.")
        sys.exit(1)

    print("Test passed: Title updated correctly.")

    # Test Zoom
    initial_font_size = driver.find_element(By.ID, "detail-content").value_of_css_property("font-size")
    driver.find_element(By.ID, "btn-zoom-in").click()
    new_font_size = driver.find_element(By.ID, "detail-content").value_of_css_property("font-size")
    if initial_font_size == new_font_size:
        print(f"Test failed: Font size did not increase. initial {initial_font_size}, new {new_font_size}")
        sys.exit(1)

    print("Test passed: Font size zoom works.")

    # Test Audio Element
    audio = driver.find_element(By.ID, "audio-element")
    src = audio.get_attribute("src")
    if "audio/1.mp3" not in src:
         print(f"Test failed: Audio src incorrect, got {src}")
         sys.exit(1)

    print("Test passed: Audio src is set correctly.")

    print("All tests passed successfully.")

finally:
    driver.quit()
