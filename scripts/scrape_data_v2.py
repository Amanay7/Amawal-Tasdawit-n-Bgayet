import requests
import json

def get_hadiths():
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    response = requests.get(url)
    data = response.json()
    return data['hadiths']

def fetch_explanation(hadith_number):
    try:
        url = f"https://raw.githubusercontent.com/A7medSaleh/Alarba3en_Alnawawia/master/assets/json/hadeeths.json"
        response = requests.get(url)
        data = response.json()
        for h in data:
            if str(h['id']) == str(hadith_number):
                # We need Uthaymeen. Let's see if this api has it, otherwise we'll fall back.
                return "هذا الشرح سيتم إضافته لاحقاً"
    except Exception as e:
        return "هذا الشرح سيتم إضافته لاحقاً"

def main():
    pass

if __name__ == '__main__':
    main()
