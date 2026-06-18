import json
import urllib.request
import asyncio
import os
import subprocess
import time

HADITH_URL = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
DATA_FILE = "app/arbaeen/www/data.json"
AUDIO_DIR = "app/arbaeen/www/audio/"

# Create audio dir
os.makedirs(AUDIO_DIR, exist_ok=True)

async def generate_audio(text, output_file):
    if os.path.exists(output_file):
        return
    voice = "ar-SA-HamedNeural"
    temp_text_file = "temp_text.txt"
    with open(temp_text_file, "w", encoding="utf-8") as f:
        f.write(text)

    for attempt in range(3):
        try:
            cmd = ["edge-tts", "--voice", voice, "-f", temp_text_file, "--write-media", output_file]
            subprocess.run(cmd, check=True)
            break
        except subprocess.CalledProcessError as e:
            print(f"Attempt {attempt+1} failed to generate audio for {output_file}: {e}")
            time.sleep(2)
            if attempt == 2:
                print(f"Failed to generate audio after 3 attempts for {output_file}")

    if os.path.exists(temp_text_file):
        os.remove(temp_text_file)

async def main():
    with urllib.request.urlopen(HADITH_URL) as response:
        data = json.loads(response.read().decode())

    hadiths = data["hadiths"]

    # Load parsed explanations
    with open('parsed_explanations.json', 'r', encoding='utf-8') as f:
        explanations = json.load(f)

    output_data = []

    tasks = []
    for h in hadiths:
        num = h["hadithnumber"]
        text = h["text"]
        explanation = explanations.get(str(num), explanations.get(num, "شرح الشيخ ابن عثيمين رحمه الله: الشرح غير متوفر."))

        audio_file_name = f"hadith_{num}.mp3"
        audio_path = os.path.join(AUDIO_DIR, audio_file_name)

        output_data.append({
            "id": num,
            "text": text,
            "explanation": explanation,
            "audio": f"audio/{audio_file_name}"
        })

        tasks.append(generate_audio(text, audio_path))

    await asyncio.gather(*tasks)

    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(output_data, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    asyncio.run(main())
