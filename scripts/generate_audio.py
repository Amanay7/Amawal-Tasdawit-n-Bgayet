import edge_tts
import asyncio
import json
import os

async def generate_audio():
    with open('www/data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    os.makedirs('www/audio', exist_ok=True)

    voice = "ar-SA-HamedNeural"

    for hadith in data:
        audio_path = f"www/{hadith['audio_path']}"
        if not os.path.exists(audio_path):
            print(f"Generating audio for Hadith {hadith['number']}...")
            text = hadith['text']

            # Retry mechanism
            for attempt in range(3):
                try:
                    communicate = edge_tts.Communicate(text, voice)
                    await communicate.save(audio_path)
                    print(f"Success for Hadith {hadith['number']}")
                    break
                except Exception as e:
                    print(f"Attempt {attempt + 1} failed: {e}")
                    await asyncio.sleep(2)
            else:
                print(f"Failed to generate audio for Hadith {hadith['number']} after 3 attempts.")

if __name__ == "__main__":
    asyncio.run(generate_audio())
