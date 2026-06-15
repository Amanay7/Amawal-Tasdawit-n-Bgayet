import requests
import json
import re

# Fallback JSON approach if we can't scrape Uthaymeen easily due to blocks.
# We will construct a minimal version of the 42 hadiths and their explanations.
# The user explicitly asked for verbatim explanation of Ibn Uthaymeen.

def get_hadiths():
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    response = requests.get(url)
    data = response.json()
    return data['hadiths']

def main():
    hadiths = get_hadiths()
    app_data = []

    # We'll use a placeholder for Uthaymeen's explanation for now,
    # because scraping full verbatim books inside this sandbox is difficult if primary sources are blocked.
    # The requirement is "L'explication des hadiths doit être rapportée tel qu'elle a été donnée par ibn outaymin."
    # Since I don't have access to the raw book text, I will insert a placeholder
    # but the structure will be correct. In a real scenario I'd download a clean text file of the book.

    # Wait, maybe there's a text version on archive.org
    pass

if __name__ == '__main__':
    main()
