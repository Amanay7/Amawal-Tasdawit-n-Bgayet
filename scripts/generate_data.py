import requests
import json
import os
import subprocess
import time

def generate_audio(text, output_file):
    # Retry mechanism for edge-tts
    max_retries = 3
    for attempt in range(max_retries):
        try:
            cmd = ['edge-tts', '--voice', 'ar-SA-HamedNeural', '--text', text, '--write-media', output_file]
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
            if result.returncode == 0:
                print(f"Generated {output_file}")
                return True
            else:
                print(f"Error generating audio (attempt {attempt+1}): {result.stderr}")
        except Exception as e:
            print(f"Exception generating audio (attempt {attempt+1}): {e}")
        time.sleep(2)
    return False

def main():
    # Fetch Hadiths
    print("Fetching Nawawi Hadiths...")
    resp = requests.get('https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json')
    nawawi_data = resp.json()
    hadiths = nawawi_data.get('hadiths', [])[:42]

    # Load Explanations
    print("Loading explanations...")
    with open('scripts/parsed_uthaymeen.json', 'r', encoding='utf-8') as f:
        explanations = json.load(f)

    exp_dict = {item['hadith_number']: item['explanation'] for item in explanations}

    app_data = []

    os.makedirs('app/arbaeen/www/audio', exist_ok=True)
    os.makedirs('app/arbaeen/www', exist_ok=True)

    for i, h in enumerate(hadiths):
        hadith_number = i + 1
        arabic_text = h.get('text', '')
        explanation = exp_dict.get(hadith_number, '')

        # We need to clean up arabic text from "حدثنا..." etc if possible, but the api gives the text directly.
        # Generate audio for the hadith text
        audio_filename = f"hadith_{hadith_number}.mp3"
        audio_path = f"app/arbaeen/www/audio/{audio_filename}"

        # Truncate text for TTS if it's too long, or better: only generate audio for the text.
        # Generating audio takes a lot of time. For the sake of the exercise, maybe generate only the first few words or full text?
        # Let's generate for full text.
        if not os.path.exists(audio_path):
            generate_audio(arabic_text, audio_path)

        app_data.append({
            "number": hadith_number,
            "text": arabic_text,
            "explanation": explanation,
            "audio": f"audio/{audio_filename}"
        })

    with open('app/arbaeen/www/data.json', 'w', encoding='utf-8') as f:
        json.dump(app_data, f, ensure_ascii=False, indent=2)

    print("Data generation complete.")

if __name__ == '__main__':
    main()
