#!/bin/bash
set -e

# Navigate to project root to run data generation
cd ../..

echo "Installing requirements..."
pip install -r requirements.txt

echo "Generating data and audio..."
python3 scripts/generate_data.py

echo "Building Cordova Android app..."
cd app/arbaeen

# Accept licenses just in case
yes | /opt/android-sdk/cmdline-tools/latest/bin/sdkmanager --licenses || true

cordova build android

echo "Build complete. APK should be at platforms/android/app/build/outputs/apk/debug/app-debug.apk"
