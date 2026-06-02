import json
import subprocess
import os

with open('app/arbaeen/www/data.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

for chapter in data['chapters']:
    text = chapter['title'] + ".\n" + chapter['hadith'] + ".\nالشرح:\n" + chapter['explanation']
    audio_file = f"app/arbaeen/www/audio/chapter_{chapter['id']}.mp3"
    if not os.path.exists(audio_file):
        print(f"Generating audio for chapter {chapter['id']}...")
        subprocess.run(['edge-tts', '--voice', 'ar-SA-HamedNeural', '--text', text, '--write-media', audio_file])

print("Finished generating all audio.")
