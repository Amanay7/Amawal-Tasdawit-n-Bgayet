import edge_tts
import asyncio
import json
import os

async def generate_audio():
    with open('/app/app/arbaeen/www/data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    os.makedirs('/app/app/arbaeen/www/audio', exist_ok=True)

    voice = "ar-SA-HamedNeural"

    for item in data:
        num = item['number']
        text = item['text']
        output_file = f"/app/app/arbaeen/www/audio/{num}.mp3"

        if not os.path.exists(output_file):
            print(f"Generating audio for Hadith {num}...")

            # Retry mechanism
            max_retries = 3
            for attempt in range(max_retries):
                try:
                    communicate = edge_tts.Communicate(text, voice)
                    await communicate.save(output_file)
                    print(f"Success for Hadith {num}")
                    break
                except Exception as e:
                    print(f"Attempt {attempt + 1} failed for Hadith {num}: {e}")
                    if attempt == max_retries - 1:
                        print(f"Could not generate audio for Hadith {num}")

if __name__ == '__main__':
    asyncio.run(generate_audio())
