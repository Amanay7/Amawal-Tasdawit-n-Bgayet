import json
import asyncio
import edge_tts
import os

async def main():
    os.makedirs('audio', exist_ok=True)
    with open('scripts/data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    VOICE = "ar-SA-HamedNeural"

    for item in data:
        text = f"{item['title']}. {item['hadith']} {item['explanation']}"
        output_file = f"audio/hadith_{item['id']}.mp3"
        print(f"Generating audio for Hadith {item['id']}...")
        communicate = edge_tts.Communicate(text, VOICE)
        await communicate.save(output_file)

if __name__ == "__main__":
    asyncio.run(main())
