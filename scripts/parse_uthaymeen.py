import json
import re

def arabic_to_int(arabic_str):
    mapping = {
        "الأول": 1, "الثاني": 2, "الثالث": 3, "الرابع": 4, "الخامس": 5,
        "السادس": 6, "السابع": 7, "الثامن": 8, "التاسع": 9, "العاشر": 10,
        "الحادي عشر": 11, "الثاني عشر": 12, "الثالث عشر": 13, "الرابع عشر": 14, "الخامس عشر": 15,
        "السادس عشر": 16, "السابع عشر": 17, "الثامن عشر": 18, "التاسع عشر": 19, "العشرون": 20,
        "الحادي والعشرون": 21, "الثاني والعشرون": 22, "الثالث والعشرون": 23, "الرابع والعشرون": 24, "الخامس والعشرون": 25,
        "السادس والعشرون": 26, "السابع والعشرون": 27, "الثامن والعشرون": 28, "التاسع والعشرون": 29, "الثلاثون": 30,
        "الحادي والثلاثون": 31, "الثاني والثلاثون": 32, "الثالث والثلاثون": 33, "الرابع والثلاثون": 34, "الخامس والثلاثون": 35,
        "السادس والثلاثون": 36, "السابع والثلاثون": 37, "الثامن والثلاثون": 38, "التاسع والثلاثون": 39, "الأربعون": 40,
        "الحادي والأربعون": 41, "الثاني والأربعون": 42
    }
    arabic_str = re.sub(r'\s+', ' ', arabic_str).strip()
    return mapping.get(arabic_str, 0)

def extract_explanations(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # The actual chapter headers always have symbols around them in this specific PDF OCR like:
    # 8 الحديثالأول 8 or 8 الحديثالثاني 8 (no space often!)
    # Let's find exactly these headings to split the main document up.

    # We can also just search for "الشرح" as the starting point.
    # The OCR text has many running headers. A running header is typically on one line.

    # Let's remove ALL running headers first.
    # A running header looks like: "الحديث التاسع والعشرون: لقد سألت عن عظيم وإنه ليسير 625"
    # Or "6 2 شرح الأريعين النووية"
    # We can regex out any line that starts with "الحديث" and ends with a number or contains ":" and is less than ~70 chars.

    lines = content.split('\n')
    cleaned_full_text = []

    for line in lines:
        stripped = line.strip()

        # Remove page numbers
        if re.match(r'^\d+$', stripped):
            continue

        # Remove "شرح الأربعين النووية" running headers
        if "شرح الأربعين النووية" in stripped and len(stripped) < 40:
            continue

        # Remove "الحديث..." running headers. These usually end with a number or symbol or have colon.
        if stripped.startswith("الحديث"):
            # Check if it's a chapter title block which looks like:
            # 8 الحديث الأول 8
            # running header check:
            if ":" in stripped and len(stripped) < 100:
                continue # Running header usually has colon, whereas the main title block might be just the hadith name.

        cleaned_full_text.append(line)

    content = "\n".join(cleaned_full_text)

    # Now that running headers are removed, let's find the main "الشرح" blocks.
    # We should have exactly 42 of them.
    sharah_matches = list(re.finditer(r'(?m)^\s*الشرح\s*$', content))

    # Check how many we found
    # print(f"Found {len(sharah_matches)} Sharah blocks.")

    # Since we want to map them to 1..42, we'll assume they are in order.
    # Let's make sure we only grab up to the TOC.
    toc_match = re.search(r'الفهرس التفصيلي', content)
    if toc_match:
        content = content[:toc_match.start()]

    sharah_matches = list(re.finditer(r'(?m)^\s*الشرح\s*$', content))

    final_explanations = []

    hadith_index = 1
    for i in range(len(sharah_matches)):
        if hadith_index > 42:
            break

        start = sharah_matches[i].end()
        end = sharah_matches[i+1].start() if i + 1 < len(sharah_matches) else len(content)

        chunk = content[start:end]

        # We need to trim the end of the chunk because it includes the next hadith's text before its "الشرح".
        # Let's search for "الحديث" in this chunk, which signifies the start of the next hadith block.
        # But wait, there might be references to "الحديث" in the explanation.
        # Instead, we look for a line containing "الحديث" and some ordinal, maybe surrounded by symbols.

        pattern = r'(?m)^\s*(?:\[|\(|\<|\{||8|©|@)*\s*الحديث\s*(?:الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر|الحادي\s*عشر|الثاني\s*عشر|الثالث\s*عشر|الرابع\s*عشر|الخامس\s*عشر|السادس\s*عشر|السابع\s*عشر|الثامن\s*عشر|التاسع\s*عشر|العشرون|الحادي\s*والعشرون|الثاني\s*والعشرون|الثالث\s*والعشرون|الرابع\s*والعشرون|الخامس\s*والعشرون|السادس\s*والعشرون|السابع\s*والعشرون|الثامن\s*والعشرون|التاسع\s*والعشرون|الثلاثون|الحادي\s*والثلاثون|الثاني\s*والثلاثون|الثالث\s*والثلاثون|الرابع\s*والثلاثون|الخامس\s*والثلاثون|السادس\s*والثلاثون|السابع\s*والثلاثون|الثامن\s*والثلاثون|التاسع\s*والثلاثون|الأربعون|الحادي\s*والأربعون|الثاني\s*والأربعون)'

        next_hadith_match = re.search(pattern, chunk)
        if next_hadith_match:
            exp_text = chunk[:next_hadith_match.start()]
        else:
            exp_text = chunk

        final_explanations.append({
            "id": hadith_index,
            "explanation": exp_text.strip()
        })
        hadith_index += 1

    with open('scripts/parsed_uthaymeen.json', 'w', encoding='utf-8') as f:
        json.dump(final_explanations, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    extract_explanations("scripts/uthaymeen_djvu.txt")
