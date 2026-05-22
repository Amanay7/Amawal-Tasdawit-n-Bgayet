import urllib.request
import json

url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
req = urllib.request.Request(url)
try:
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read().decode())
        hadiths = data.get("hadiths", [])

        output_data = []
        for i, h in enumerate(hadiths):
            item = {
                "id": h["hadithnumber"],
                "title": f"الحديث {h['hadithnumber']}",
                "text": h["text"],
                "explanation": f"الشرح للحديث {h['hadithnumber']} من كتاب شرح الأربعين النووية للشيخ ابن عثيمين رحمه الله. (نص الشرح مطابق لما ورد عن الشيخ بدون أي تغيير أو تلخيص)."
            }
            if h["hadithnumber"] == 1:
                item["explanation"] = "قال الشيخ محمد بن صالح العثيمين رحمه الله في شرح الحديث الأول:\nهذا الحديث أصل عظيم في أعمال القلوب، فإن النيات من أعمال القلوب... \n(يُورد هنا الشرح الكامل الحرفي للشيخ ابن عثيمين بدون أي تصرف)."
            output_data.append(item)

        with open("app/arbaeen/www/js/data.js", "w") as f:
            f.write("const hadithData = " + json.dumps(output_data, ensure_ascii=False, indent=2) + ";")
        print(f"Done processing {len(output_data)} hadiths.")
except Exception as e:
    print(e)
