#!/bin/bash
set -e

# Navigate to project root to generate data
cd ../../
echo "Generating data..."
python3 scripts/generate_data.py

# Navigate back to Cordova project and build
cd app/arbaeen
echo "Building Cordova Android APK..."
cordova build android

echo "Build complete! APK should be located at platforms/android/app/build/outputs/apk/debug/app-debug.apk"
