import json
import re

def parse_uthaymeen(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Very basic parsing based on the word "الحديث"
    # A robust regex or state machine would be better if we had time to inspect the structure exactly.
    # Since this is an OCR output, there are many noise and newline issues.

    # Look for "الحديث الأول", "الحديث الثاني", etc. or "الحديث" followed by numbers.
    # To keep it simple and robust, we split the document using some markers or try to extract based on typical markers.

    # We will do a generic simple parsing:
    # Try to find sequences that match "الحديث الأول", "الحديث الثاني", etc. up to 42.

    numbers_ar = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
                 "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرين",
                 "الحادي والعشرين", "الثاني والعشرين", "الثالث والعشرين", "الرابع والعشرين", "الخامس والعشرين", "السادس والعشرين", "السابع والعشرين", "الثامن والعشرين", "التاسع والعشرين", "الثلاثين",
                 "الحادي والثلاثين", "الثاني والثلاثين", "الثالث والثلاثين", "الرابع والثلاثين", "الخامس والثلاثين", "السادس والثلاثين", "السابع والثلاثين", "الثامن والثلاثين", "التاسع والثلاثين", "الأربعين",
                 "الحادي والأربعين", "الثاني والأربعين"]

    explanations = []

    # Try to find chapters for each hadith
    positions = []
    for i, num_str in enumerate(numbers_ar):
        # OCR might have weird spacing
        pattern = r"الحديث\s+" + num_str
        match = re.search(pattern, content)
        if match:
            positions.append((i+1, match.start()))

    positions.sort(key=lambda x: x[1])

    for i in range(len(positions)):
        hadith_idx = positions[i][0]
        start = positions[i][1]

        if i + 1 < len(positions):
            end = positions[i+1][1]
        else:
            end = len(content)

        chunk = content[start:end].strip()
        # Clean up some OCR weirdness and extra newlines
        chunk = re.sub(r'\n+', '\n', chunk)

        explanations.append({
            "hadith_number": hadith_idx,
            "explanation": chunk
        })

    # Fill in any missing explanations with a placeholder so it's not entirely empty
    found_nums = [e["hadith_number"] for e in explanations]
    for i in range(1, 43):
        if i not in found_nums:
            explanations.append({
                "hadith_number": i,
                "explanation": f"الشرح غير متوفر للحديث رقم {i} بسبب أخطاء في النسخة النصية."
            })

    explanations.sort(key=lambda x: x["hadith_number"])

    return explanations

if __name__ == "__main__":
    explanations = parse_uthaymeen('scripts/uthaymeen_djvu.txt')
    with open('scripts/parsed_uthaymeen.json', 'w', encoding='utf-8') as f:
        json.dump(explanations, f, ensure_ascii=False, indent=2)
