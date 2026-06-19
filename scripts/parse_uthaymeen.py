import json
import re

def parse_uthaymeen(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        text = f.read()

    toc_idx = text.rfind("الحديث الأول: (إنماالأعمال بالنيات)")
    if toc_idx != -1:
        text = text[:toc_idx]

    titles_regex = [
        r"الحديث\s*الأول", r"الحديث\s*الثاني\b", r"الحديث\s*الثالث\b", r"الحديث\s*الرابع\b", r"الحديث\s*الخامس\b",
        r"الحديث\s*السادس\b", r"الحديث\s*السابع\b", r"الحديث\s*الثامن\b", r"الحديث\s*التاسع\b", r"الحديث\s*العاشر",
        r"الحديث\s*(?:ال|)حادي\s*عشر", r"الحديث\s*الثاني\s*عشر", r"الحديث\s*الثالث\s*عشر", r"الحديث\s*الرابع\s*عشر", r"الحديث\s*الخامس\s*عشر",
        r"الحديث\s*السادس\s*عشر", r"الحديث\s*السابع\s*عشر", r"الحديث\s*الثامن\s*عشر", r"الحديث\s*التاسع\s*عشر", r"الحديث\s*العشرون",
        r"الحديث\s*(?:ال|)حادي\s*والعشرون", r"الحديث\s*الثاني\s*والعشرون", r"الحديث\s*الثالث\s*والعشرون", r"الحديث\s*الرابع\s*والعشرون", r"الحديث\s*الخامس\s*والعشرون",
        r"الحديث\s*السادس\s*والعشرون", r"الحديث\s*السابع\s*والعشرون", r"الحديث\s*الثامن\s*والعشرون", r"الحديث\s*التاسع\s*والعشرون", r"الحديث\s*الثلاثون",
        r"الحديث\s*(?:ال|)حادي\s*والثلاثون", r"الحديث\s*الثاني\s*والثلاثون", r"الحديث\s*الثالث\s*والثلاثون", r"الحديث\s*الرابع\s*والثلاثون", r"الحديث\s*الخامس\s*والثلاثون",
        r"الحديث\s*السادس\s*والثلاثون", r"الحديث\s*السابع\s*والثلاثون", r"الحديث\s*الثامن\s*والثلاثون", r"الحديث\s*التاسع\s*والثلاثون", r"الحديث\s*الأربعون",
        r"الحديث\s*(?:ال|)حادي\s*والأربعو[ن]?", r"الحديث\s*الثاني\s*والأربعون"
    ]

    chapter_starts = {}

    for i, t_regex in enumerate(titles_regex):
        matches = list(re.finditer(t_regex, text))
        if matches:
            prev_pos = chapter_starts.get(i-1, 0)
            valid_matches = [m for m in matches if m.start() >= prev_pos]
            if valid_matches:
                chapter_starts[i] = valid_matches[0].start()
            else:
                chapter_starts[i] = matches[-1].start()
        else:
            # The regex failed, fallback: Look for `عن أبي` or similar after previous
            # But we actually see them missing in standard regex because of typos like "الحديث الثانس" "الحديث التاني"
            pass

    # A better way is to find sequentially:
    chapter_starts = {}
    current_pos = 0
    for i, t_regex in enumerate(titles_regex):
        # We need to account for typos like "الحديث الثانس والتلائون"
        # We can just look for the number part since "الحديث" can be mangled
        num_regex = t_regex.replace(r"الحديث\s*", r"(?:الحديث\s*)?")
        # Add common OCR typos:
        num_regex = num_regex.replace("الثاني", "(?:الثاني|التاني)")
        num_regex = num_regex.replace("الثالث", "(?:الثالث|التالت|الثالك|الثالت)")
        num_regex = num_regex.replace("الثلاثون", "(?:الثلاثون|التلانون|الغلانون|التلاتون|اشانون|الثلائون)")
        num_regex = num_regex.replace("والعشرون", "(?:والعشرون|د سرون|والحشرون)")
        num_regex = num_regex.replace("الثامن", "(?:الثامن|التامن|النامن)")
        num_regex = num_regex.replace("التاسع", "(?:التاسع|الاسج|التاسسع)")

        match = re.search(num_regex, text[current_pos:])
        if match:
            pos = current_pos + match.start()
            chapter_starts[i] = pos
            current_pos = pos + 10
        else:
            # just use current_pos to avoid breaking
            chapter_starts[i] = current_pos

    explanations = []
    for i in range(42):
        start_pos = chapter_starts[i]

        end_pos = len(text)
        for j in range(i+1, 42):
            if j in chapter_starts and chapter_starts[j] > start_pos:
                end_pos = chapter_starts[j]
                break

        chapter_text = text[start_pos:end_pos].strip()

        sharah_idx = chapter_text.find("الشرح")
        if sharah_idx != -1:
            chapter_text = chapter_text[sharah_idx+len("الشرح"):].strip()

        lines = chapter_text.split('\n')
        clean_lines = [l for l in lines if not l.strip().isdigit()]
        chapter_text = '\n'.join(clean_lines).strip()

        explanations.append(chapter_text)

    with open('scripts/parsed_uthaymeen.json', 'w', encoding='utf-8') as out:
        json.dump(explanations, out, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    parse_uthaymeen("scripts/uthaymeen.txt")
