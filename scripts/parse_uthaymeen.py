import json
import re

def parse_uthaymeen():
    with open("scripts/uthaymeen_djvu.txt", "r", encoding="utf-8") as f:
        content = f.read()

    explanations = []

    chapter_names = [
        "الحديث الأول", "الحديث الثاني", "الحديث الثالث", "الحديث الرابع", "الحديث الخامس",
        "الحديث السادس", "الحديث السابع", "الحديث الثامن", "الحديث التاسع", "الحديث العاشر",
        "الحديث الحادي عشر", "الحديث الثاني عشر", "الحديث الثالث عشر", "الحديث الرابع عشر", "الحديث الخامس عشر",
        "الحديث السادس عشر", "الحديث السابع عشر", "الحديث الثامن عشر", "الحديث التاسع عشر", "الحديث العشرون",
        "الحديث الحادي والعشرون", "الحديث الثاني والعشرون", "الحديث الثالث والعشرون", "الحديث الرابع والعشرون", "الحديث الخامس والعشرون",
        "الحديث السادس والعشرون", "الحديث السابع والعشرون", "الحديث الثامن والعشرون", "الحديث التاسع والعشرون", "الحديث الثلاثون",
        "الحديث الحادي والثلاثون", "الحديث الثاني والثلاثون", "الحديث الثالث والثلاثون", "الحديث الرابع والثلاثون", "الحديث الخامس والثلاثون",
        "الحديث السادس والثلاثون", "الحديث السابع والثلاثون", "الحديث الثامن والثلاثون", "الحديث التاسع والثلاثون", "الحديث الأربعون",
        "الحدیث الحادی والأربعون", "الحديث الثاني والأربعون"
    ]

    chapter_positions = []

    for chapter_name in chapter_names:
        match = re.search(chapter_name, content)
        if match:
            # Check if this is the TOC (which usually has page numbers nearby, or is at the very end).
            if match.start() < 800000:
                chapter_positions.append((chapter_name, match.start()))
            else:
                for m in re.finditer(chapter_name, content[:800000]):
                    chapter_positions.append((chapter_name, m.start()))
                    break
        else:
            print(f"Warning: {chapter_name} not found")

    chapter_positions.sort(key=lambda x: x[1])

    for i in range(len(chapter_positions)):
        start = chapter_positions[i][1]
        end = chapter_positions[i+1][1] if i + 1 < len(chapter_positions) else len(content)

        explanation = content[start:end].strip()

        lines = explanation.split('\n')
        clean_lines = []
        for line in lines:
            line_stripped = line.strip()
            # Skip page headers
            # Note that page headers might not exactly match the chapter name, but let's do a simple check
            # For TOC at the very end, we can ignore lines that match "الحديث" and ends with numbers.
            if re.search(r'الحديث.*\d+$', line_stripped):
                continue

            # Skip if it's just a page header line
            is_header = False
            for cn in chapter_names:
                if cn in line_stripped and len(line_stripped) < 80:
                    is_header = True
                    break

            if is_header:
                if not clean_lines:
                    clean_lines.append(line_stripped)
                continue

            if not line_stripped or line_stripped.isdigit() or line_stripped == "--":
                continue

            clean_lines.append(line_stripped)

        explanations.append('\n'.join(clean_lines))

    while len(explanations) < 42:
        explanations.append("شرح غير متوفر حالياً.")

    with open("scripts/parsed_uthaymeen.json", "w", encoding="utf-8") as f:
        json.dump(explanations, f, ensure_ascii=False, indent=4)

    print(f"Parsed {len(explanations)} explanations.")

if __name__ == "__main__":
    parse_uthaymeen()
