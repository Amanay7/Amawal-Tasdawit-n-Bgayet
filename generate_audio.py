import json
import subprocess
import os

with open("app/arbaeen/www/js/data.js", "r") as f:
    content = f.read()
    json_str = content[content.find("["):content.rfind("]")+1]
    data = json.loads(json_str)

for item in data:
    text = item["text"]
    hadith_id = item["id"]
    output_file = f"app/arbaeen/www/audio/hadith_{hadith_id}.mp3"

    # Check if already exists from earlier test
    if os.path.exists(output_file) and hadith_id == 1:
        continue

    print(f"Generating audio for Hadith {hadith_id}...")
    cmd = ["edge-tts", "--voice", "ar-SA-HamedNeural", "--text", text, "--write-media", output_file]
    subprocess.run(cmd)

print("Audio generation complete.")
