#!/bin/bash
set -e

# Run the python script from root
cd ../..
python3 scripts/generate_data.py

# Then build cordova app
cd app/arbaeen
cordova build android
