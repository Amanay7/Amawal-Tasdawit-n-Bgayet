import json
import asyncio
import edge_tts
import os

async def main():
    with open("app/arbaeen/www/data.json", "r", encoding="utf-8") as f:
        data = json.load(f)

    os.makedirs("app/arbaeen/www/audio", exist_ok=True)

    VOICE = "ar-SA-HamedNeural"

    for item in data:
        hadith_id = item['id']
        hadith_text = item['hadith']
        print(f"Generating audio for Hadith {hadith_id}...")

        hadith_path = f"app/arbaeen/www/audio/hadith_{hadith_id}.mp3"
        if not os.path.exists(hadith_path):
            success = False
            for _ in range(3):
                try:
                    communicate = edge_tts.Communicate(hadith_text, VOICE)
                    await communicate.save(hadith_path)
                    success = True
                    break
                except Exception as e:
                    print("Error:", e, "- Retrying...")
                    await asyncio.sleep(2)
            if not success:
                print("Failed to generate hadith", hadith_id)

        explanation_text = item['explanation']
        exp_path = f"app/arbaeen/www/audio/explanation_{hadith_id}.mp3"
        if not os.path.exists(exp_path):
            success = False
            for _ in range(3):
                try:
                    communicate = edge_tts.Communicate(explanation_text, VOICE)
                    await communicate.save(exp_path)
                    success = True
                    break
                except Exception as e:
                    print("Error:", e, "- Retrying...")
                    await asyncio.sleep(2)
            if not success:
                print("Failed to generate explanation", hadith_id)

if __name__ == "__main__":
    asyncio.run(main())
