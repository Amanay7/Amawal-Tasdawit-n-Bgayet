import re
with open('scripts/uthaymeen_djvu.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's try to match something like "الحديث الثاني"
for line in text.split('\n'):
    if "الحديث الثاني" in line:
        print(line)
