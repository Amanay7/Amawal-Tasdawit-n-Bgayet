import json
import asyncio
import edge_tts
import os
import sys

VOICE = "ar-SA-HamedNeural"

async def generate_audio(text, output_file):
    max_retries = 3
    for attempt in range(max_retries):
        try:
            communicate = edge_tts.Communicate(text, VOICE)
            await communicate.save(output_file)
            print(f"Generated {output_file}")
            return
        except Exception as e:
            print(f"Attempt {attempt+1} failed for {output_file}: {e}")
            if attempt == max_retries - 1:
                print(f"Failed to generate audio for {output_file} after {max_retries} attempts.")

async def main():
    data_file = 'app/arbaeen/www/data.json'
    if not os.path.exists(data_file):
        print(f"Error: {data_file} not found.")
        return

    with open(data_file, 'r', encoding='utf-8') as f:
        hadiths = json.load(f)

    audio_dir = 'app/arbaeen/www/audio'
    os.makedirs(audio_dir, exist_ok=True)

    for hadith in hadiths:
        audio_file_text = os.path.join(audio_dir, f"hadith_{hadith['id']}_text.mp3")
        await generate_audio(hadith['text'], audio_file_text)

        audio_file_exp = os.path.join(audio_dir, f"hadith_{hadith['id']}_exp.mp3")
        await generate_audio(hadith['explanation'], audio_file_exp)

if __name__ == "__main__":
    asyncio.run(main())
