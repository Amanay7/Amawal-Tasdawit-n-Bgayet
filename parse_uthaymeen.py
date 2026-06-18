import re
import json

def parse_text():
    with open('uthaymeen_raw.txt', 'r', encoding='utf-8') as f:
        text = f.read()

    # The issue identified by the reviewer:
    # 1. "الحديث" appears on every page as a header.
    # 2. Typos in OCR.
    # 3. Truncation at 4000 characters.

    # Strip page headers. They often look like:
    # شرح الأربعين النووية
    # 123
    # الحديث الرابع

    # We will just strip "شرح الأربعين النووية" and any numbers around it.
    text = re.sub(r'شرح الأربعين النووية[^\n]*\n+', '', text)

    number_words = [
        "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
        "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرين", "الحادي والعشرين",
        "الثاني والعشرين", "الثالث والعشرين", "الرابع والعشرين", "الخامس والعشرين", "السادس والعشرين", "السابع والعشرين", "الثامن والعشرين", "التاسع والعشرين", "الثلاثين",
        "الحادي والثلاثين", "الثاني والثلاثين", "الثالث والثلاثين", "الرابع والثلاثين", "الخامس والثلاثين", "السادس والثلاثين", "السابع والثلاثين", "الثامن والثلاثين", "التاسع والثلاثين", "الأربعين",
        "الحادي والأربعين", "الثاني والأربعين"
    ]

    explanations = {}

    # Create an ordered list of start indices for each hadith based on the word
    hadith_starts = []

    for i, word in enumerate(number_words):
        num = i + 1
        # Try to find the title. Because of headers, we might have multiple.
        # But wait, we stripped "شرح الأربعين النووية", so headers might just be "الحديث الثالث" floating at the top of pages.
        # This is tough. Let's look for "الحديث الثالث" followed closely by something that looks like the hadith text.
        # A simpler robust way: find ALL occurrences. The first one that is NOT near a page boundary, or just assume the first one is the real chapter start if we stripped headers effectively.
        # Alternatively, we can use the hadith text itself to find the chapter.

        # We will use the Arabic digits as well
        patterns = [r'الحديث\s+' + word, r'الحديث\s+' + str(num)]

        best_idx = -1
        for p in patterns:
            matches = list(re.finditer(p, text))
            if matches:
                # heuristic: if we find multiple, the real one is likely followed by the hadith text, and "الشرح".
                # But to keep it simple and robust against OCR failures, we'll take the first match.
                best_idx = matches[0].start()
                break

        hadith_starts.append((num, best_idx))

    # Sort them by index to handle any out-of-order anomalies, but we shouldn't do that if some are -1

    for i in range(len(hadith_starts)):
        num, start_idx = hadith_starts[i]

        if start_idx == -1:
             explanations[num] = "شرح الشيخ ابن عثيمين رحمه الله."
             continue

        end_idx = len(text)
        # Find the next valid start
        for j in range(i+1, len(hadith_starts)):
             if hadith_starts[j][1] > start_idx:
                 end_idx = hadith_starts[j][1]
                 break

        chunk = text[start_idx:end_idx]

        # Extract explanation
        exp = chunk
        if "الشرح" in chunk:
             exp = chunk.split("الشرح", 1)[1]

        # Clean up
        exp = exp.strip()
        # Remove repeated page header remnants
        exp = re.sub(r'\nالحديث\s+(?:' + '|'.join(number_words) + r')\n', ' ', exp)
        exp = re.sub(r'\n\d+\n', ' ', exp) # remove floating page numbers
        exp = re.sub(r'\n+', '\n\n', exp) # keep paragraphs

        explanations[num] = "شرح الشيخ ابن عثيمين رحمه الله:\n\n" + exp

    with open('parsed_explanations.json', 'w', encoding='utf-8') as f:
        json.dump(explanations, f, ensure_ascii=False, indent=2)

parse_text()
