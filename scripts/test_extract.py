import re
with open('scripts/uthaymeen_djvu.txt', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# A known sequence of headings. We can look for lines that contain these ordinals, "الحديث", and don't match the frequent running headers.
from collections import Counter
line_counter = Counter([l.strip() for l in lines if l.strip()])

possible_starts = []
for i, line in enumerate(lines):
    ls = line.strip()
    if not ls: continue
    # if it is a running header (appears > 2 times), skip
    if line_counter[ls] > 2:
        continue
    # we know the exact chapters from the table of contents or headers.
    # let's find lines starting with "8 الحديث" or "© الحديث"
    if re.match(r'^[8©]\s*الحديث', ls):
        possible_starts.append((i, ls))

for p in possible_starts:
    print(p)
