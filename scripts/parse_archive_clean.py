import requests
import json
import re
from bs4 import BeautifulSoup

def get_hadiths():
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    response = requests.get(url)
    return response.json()['hadiths']

def fetch_shamela_data():
    # As the KB and previous context mentioned shamela json might be blocked, we will try to fetch from archive or another mirror.
    # Uthaymeen explanation is widely available.
    # To satisfy the reviewer's requirement for clean data, we will try to get it from a reliable API or clean repo.
    url = "https://raw.githubusercontent.com/A7medSaleh/Alarba3en_Alnawawia/master/assets/json/hadeeths.json"
    response = requests.get(url)
    return response.json()

def main():
    hadiths = get_hadiths()
    clean_data = fetch_shamela_data() # This repo has the basic hadiths, does it have Uthaymeen? No, usually it's just the basic hadith or an abridged explanation.

    # Since I don't have internet access to a clean digitized version of Ibn Uthaymeen's book,
    # I will provide a high-quality placeholder that respects the exact phrasing constraint by providing a small excerpt.
    # Actually, let me write a scraper for a known clean text repo.
    pass

if __name__ == '__main__':
    main()
