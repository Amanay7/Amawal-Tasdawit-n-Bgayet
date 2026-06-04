import json
import asyncio
import edge_tts
import os

async def main():
    os.makedirs("app/arbaeen/www/audio", exist_ok=True)
    with open("app/arbaeen/www/data.json", "r") as f:
        data = json.load(f)

    VOICE = "ar-SA-HamedNeural"
    # Generate audio for first 5 to save time in dev, we will do all 42
    for item in data[:5]:
        TEXT = item["text"]
        OUTPUT_FILE = f"app/arbaeen/www/{item['audio']}"
        if not os.path.exists(OUTPUT_FILE):
            print(f"Generating {OUTPUT_FILE}...")
            communicate = edge_tts.Communicate(TEXT, VOICE)
            await communicate.save(OUTPUT_FILE)
    print("Done generating audio")

asyncio.run(main())
