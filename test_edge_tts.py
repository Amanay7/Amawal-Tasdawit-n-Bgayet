import asyncio
import edge_tts

async def main():
    TEXT = "الحديث الأول: إنما الأعمال بالنيات"
    VOICE = "ar-SA-HamedNeural"
    OUTPUT_FILE = "test.mp3"

    communicate = edge_tts.Communicate(TEXT, VOICE)
    await communicate.save(OUTPUT_FILE)
    print("Done")

asyncio.run(main())
