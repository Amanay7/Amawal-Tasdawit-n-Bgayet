import json
import asyncio
import edge_tts
import os

async def main():
    with open("app/arbaeen/www/data.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    os.makedirs("app/arbaeen/www/audio", exist_ok=True)

    VOICE = "ar-SA-HamedNeural"

    for item in data:
        hadith_id = item['id']
        hadith_text = item['hadith']
        print(f"Generating audio for Hadith {hadith_id}...")

        communicate = edge_tts.Communicate(hadith_text, VOICE)
        await communicate.save(f"app/arbaeen/www/audio/hadith_{hadith_id}.mp3")

        explanation_text = item['explanation']
        communicate = edge_tts.Communicate(explanation_text, VOICE)
        await communicate.save(f"app/arbaeen/www/audio/explanation_{hadith_id}.mp3")

if __name__ == "__main__":
    asyncio.run(main())
