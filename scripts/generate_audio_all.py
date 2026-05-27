import json
import asyncio
import edge_tts
import os

async def main():
    os.makedirs('app/arbaeen/www/audio', exist_ok=True)
    with open('app/arbaeen/www/data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    VOICE = "ar-SA-HamedNeural"

    for item in data:
        text = f"{item['title']}. {item['hadith']} {item['explanation']}"
        output_file = f"app/arbaeen/www/audio/hadith_{item['id']}.mp3"
        if not os.path.exists(output_file):
            print(f"Generating audio for Hadith {item['id']}...")
            communicate = edge_tts.Communicate(text, VOICE)
            await communicate.save(output_file)
        else:
            print(f"Audio for Hadith {item['id']} already exists.")

if __name__ == "__main__":
    asyncio.run(main())
