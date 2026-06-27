import json
import re

def main():
    with open('scripts/uthaymeen_djvu.txt', 'r', encoding='utf-8') as f:
        lines = f.readlines()

    arabic_ordinals = [
        "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر",
        "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون",
        "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون",
        "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "الأربعون",
        "الحادي والأربعون", "الثاني والأربعون"
    ]
    # For OCR matching, add variations without spaces or alifs.

    # We can split the whole text into pages using empty lines or whatever separates it.
    # Actually, a better approach to find start points is searching for "* الشرح:" since Uthaymeen's explanation follows this?

    sharah_indices = []
    for i, line in enumerate(lines):
        if "الشرح" in line and len(line.strip()) < 30:
            sharah_indices.append(i)

    print(f"Found {len(sharah_indices)} lines with 'الشرح' that are short.")

if __name__ == '__main__':
    main()
