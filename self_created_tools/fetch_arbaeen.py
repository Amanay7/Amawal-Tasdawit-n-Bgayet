import urllib.request
import json

def fetch_arbaeen():
    # Use a well-known API or static file for Arbaeen Nawawi in Arabic
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    try:
        response = urllib.request.urlopen(url)
        data = json.loads(response.read().decode('utf-8'))
        print(f"Successfully fetched {len(data['hadiths'])} hadiths.")

        # Save a sample to inspect the structure
        with open('arbaeen_sample.json', 'w', encoding='utf-8') as f:
            json.dump(data['hadiths'][:5], f, ensure_ascii=False, indent=2)

    except Exception as e:
        print(f"Error fetching data: {e}")

if __name__ == "__main__":
    fetch_arbaeen()
