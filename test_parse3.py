import re
with open('scripts/uthaymeen_djvu.txt', 'r', encoding='utf-8') as f:
    text = f.read()

# Since the OCR is imperfect, we could fetch from raw arabic text for the hadiths first
# The memory says:
# "The raw Arabic text for the 42 Nawawi hadiths can be retrieved via the Fawaz Ahmed Hadith API at https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json."
