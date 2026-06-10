import json
import os
import asyncio
import edge_tts

async def generate_audio_for_text(text, filename):
    voice = "ar-SA-HamedNeural"
    max_retries = 3
    for attempt in range(max_retries):
        try:
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(filename)
            print(f"Generated {filename}")
            return
        except Exception as e:
            print(f"Attempt {attempt+1} failed for {filename}: {e}")
            if attempt == max_retries - 1:
                print(f"Failed to generate {filename} after {max_retries} attempts.")
            else:
                await asyncio.sleep(2)

async def main():
    os.makedirs('app/arbaeen/www/audio', exist_ok=True)
    with open('app/arbaeen/www/data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    for hadith in data['hadiths']:
        text_to_read = hadith['text'] + "\n\nالشرح:\n" + hadith['explanation']
        filename = f"app/arbaeen/www/audio/hadith_{hadith['id']}.mp3"
        await generate_audio_for_text(text_to_read, filename)

if __name__ == "__main__":
    asyncio.run(main())
