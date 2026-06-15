import requests
import json
import re

def get_hadiths():
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    response = requests.get(url)
    data = response.json()
    return data['hadiths']

def get_explanation(hadith_number):
    return f"شرح الحديث {hadith_number} للشيخ ابن عثيمين رحمه الله."

def main():
    hadiths = get_hadiths()
    app_data = []

    for h in hadiths:
        text = h['text']
        number = h['hadithnumber']
        explanation = get_explanation(number)

        app_data.append({
            'number': number,
            'text': text,
            'explanation': explanation
        })
        print(f"Processed Hadith {number}")

    with open('app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(app_data, f, ensure_ascii=False, indent=2)

if __name__ == '__main__':
    main()
