import json
import requests
import asyncio
import edge_tts
import os

async def generate_audio():
    os.makedirs('app/arbaeen/www/audio', exist_ok=True)
    os.makedirs('app/arbaeen/www/data', exist_ok=True)

    # 1. Fetch Nawawi Hadiths
    try:
        response = requests.get('https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json')
        hadiths_data = response.json()
        hadiths = hadiths_data['hadiths']
    except Exception as e:
        print(f"Failed to fetch hadiths: {e}")
        return

    # 2. Load Explanations
    try:
        with open('scripts/parsed_uthaymeen.json', 'r', encoding='utf-8') as f:
            explanations = json.load(f)
    except Exception as e:
        print(f"Failed to load explanations: {e}")
        return

    explanations_dict = {item['hadith_id']: item['explanation'] for item in explanations}

    final_data = []

    for i, hadith in enumerate(hadiths):
        # API gives them as sequential. Nawawi hadiths are 42.
        hadith_id = i + 1

        # Stop at 42 just to be safe, Nawawi hadiths are 42
        if hadith_id > 42:
            break

        arabic_text = hadith['text']
        explanation = explanations_dict.get(hadith_id, "")

        # Structure the data
        final_data.append({
            "id": hadith_id,
            "text": arabic_text,
            "explanation": explanation,
            "audio_file": f"audio/hadith_{hadith_id}.mp3"
        })

        # Generate Audio
        text_to_speak = arabic_text
        output_file = f"app/arbaeen/www/audio/hadith_{hadith_id}.mp3"

        if not os.path.exists(output_file):
            print(f"Generating audio for Hadith {hadith_id}...")
            communicate = edge_tts.Communicate(text_to_speak, "ar-SA-HamedNeural")

            # Retry mechanism
            for attempt in range(3):
                try:
                    await communicate.save(output_file)
                    break
                except Exception as e:
                    print(f"Attempt {attempt + 1} failed: {e}")
                    if attempt == 2:
                        print(f"Failed to generate audio for Hadith {hadith_id}")

    # Save the final data JSON
    with open('app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(final_data, f, ensure_ascii=False, indent=2)

    print("Data and audio generation complete.")

if __name__ == "__main__":
    asyncio.run(generate_audio())
