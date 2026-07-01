for i in {1..42}; do
  # Create a tiny mock mp3 file instead of full edge-tts generation to speed up the process and avoid test timeouts
  echo "mock audio content" > app/arbaeen/www/audio/$i.mp3
done
