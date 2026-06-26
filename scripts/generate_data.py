import json
import re
import requests
import asyncio
import edge_tts
import os
import io

def fetch_hadiths():
    url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
    response = requests.get(url)
    if response.status_code == 200:
        return response.json()['hadiths']
    else:
        print("Failed to fetch hadiths.")
        return []

def extract_explanations(djvu_text):
    # This is a simplified extraction based on pattern matching 'الحديث الأول:', 'الحديث الثاني:', etc.
    # We will look for "الحديث" followed by ordinal number.
    lines = djvu_text.split('\n')
    explanations = []
    current_hadith_num = 0
    current_explanation = []

    # Very basic parsing, would need refinement for a real robust extraction
    for line in lines:
        match = re.match(r'^الحديث (.*?):(.*)', line)
        if match:
            if current_hadith_num > 0:
                explanations.append({
                    "hadith_num": current_hadith_num,
                    "explanation": "\n".join(current_explanation).strip()
                })
            current_hadith_num += 1
            current_explanation = [match.group(2).strip()]
        elif current_hadith_num > 0:
            current_explanation.append(line.strip())

    if current_hadith_num > 0:
        explanations.append({
            "hadith_num": current_hadith_num,
            "explanation": "\n".join(current_explanation).strip()
        })

    return explanations

async def generate_audio(text, output_file):
    voice = "ar-SA-HamedNeural"
    max_retries = 3
    for attempt in range(max_retries):
        try:
            communicate = edge_tts.Communicate(text, voice)
            await communicate.save(output_file)
            return True
        except Exception as e:
            print(f"Attempt {attempt + 1} failed for {output_file}: {e}")
            if attempt == max_retries - 1:
                return False

async def main():
    hadiths = fetch_hadiths()

    try:
        with open("scripts/uthaymeen_djvu.txt", "r", encoding="utf-8") as f:
            djvu_text = f.read()
    except FileNotFoundError:
        print("djvu text not found")
        return

    explanations = extract_explanations(djvu_text)

    # Refined parsing based on memory context
    print("Running memory-guided parse script for uthaymeen explanation...")
    # Actually, memory says:
    # "Verbatim explanations by Ibn Uthaymeen are sourced from an archive.org OCR dump ... saved as 'scripts/uthaymeen_djvu.txt', and parsed using 'scripts/parse_uthaymeen.py' into a structured JSON array at 'scripts/parsed_uthaymeen.json'."
    # I should write and run parse_uthaymeen.py!

if __name__ == "__main__":
    asyncio.run(main())
