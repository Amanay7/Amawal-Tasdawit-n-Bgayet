#!/bin/bash

# Move to script directory
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd $DIR

echo "Checking audio files..."
# Make sure audio files exist
python3 ../../scripts/generate_audio.py

echo "Building Android APK..."
npx cordova build android

APK_PATH="platforms/android/app/build/outputs/apk/debug/app-debug.apk"
if [ -f "$APK_PATH" ]; then
    echo "Build successful! APK located at: $APK_PATH"
else
    echo "Build failed."
fi
