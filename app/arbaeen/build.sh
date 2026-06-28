#!/bin/bash
set -e
# Navigate to the repository root directory
cd $(dirname $0)/../..

# Install python requirements
pip install -r requirements.txt

# Run generation
python3 scripts/generate_data.py

# Navigate to cordova app
cd app/arbaeen

# Build android
cordova build android
