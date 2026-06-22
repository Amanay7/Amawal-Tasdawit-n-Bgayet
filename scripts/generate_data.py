import json
import requests
import asyncio
import edge_tts
import os
import re

async def generate_audio(text, output_file, voice="ar-SA-HamedNeural"):
    if not text:
        return
    for i in range(3):
        try:
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(output_file)
            print(f"Generated {output_file}")
            return
        except Exception as e:
            print(f"Error generating {output_file} (attempt {i+1}/3): {e}")
            await asyncio.sleep(2)
    print(f"Failed to generate {output_file} after 3 attempts.")

def clean_text(text):
    return re.sub(r'<[^>]+>', '', text).strip()

async def main():
    # 1. Fetch Nawawi Hadiths
    hadith_api_url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    print("Fetching Nawawi hadiths...")
    response = requests.get(hadith_api_url)
    hadiths_data = response.json()

    # We'll just load the parsed uthaymeen json if it exists, else we'll create a dummy one
    explanations_file = 'scripts/parsed_uthaymeen.json'
    explanations = {}
    if os.path.exists(explanations_file):
        with open(explanations_file, 'r', encoding='utf-8') as f:
            explanations_list = json.load(f)
            # Assuming list of {hadith_number: str, explanation: str}
            for item in explanations_list:
                explanations[str(item.get('hadith_number'))] = item.get('explanation')

    os.makedirs("app/arbaeen/www/audio", exist_ok=True)
    os.makedirs("app/arbaeen/www/data", exist_ok=True)

    app_data = []

    for i, hadith in enumerate(hadiths_data.get('hadiths', [])):
        if i >= 42:
            break

        hadith_num = str(hadith.get('hadithnumber', i+1))
        text = hadith.get('text', '')

        # Audio for hadith
        audio_file = f"audio/hadith_{hadith_num}.mp3"
        audio_path = f"app/arbaeen/www/{audio_file}"
        if not os.path.exists(audio_path):
            await generate_audio(clean_text(text), audio_path)

        explanation = explanations.get(hadith_num, "Explanation not found.")

        # Audio for explanation
        exp_audio_file = f"audio/exp_{hadith_num}.mp3"
        exp_audio_path = f"app/arbaeen/www/{exp_audio_file}"
        if not os.path.exists(exp_audio_path) and explanation != "Explanation not found.":
            await generate_audio(clean_text(explanation), exp_audio_path)

        app_data.append({
            "number": hadith_num,
            "text": text,
            "explanation": explanation,
            "audio": audio_file,
            "exp_audio": exp_audio_file if explanation != "Explanation not found." else None
        })

    with open("app/arbaeen/www/data.json", "w", encoding="utf-8") as f:
        json.dump(app_data, f, ensure_ascii=False, indent=2)
    print("Data generation complete.")

if __name__ == "__main__":
    asyncio.run(main())
