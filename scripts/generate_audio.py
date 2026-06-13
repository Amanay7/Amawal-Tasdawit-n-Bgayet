import json
import os
import subprocess
import time
import sys

DATA_FILE = 'app/arbaeen/www/data.json'
AUDIO_DIR = 'app/arbaeen/www/audio'
VOICE = 'ar-SA-HamedNeural'

def generate_audio(text, output_path):
    cmd = ['edge-tts', '--voice', VOICE, '--text', text, '--write-media', output_path]

    max_retries = 3
    for attempt in range(max_retries):
        try:
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
            if result.returncode == 0:
                print(f"Generated {output_path}")
                return True
            else:
                print(f"Attempt {attempt+1} failed: {result.stderr}")
        except subprocess.TimeoutExpired:
            print(f"Attempt {attempt+1} timed out.")

        if attempt < max_retries - 1:
            time.sleep(2)

    print(f"Failed to generate {output_path} after {max_retries} attempts.")
    return False

def main():
    if not os.path.exists(DATA_FILE):
        print(f"Error: {DATA_FILE} not found.")
        sys.exit(1)

    with open(DATA_FILE, 'r', encoding='utf-8') as f:
        data = json.load(f)

    os.makedirs(AUDIO_DIR, exist_ok=True)

    # Process only the first 2 for demonstration/speed if needed, but the plan requires all.
    for item in data:
        output_path = os.path.join('app/arbaeen/www', item['audio'])
        if not os.path.exists(output_path):
            text_to_read = item['text'] + " . " + item['explanation']
            generate_audio(text_to_read, output_path)

if __name__ == '__main__':
    main()
