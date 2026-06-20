#!/bin/bash
set -e
cd "$(dirname "$0")/../.."
python3 scripts/generate_data.py
cd app/arbaeen
cordova build android
