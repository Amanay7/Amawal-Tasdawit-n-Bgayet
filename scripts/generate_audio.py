import json
import os
import asyncio
import edge_tts

async def generate_audio(text, output_file, voice="ar-SA-HamedNeural"):
    for attempt in range(3):
        try:
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(output_file)
            print(f"Successfully generated {output_file}")
            return True
        except Exception as e:
            print(f"Attempt {attempt+1} failed for {output_file}: {e}")
            await asyncio.sleep(2)
    print(f"Failed to generate {output_file} after 3 attempts")
    return False

async def main():
    audio_dir = "app/arbaeen/www/audio"
    os.makedirs(audio_dir, exist_ok=True)

    with open('app/arbaeen/www/data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)

    for item in data:
        hadith_text = item['title'] + ".\n" + item['text']
        explanation_text = item['explanation']

        hadith_file = os.path.join(audio_dir, f"hadith_{item['id']}.mp3")
        explanation_file = os.path.join(audio_dir, f"explanation_{item['id']}.mp3")

        if not os.path.exists(hadith_file):
            await generate_audio(hadith_text, hadith_file)

        if not os.path.exists(explanation_file):
            await generate_audio(explanation_text, explanation_file)

if __name__ == "__main__":
    asyncio.run(main())
