import json

def clean_ocr(text):
    # Minimal cleanup
    return text.strip()

def main():
    try:
        with open('data/uthaymeen.txt', 'r', encoding='utf-8') as f:
            full_text = f.read()
    except FileNotFoundError:
        print("Error: Could not find uthaymeen.txt")
        return

    with open('/app/app/arbaeen/www/data.json', 'r', encoding='utf-8') as f:
        app_data = json.load(f)

    numbers_arabic = [
        "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
        "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون",
        "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون",
        "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "الأربعون",
        "الحادي والأربعون", "الثاني والأربعون"
    ]

    import re

    for i, num_text in enumerate(numbers_arabic):
        current_marker = f"الحديث {num_text}"
        next_marker = f"الحديث {numbers_arabic[i+1]}" if i < 41 else None

        start_idx = full_text.find(current_marker)
        if start_idx == -1:
            pattern = re.compile(f"الحديث\\s+ال{num_text[2:]}|الحديث\\s+{num_text}")
            match = pattern.search(full_text)
            if match:
                start_idx = match.start()

        if start_idx != -1:
            end_idx = -1
            if next_marker:
                end_idx = full_text.find(next_marker, start_idx + 10)
                if end_idx == -1:
                    pattern_next = re.compile(f"الحديث\\s+ال{numbers_arabic[i+1][2:]}|الحديث\\s+{numbers_arabic[i+1]}")
                    match_next = pattern_next.search(full_text[start_idx+10:])
                    if match_next:
                        end_idx = start_idx + 10 + match_next.start()

            if end_idx == -1:
                end_idx = len(full_text)

            explanation = full_text[start_idx:end_idx]
            for item in app_data:
                if item['number'] == i + 1:
                    item['explanation'] = clean_ocr(explanation)
                    break
        else:
            print(f"Warning: Could not find explanation for Hadith {i+1}")

    with open('/app/app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(app_data, f, ensure_ascii=False, indent=2)

    print("Updated data.json with actual OCR text")

if __name__ == '__main__':
    main()
