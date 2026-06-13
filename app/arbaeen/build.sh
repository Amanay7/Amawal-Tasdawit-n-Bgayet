#!/bin/bash
set -e

# Change to the root of the repository to run the python script correctly
cd ../../

echo "Generating missing audio..."
python3 scripts/generate_audio.py

echo "Building Cordova Android APK..."
cd app/arbaeen
cordova build android
