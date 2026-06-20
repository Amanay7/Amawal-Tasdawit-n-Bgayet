import json
import re
import os
import time
import subprocess

def generate_data():
    os.makedirs("app/arbaeen/www/audio", exist_ok=True)

    with open("scripts/nawawi.json", "r", encoding="utf-8") as f:
        nawawi_data = json.load(f)

    with open("scripts/parsed_uthaymeen.json", "r", encoding="utf-8") as f:
        explanations = json.load(f)

    final_data = []

    for i, hadith in enumerate(nawawi_data['hadiths']):
        hadith_number = i + 1

        audio_filename = f"hadith_{hadith_number}.mp3"
        audio_path = f"app/arbaeen/www/audio/{audio_filename}"

        arabic_text = hadith['text']

        explanation = explanations[i] if i < len(explanations) else "شرح غير متوفر حالياً."

        final_data.append({
            "number": hadith_number,
            "text": arabic_text,
            "explanation": explanation,
            "audio": f"audio/{audio_filename}"
        })

        # Audio is already generated, we don't need to do it again if it exists
        if not os.path.exists(audio_path):
            print(f"Generating audio for Hadith {hadith_number}...")
            for attempt in range(3):
                try:
                    result = subprocess.run(
                        ['edge-tts', '--voice', 'ar-SA-HamedNeural', '--text', arabic_text, '--write-media', audio_path],
                        capture_output=True, text=True
                    )
                    if result.returncode == 0 and os.path.exists(audio_path):
                        break
                except Exception as e:
                    time.sleep(2)

    with open("app/arbaeen/www/data.json", "w", encoding="utf-8") as f:
        json.dump(final_data, f, ensure_ascii=False, indent=4)

    print("Data compilation complete.")

if __name__ == "__main__":
    generate_data()
