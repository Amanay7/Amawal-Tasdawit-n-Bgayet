import json
import re

def parse_djvu_text(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Split by the general hadith marker, keeping an eye on actual headers
    # A simple heuristics for this text:
    # "الحديث الأول", "الحديث الثاني", etc.

    number_words = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
                    "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون",
                    "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون",
                    "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "الأربعون",
                    "الحادي والأربعون", "الثاني والأربعون"]

    hadiths = []

    for i, word in enumerate(number_words):
        header_str = f"الحديث {word}"
        next_header_str = f"الحديث {number_words[i+1]}" if i + 1 < len(number_words) else None

        # Find start of current hadith section
        start_idx = content.find(header_str)
        if start_idx == -1:
            print(f"Warning: Could not find {header_str}")
            continue

        # Find end of current hadith section
        end_idx = content.find(next_header_str, start_idx) if next_header_str else len(content)
        if end_idx == -1:
            end_idx = len(content)

        section_text = content[start_idx:end_idx].strip()

        # Clean up running headers (like "شرح الأربعين النووية")
        section_text = re.sub(r'شرح الأربعين النووية', '', section_text)
        section_text = re.sub(r'\n+', '\n', section_text).strip()

        hadiths.append({
            "number": i + 1,
            "title": header_str,
            "explanation": section_text
        })

    with open('scripts/parsed_uthaymeen.json', 'w', encoding='utf-8') as f:
        json.dump(hadiths, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    parse_djvu_text('scripts/uthaymeen_djvu.txt')
