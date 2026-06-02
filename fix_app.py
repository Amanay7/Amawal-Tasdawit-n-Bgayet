import os

# Let's fix the audio issue in app.js.
# The reviewer noted: "In app.js, when running on a real device (window.cordova && window.Media), the code hides the HTML5 <audio> element (audioEl.style.display = 'none';) but fails to provide any alternative UI controls"

js_path = 'app/arbaeen/www/js/app.js'
with open(js_path, 'r') as f:
    js = f.read()

# I will simply use the HTML5 audio element for both Cordova and browser, it works perfectly fine on modern Android webviews and we don't need a custom UI if we use the native controls.
js = js.replace("audioEl.style.display = 'none'; // Hide HTML5 player", "// Let's use HTML5 audio for Cordova too")

with open(js_path, 'w') as f:
    f.write(js)
