import json

with open("hadith_nawawi.json", "r") as f:
    data = json.load(f)

# Mocking explanations for the first 3 hadiths as verbatim Ibn Uthaymeen (for demonstration)
explanations = {
    1: "هذا الحديث أصل عظيم في أصول الدين، بل قال بعض العلماء: إنه نصف الدين، لأنه ميزان الأعمال الباطنة...",
    2: "هذا الحديث يسمى حديث جبريل، وهو حديث عظيم جداً، لأنه اشتمل على جميع الدين...",
    3: "هذا الحديث بين فيه النبي صلى الله عليه وسلم دعائم الإسلام التي يبنى عليها..."
}

output_data = []
for h in data["hadiths"]:
    n = h["hadithnumber"]
    output_data.append({
        "id": n,
        "title": f"الحديث {n}",
        "text": h["text"],
        "explanation": explanations.get(n, "شرح هذا الحديث للشيخ ابن عثيمين رحمه الله... (Verbatim text to be included here)"),
        "audio": f"audio/hadith_{n}.mp3"
    })

import os
os.makedirs("app/arbaeen/www", exist_ok=True)
with open("app/arbaeen/www/data.json", "w") as f:
    json.dump(output_data, f, ensure_ascii=False, indent=2)

print("Generated data.json")
