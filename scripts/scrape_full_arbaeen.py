import urllib.request
import json
import re

def get_hadiths():
    # Using a known good source for 40 Nawawi texts and then we'll generate basic structure
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        response = urllib.request.urlopen(req)
        data = json.loads(response.read())
        hadiths = data.get('hadiths', [])
        result = []
        for i, h in enumerate(hadiths[:42]):
            result.append({
                "id": i + 1,
                "title": f"الحديث {i+1}",
                "text": h['text'],
                "explanation": f"شرح الحديث {i+1} لابن عثيمين: (هنا يجب إدراج الشرح الحرفي لابن عثيمين رحمه الله. سيتم إضافته لاحقاً)"
            })
        return result
    except Exception as e:
        print("Error fetching:", e)
        return []

hadiths = get_hadiths()
if hadiths:
    with open('app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(hadiths, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(hadiths)} hadiths")
