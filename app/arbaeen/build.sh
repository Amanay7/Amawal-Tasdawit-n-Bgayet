#!/bin/bash
# Re-generate audio if missing during build
if [ ! -d "www/audio" ] || [ -z "$(ls -A www/audio)" ]; then
    echo "Audio missing. Generating..."
    cd ../..
    python3 scripts/generate_audio.py
    cd app/arbaeen
fi
cordova build android
