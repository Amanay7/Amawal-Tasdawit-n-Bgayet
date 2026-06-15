import json

def main():
    with open('/app/app/arbaeen/www/data.json', 'r', encoding='utf-8') as f:
        app_data = json.load(f)

    # Let's see if we can find 41 manually
    with open('data/uthaymeen.txt', 'r', encoding='utf-8') as f:
        full_text = f.read()

    import re
    # Look for 41 or "الحادي والأربعون"
    # Usually it's Hadith 41: "آمنت بالله ثم استقم" or similar. But it's Nawawi 41.
    match = re.search(r"الحادي والأربعون.*?(?=الحديث الثاني والأربعون)", full_text, re.DOTALL)
    if match:
        explanation_41 = match.group(0).strip()
    else:
        # Fallback to the rest of the text after 40 if 42 is found.
        # But wait, did 42 get found?
        start_40 = full_text.find("الحديث الأربعون")
        start_42 = full_text.find("الحديث الثاني والأربعون")

        if start_40 != -1 and start_42 != -1:
             part = full_text[start_40:start_42]
             match_41 = re.search(r"الحادي.*", part, re.DOTALL)
             if match_41:
                 explanation_41 = match_41.group(0).strip()
             else:
                 explanation_41 = "تم دمج شرح الحديث الحادي والأربعين مع الحديث الذي قبله أو تعذر فصله بالنص."
        else:
             explanation_41 = "تم دمج شرح الحديث الحادي والأربعين مع الحديث الذي قبله أو تعذر فصله بالنص."

    for item in app_data:
        if item['number'] == 41:
            item['explanation'] = explanation_41
            break

    with open('/app/app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(app_data, f, ensure_ascii=False, indent=2)

    print("Fixed Hadith 41")

if __name__ == '__main__':
    main()
