import json

def clean_ocr(text):
    # Minimal cleanup
    return text.strip()

def main():
    # Read the scraped uthaymeen text that we successfully downloaded in uthaymeen.txt
    try:
        with open('data/uthaymeen.txt', 'r', encoding='utf-8') as f:
            full_text = f.read()
    except FileNotFoundError:
        print("Error: Could not find uthaymeen.txt")
        return

    # Read the currently generated data.json
    with open('/app/app/arbaeen/www/data.json', 'r', encoding='utf-8') as f:
        app_data = json.load(f)

    # We need to extract the explanations for all 42 hadiths.
    # Uthaymeen's book is usually structured with headings like "الحديث الأول", "الحديث الثاني"
    numbers_arabic = [
        "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
        "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون",
        "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون",
        "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "الأربعون",
        "الحادي والأربعون", "الثاني والأربعون"
    ]

    # Simple regex search
    import re

    for i, num_text in enumerate(numbers_arabic):
        # We look for something like "الحديث الأول" or "الحديث : الأول"
        # and capture everything until the next "الحديث ..."
        current_marker = f"الحديث {num_text}"
        next_marker = f"الحديث {numbers_arabic[i+1]}" if i < 41 else None

        # Find index of current marker
        start_idx = full_text.find(current_marker)
        if start_idx == -1:
            # Try variations, some OCR might have spaces or no alif lam
            pattern = re.compile(f"الحديث\\s+ال{num_text[2:]}|الحديث\\s+{num_text}")
            match = pattern.search(full_text)
            if match:
                start_idx = match.start()

        if start_idx != -1:
            # Find next marker
            end_idx = -1
            if next_marker:
                end_idx = full_text.find(next_marker, start_idx)
                if end_idx == -1:
                    pattern_next = re.compile(f"الحديث\\s+ال{numbers_arabic[i+1][2:]}|الحديث\\s+{numbers_arabic[i+1]}")
                    match_next = pattern_next.search(full_text[start_idx+10:])
                    if match_next:
                        end_idx = start_idx + 10 + match_next.start()

            if end_idx == -1:
                end_idx = len(full_text)

            explanation = full_text[start_idx:end_idx]
            # Replace the placeholder in app_data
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
