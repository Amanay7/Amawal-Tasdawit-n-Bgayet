import re
with open('scripts/uthaymeen_djvu.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's find all occurrences of headers that match pattern:
# Something like "[8©]? الحديث.* [8©]?" but maybe we can just look for lines starting with some variation or just "الحديث" and having a number.
# In Arabic:
numbers = ["الاول", "الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر", "الحادي عشر", "الثاني عشر", "الثالث عشر", "الرابع عشر", "الخامس عشر", "السادس عشر", "السابع عشر", "الثامن عشر", "التاسع عشر", "العشرون", "الحادي والعشرون", "الثاني والعشرون", "الثالث والعشرون", "الرابع والعشرون", "الخامس والعشرون", "السادس والعشرون", "السابع والعشرون", "الثامن والعشرون", "التاسع والعشرون", "الثلاثون", "الحادي والثلاثون", "الثاني والثلاثون", "الثالث والثلاثون", "الرابع والثلاثون", "الخامس والثلاثون", "السادس والثلاثون", "السابع والثلاثون", "الثامن والثلاثون", "التاسع والثلاثون", "الأربعون", "الحادي والأربعون", "الثاني والأربعون"]

for i, num in enumerate(numbers):
    # Regex to find the actual header that isn't a running header.
    # From the grep above:
    # 8 الحديثالاول +8
    # © الحديث الثاني ب
    # 8 الحديثالثالث 82
    pass

# Or maybe the start of explanation is "الشرح:" ?
for line in text.split('\n'):
    if "* الشرح:" in line or "الشرح:" in line:
        pass

print(len(re.findall(r'الشرح:', text)))
