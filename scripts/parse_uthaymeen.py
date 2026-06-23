import json
import re

def parse_djvu_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Split the content by hadith number (this regex assumes "الحديث الأول", "الحديث الثاني", etc. format)
    # But for a simpler generic approach we can find patterns like "الحديث الأول" and then extract.
    # The Arabic words for 1 to 42
    numbers = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
               "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون",
               "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون",
               "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "الأربعون",
               "الحادي والأربعون", "الثاني والأربعون"]

    explanations = []

    for i in range(len(numbers)):
        current_num = numbers[i]

        # Match from "الحديث [الرقم]" to "من فوائد هذا الحديث" and then collect points
        # Because OCR from djvu might be messy, we'll try a flexible regex.

        # A simple fallback pattern just looking for "الحديث الأول" or similar
        pattern = f"الحديث {current_num}(.*?)(?=الحديث {'|'.join(numbers[i+1:]) if i+1 < len(numbers) else 'END_OF_FILE'})"
        match = re.search(pattern, content, re.DOTALL)

        explanation_text = ""
        if match:
            raw_text = match.group(1).strip()

            # Find the start of the explanation. Usually "الشرح:" or similar
            if "الشرح:" in raw_text:
                explanation_text = raw_text.split("الشرح:")[1].strip()
            else:
                 explanation_text = raw_text # Fallback

            # Clean up footnote references and multiple spaces
            explanation_text = re.sub(r'\(\d+\)', '', explanation_text)
            explanation_text = re.sub(r'\s+', ' ', explanation_text).strip()

        explanations.append({
            "hadith_id": i + 1,
            "explanation": explanation_text
        })

    return explanations

explanations = parse_djvu_file('scripts/uthaymeen_djvu.txt')
with open('scripts/parsed_uthaymeen.json', 'w', encoding='utf-8') as f:
    json.dump(explanations, f, ensure_ascii=False, indent=2)

print("Parsed explanations saved to scripts/parsed_uthaymeen.json")
