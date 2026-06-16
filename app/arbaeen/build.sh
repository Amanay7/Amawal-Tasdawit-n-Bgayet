#!/bin/bash
set -e

echo "Starting build process..."

# Step 1: Ensure Python dependencies (optional for the build script if assumed installed, but good practice)
echo "Ensuring data and audio are generated..."
cd ../../
python3 scripts/generate_data.py

# Step 2: Cordova build
echo "Building Cordova Android application..."
cd app/arbaeen
cordova build android

echo "Build complete. APK should be located in platforms/android/app/build/outputs/apk/debug/app-debug.apk"
