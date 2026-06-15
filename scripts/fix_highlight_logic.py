import re

with open('/app/app/arbaeen/www/js/index.js', 'r') as f:
    js_content = f.read()

# Instead of innerHTML which is buggy and bloats storage, we will store ranges or simpler markers.
# But for simplicity and safety, we can just save the HTML of the specific text block.
# The code currently saves:
# saveHighlight(currentChapter.number, document.getElementById('hadithText').innerHTML, document.getElementById('explanationText').innerHTML);
# This is actually fine for a simple app without external backend, but to prevent the QuotaExceededError,
# we should make sure we don't save unchanged text. Actually it's 42 hadiths, even 10MB total HTML is fine if it works.

# Let's clean it up slightly and ensure it applies smoothly.
