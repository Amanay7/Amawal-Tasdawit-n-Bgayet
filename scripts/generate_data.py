import json
import os
import requests
import asyncio
import edge_tts

async def generate_audio(text, output_path):
    voice = "ar-SA-HamedNeural"
    communicate = edge_tts.Communicate(text, voice)

    max_retries = 3
    for attempt in range(max_retries):
        try:
            await communicate.save(output_path)
            return True
        except Exception as e:
            print(f"Attempt {attempt+1} failed for {output_path}: {e}")
            if attempt == max_retries - 1:
                return False
            await asyncio.sleep(2)

async def main():
    # Fetch Hadiths
    response = requests.get('https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json')
    if response.status_code != 200:
        print("Failed to fetch hadiths.")
        return

    hadiths_data = response.json()
    hadiths = hadiths_data['hadiths']

    # We need exactly 42 hadiths. Nawawi collection usually has 42.
    if len(hadiths) < 42:
        print(f"Warning: Only {len(hadiths)} hadiths found.")

    hadiths = hadiths[:42]

    # Load parsed explanations
    with open('scripts/parsed_uthaymeen.json', 'r', encoding='utf-8') as f:
        explanations = json.load(f)

    data = []

    for i, hadith in enumerate(hadiths):
        explanation = explanations[i] if i < len(explanations) else ""

        # Nawawi hadiths API has 'text' for the hadith and 'arabicnumber' for number
        hadith_text = hadith.get('text', '')
        hadith_number = i + 1

        data.append({
            'number': hadith_number,
            'text': hadith_text,
            'explanation': explanation,
            'audio_file': f'audio/hadith_{hadith_number}.mp3'
        })

        # Generate Audio
        audio_path = f'app/arbaeen/www/audio/hadith_{hadith_number}.mp3'
        if not os.path.exists(audio_path):
            print(f"Generating audio for Hadith {hadith_number}...")
            # We just TTS the Hadith text, not the entire explanation
            success = await generate_audio(hadith_text, audio_path)
            if not success:
                print(f"Failed to generate audio for Hadith {hadith_number}.")

    with open('app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    asyncio.run(main())
