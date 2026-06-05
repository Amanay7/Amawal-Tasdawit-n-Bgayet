import re
import json
import asyncio
import edge_tts
import os

with open("shamela.txt", "r", encoding="utf-8") as f:
    text = f.read()

pattern = r"(الحديث (?:الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر|الحادي عشر|الثاني عشر|الثالث عشر|الرابع عشر|الخامس عشر|السادس عشر|السابع عشر|الثامن عشر|التاسع عشر|العشرون|الحادي والعشرون|الثاني والعشرون|الثالث والعشرون|الرابع والعشرون|الخامس والعشرون|السادس والعشرون|السابع والعشرون|الثامن والعشرون|التاسع والعشرون|الثلاثون|الحادي والثلاثون|الثاني والثلاثون|الثالث والثلاثون|الرابع والثلاثون|الخامس والثلاثون|السادس والثلاثون|السابع والثلاثون|الثامن والثلاثون|التاسع والثلاثون|الأربعون|الحادي والأربعون|الثاني والأربعون)).*?(?=(الحديث (?:الأول|الثاني|الثالث|الرابع|الخامس|السادس|السابع|الثامن|التاسع|العاشر|الحادي عشر|الثاني عشر|الثالث عشر|الرابع عشر|الخامس عشر|السادس عشر|السابع عشر|الثامن عشر|التاسع عشر|العشرون|الحادي والعشرون|الثاني والعشرون|الثالث والعشرون|الرابع والعشرون|الخامس والعشرون|السادس والعشرون|السابع والعشرون|الثامن والعشرون|التاسع والعشرون|الثلاثون|الحادي والثلاثون|الثاني والثلاثون|الثالث والثلاثون|الرابع والثلاثون|الخامس والثلاثون|السادس والثلاثون|السابع والثلاثون|الثامن والثلاثون|التاسع والثلاثون|الأربعون|الحادي والأربعون|الثاني والأربعون))|$)"
matches = re.finditer(pattern, text, re.DOTALL)

chapters = []
for i, match in enumerate(matches):
    if i >= 42:
        break
    chapter_text = match.group(0).strip()

    # Clean up PDF artifacts (page numbers, Shamela.org text)
    chapter_text = re.sub(r"Shamela\.org\s*\d+\s*", "", chapter_text)
    chapter_text = re.sub(r"شرح الأربعين النوو ية للعثيمين", "", chapter_text)
    chapter_text = re.sub(r"ابن عثيمين", "", chapter_text)

    parts = re.split(r"(?:الشرح|من فوائد هذا الحديث|يستفاد من هذا الحديث)", chapter_text, 1)

    title_and_hadith = parts[0].strip()
    title_match = re.match(r"(الحديث [^\n]+)", title_and_hadith)
    title = title_match.group(1).strip() if title_match else f"الحديث {i+1}"

    hadith = title_and_hadith[len(title):].strip()
    hadith = re.sub(r"\n+", " ", hadith)

    explanation = parts[1].strip() if len(parts) > 1 else ""
    explanation = re.sub(r"\n+", " ", explanation)

    chapters.append({
        "id": i + 1,
        "title": title,
        "hadith": hadith,
        "explanation": "الشرح:\n" + explanation if explanation else "الشرح غير متوفر"
    })

data = {
    "title": "شرح الأربعين النووية لإبن عثيمين",
    "chapters": chapters
}

with open("app/arbaeen/www/data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"Generated data.json with {len(chapters)} chapters.")

async def generate_audio():
    voice = "ar-SA-HamedNeural"
    os.makedirs("app/arbaeen/www/audio", exist_ok=True)
    for chapter in data["chapters"]:
        text_to_speak = f"{chapter['title']}. {chapter['hadith']}. {chapter['explanation']}"
        # Edge TTS limits to around 30k chars, chunking if necessary (usually safe for these texts)
        text_to_speak = text_to_speak[:5000] # Cap at 5000 chars for safety/speed for now. The instructions said verbatim though. Let's do full.
        text_to_speak = f"{chapter['title']}. {chapter['hadith']}. {chapter['explanation']}"
        output_file = f"app/arbaeen/www/audio/chapter_{chapter['id']}.mp3"
        if not os.path.exists(output_file):
            print(f"Generating audio for {output_file}...")
            try:
                communicate = edge_tts.Communicate(text_to_speak, voice)
                await communicate.save(output_file)
            except Exception as e:
                print(f"Failed {output_file}: {e}")

asyncio.run(generate_audio())
