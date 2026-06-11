# Arbaeen Nawawi App

This is a Cordova-based Android application that presents the 42 Hadiths of Nawawi along with the explanation by Ibn Uthaymeen.

## Build Instructions

1. Install Cordova (`npm install -g cordova`).
2. Run `python3 scripts/generate_audio.py` to generate the TTS audio files from the JSON data.
3. Navigate to `app/arbaeen` and run `cordova platform add android`.
4. Build the APK by running `cordova build android` or `./build.sh`.

Note: The audio generation relies on `edge-tts`.
