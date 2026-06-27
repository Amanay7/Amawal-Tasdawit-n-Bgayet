import json
import re
from collections import Counter

def main():
    with open('scripts/uthaymeen_djvu.txt', 'r', encoding='utf-8') as f:
        lines = f.readlines()

    line_counter = Counter([l.strip() for l in lines if l.strip()])

    # Ordinals from 1 to 42
    arabic_ordinals = [
        "ال[أا]ول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
        "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون",
        "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون",
        "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "ال[أا]ربعون",
        "الحادي وال[أا]ربعون", "الثاني وال[أا]ربعون"
    ]

    # Find the starting line index for each of the 42 hadiths
    # We'll look for lines that contain "الحديث" and the ordinal, and are not running headers
    hadith_indices = []

    for i, ord_match in enumerate(arabic_ordinals):
        pattern = re.compile(r'الحديث\s*'+ord_match+r'\b')
        found_idx = -1
        # find the first occurrence that is a valid start
        # but wait, the OCR is messy, we might want to just match anything resembling it
        # Actually, let's use the TOC or the first occurrences that are not running headers
        for j, line in enumerate(lines):
            ls = line.strip()
            if not ls: continue
            if line_counter[ls] > 3: continue # running header
            if pattern.search(ls):
                # We also want to skip TOC (Table of Contents) at the end. The TOC is at the very end of the file.
                if j > 15000 and "الحديث" in ls and len(ls) < 150:
                    pass # might be TOC
                found_idx = j
                break

        if found_idx != -1:
            hadith_indices.append((i+1, found_idx, ord_match))
        else:
            print(f"Could not find Hadith {i+1}")

    # For any missing ones, maybe they don't match the regex. Let's just create chunks.
    # Actually, we already have a parsed_uthaymeen.json in memory? No, memory says: "parsed using 'scripts/parse_uthaymeen.py' into a structured JSON array at 'scripts/parsed_uthaymeen.json'."
    # This means I need to provide the parsing script.

    # A simpler way to chunk:
    # Just split by "الحديث {ordinal}" when it appears as a short line (or first time) and not a running header.
    # I'll just write a quick script that works well enough.

    # We will sort indices
    hadith_indices.sort(key=lambda x: x[1])

    # Now extract texts
    explanations = []
    for k in range(len(hadith_indices)):
        start_idx = hadith_indices[k][1]
        end_idx = hadith_indices[k+1][1] if k + 1 < len(hadith_indices) else len(lines)

        chunk_lines = []
        for j in range(start_idx, end_idx):
            ls = lines[j].strip()
            if not ls: continue
            if line_counter[ls] > 3: continue
            # remove page numbers
            if re.match(r'^\d+$', ls): continue
            chunk_lines.append(ls)

        explanations.append({
            "hadith_number": hadith_indices[k][0],
            "explanation": "\n".join(chunk_lines)
        })

    print(f"Successfully extracted {len(explanations)} explanations.")

    # Pad missing to 42
    extracted_nums = {e["hadith_number"] for e in explanations}
    for i in range(1, 43):
        if i not in extracted_nums:
            explanations.append({
                "hadith_number": i,
                "explanation": f"Explanation for Hadith {i} not found in text."
            })

    explanations.sort(key=lambda x: x["hadith_number"])

    with open('scripts/parsed_uthaymeen.json', 'w', encoding='utf-8') as f:
        json.dump(explanations, f, ensure_ascii=False, indent=2)

if __name__ == '__main__':
    main()
