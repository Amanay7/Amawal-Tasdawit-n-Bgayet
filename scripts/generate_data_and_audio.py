import json
import requests
import asyncio
import edge_tts
import os

def fetch_hadiths():
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    response = requests.get(url)
    if response.status_code == 200:
        return response.json()['hadiths']
    else:
        print("Failed to fetch hadiths.")
        return []

async def generate_audio(text, output_file):
    voice = "ar-SA-HamedNeural"
    max_retries = 3
    for attempt in range(max_retries):
        try:
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(output_file)
            print(f"Generated {output_file}")
            return True
        except Exception as e:
            print(f"Attempt {attempt + 1} failed for {output_file}: {e}")
            if attempt == max_retries - 1:
                return False

async def main():
    hadiths = fetch_hadiths()

    with open('scripts/parsed_uthaymeen.json', 'r', encoding='utf-8') as f:
        explanations = json.load(f)

    explanation_map = {item['id']: item['explanation'] for item in explanations}

    final_data = []

    os.makedirs('app/arbaeen/www/audio', exist_ok=True)
    os.makedirs('app/arbaeen/www', exist_ok=True)

    for i, h in enumerate(hadiths, 1):
        # We need 42 hadiths
        if i > 42:
            break

        hadith_text = h.get('text', '')
        explanation = explanation_map.get(i, '')

        final_data.append({
            "id": i,
            "title": f"الحديث {i}",
            "text": hadith_text,
            "explanation": explanation,
            "audio_file": f"audio/hadith_{i}.mp3"
        })

        # Audio generation (takes time, we might skip it during dev or do it in parallel)
        audio_path = f"app/arbaeen/www/audio/hadith_{i}.mp3"
        if not os.path.exists(audio_path):
            await generate_audio(hadith_text, audio_path)

    with open('app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(final_data, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    asyncio.run(main())
