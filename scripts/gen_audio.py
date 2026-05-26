import edge_tts
import asyncio
import json

async def main():
    voice = "ar-SA-HamedNeural"

    with open('app/arbaeen/www/data/book.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    for h in data:
        print(f"Generating audio for Hadith {h['id']}...")
        text_to_read = f"{h['title']}. نص الحديث. {h['text']}. الشرح. {h['explanation']}"
        communicate = edge_tts.Communicate(text_to_read, voice)
        await communicate.save(f"app/arbaeen/www/audio/hadith_{h['id']}.mp3")

if __name__ == "__main__":
    asyncio.run(main())
