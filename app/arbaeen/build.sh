#!/bin/bash
set -e

# Run relative to project root
cd ../../

echo "Generating data and audio..."
python3 scripts/generate_data.py

echo "Building Cordova Android APK..."
cd app/arbaeen
cordova build android

echo "Build complete."
