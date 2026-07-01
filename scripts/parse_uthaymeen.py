import re
import json

def parse_uthaymeen(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        text = f.read()

    ordinals_map = {
        "الأول": 1, "الاول": 1,
        "الثاني": 2, "الثالث": 3, "الرابع": 4, "الخامس": 5,
        "السادس": 6, "السابع": 7, "الثامن": 8, "التاسع": 9, "العاشر": 10,
        "الحادي عشر": 11, "الثاني عشر": 12, "الثالث عشر": 13, "الرابع عشر": 14, "الخامس عشر": 15,
        "السادس عشر": 16, "السابع عشر": 17, "الثامن عشر": 18, "التاسع عشر": 19, "العشرون": 20,
        "الحادي والعشرون": 21, "الثاني والعشرون": 22, "الثالث والعشرون": 23, "الرابع والعشرون": 24, "الخامس والعشرون": 25,
        "السادس والعشرون": 26, "السابع والعشرون": 27, "الثامن والعشرون": 28, "التاسع والعشرون": 29, "الثلاثون": 30,
        "الحادي والثلاثون": 31, "الثاني والثلاثون": 32, "الثالث والثلاثون": 33, "الرابع والثلاثون": 34, "الخامس والثلاثون": 35,
        "السادس والثلاثون": 36, "السابع والثلاثون": 37, "الثامن والثلاثون": 38, "التاسع والثلاثون": 39, "الأربعون": 40,
        "الحادي والأربعون": 41, "الثاني والأربعون": 42
    }

    # We will search for any line that contains "الحديث" and an ordinal.
    # To avoid relying on the exact formatting of the header, we'll keep a running state of the "current_chapter"
    # based on the highest ordinal seen in a line that isn't clearly a running header (or just use running headers to know what chapter we are in).

    lines = text.split('\n')
    chapters = {i: [] for i in range(1, 43)}
    current_chapter = 0

    for i, line in enumerate(lines):
        if "الفهرس" in line and i > 15000:
            break

        line_clean = line.strip()
        if not line_clean:
            continue

        # Is this line introducing a new chapter?
        # A good heuristic: it says "الحديث" and an ordinal, and does not have a number at the very end (running headers often end in a page number).
        # Actually, running headers are repeating on every page. We can use them to figure out the current chapter!

        found_chapter = -1
        line_no_spaces = line_clean.replace(" ", "")
        for ord_str, ord_num in ordinals_map.items():
            target = ("الحديث" + ord_str).replace(" ", "")
            if target in line_no_spaces:
                found_chapter = max(found_chapter, ord_num)

        if found_chapter > current_chapter:
             # Make sure it's the next logical chapter (or close, due to OCR issues)
             if found_chapter == current_chapter + 1 or found_chapter == current_chapter + 2:
                 current_chapter = found_chapter

        if current_chapter > 0:
            # Skip lines that are running headers (they start with "الحديث" and the ordinal)
            is_running_header = False
            for ord_str in ordinals_map.keys():
                 if line_clean.startswith("الحديث " + ord_str) or line_clean.startswith("الحديث" + ord_str):
                     is_running_header = True
                     break

            # Additional check: Some running headers have symbols around them
            if "الحديث" in line_clean and found_chapter > 0 and len(line_clean) < 80:
                # it's likely a header or running header
                is_running_header = True

            if is_running_header:
                continue

            # Skip page numbers
            if re.match(r'^[\d\-\s]+$', line_clean):
                continue

            chapters[current_chapter].append(line_clean)

    print(f"Found explanations for {sum(1 for i in range(1, 43) if chapters[i])} out of 42 chapters.")

    out = []
    for i in range(1, 43):
        out.append({
            "id": i,
            "explanation": "\n".join(chapters[i]).strip()
        })

    with open('scripts/parsed_uthaymeen.json', 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    parse_uthaymeen('scripts/uthaymeen_djvu.txt')
