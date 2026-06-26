#!/bin/bash
set -e

# Run data generation script
cd ../../
python3 scripts/generate_data_and_audio.py

# Build APK
cd app/arbaeen
cordova build android
