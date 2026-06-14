#!/bin/bash
echo "Generating missing audio files..."
python3 ../../scripts/generate_audio.py
echo "Building Cordova Android APK..."
cordova build android
