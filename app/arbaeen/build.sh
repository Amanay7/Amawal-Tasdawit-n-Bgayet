#!/bin/bash
set -e

echo "Generating Data and Audio..."
cd ../../
python3 scripts/generate_data.py

echo "Building Cordova App..."
cd app/arbaeen
cordova build android

echo "Build complete."
