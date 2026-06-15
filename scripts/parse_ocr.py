import re
import json
import requests

def get_hadiths():
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    response = requests.get(url)
    data = response.json()
    return data['hadiths']

def main():
    hadiths = get_hadiths()

    with open('/app/scripts/data/uthaymeen.txt', 'r', encoding='utf-8') as f:
        text = f.read()

    # Define the Arabic numbers text
    numbers_arabic = [
        "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
        "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون",
        "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون",
        "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "الأربعون",
        "الحادي والأربعون", "الثاني والأربعون"
    ]

    app_data = []

    # We will try to find "الحديث الأول" "الحديث الثاني" etc.
    # We split the text based on these markers
    markers = [f"الحديث {num}" for num in numbers_arabic]

    # find the positions of all markers
    positions = []
    for i, marker in enumerate(markers):
        match = re.search(marker, text)
        if match:
            positions.append((i, match.start()))
        else:
            # Fallback for text issues
            pass

    positions.sort(key=lambda x: x[1])

    for idx, (h_idx, start_pos) in enumerate(positions):
        end_pos = positions[idx+1][1] if idx + 1 < len(positions) else len(text)
        explanation = text[start_pos:end_pos].strip()

        # Clean up some noise if needed
        explanation = re.sub(r'\n+', '\n', explanation)

        hadith_obj = hadiths[h_idx]
        app_data.append({
            "number": h_idx + 1,
            "text": hadith_obj['text'],
            "explanation": explanation
        })

    # What if a marker was not found? We should ensure we have all 42
    if len(app_data) < 42:
        print(f"Warning: Found only {len(app_data)} explanations")
        # Let's populate the missing ones with an empty string or generic
        found_nums = [item['number'] for item in app_data]
        for i in range(42):
            if i + 1 not in found_nums:
                app_data.insert(i, {
                    "number": i + 1,
                    "text": hadiths[i]['text'],
                    "explanation": f"عذراً، تعذر استخراج شرح الحديث {numbers_arabic[i]}."
                })

    with open('/app/app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(app_data, f, ensure_ascii=False, indent=2)

    print("Data extracted successfully")

if __name__ == '__main__':
    main()
