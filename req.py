import urllib.request
import json
url = "https://raw.githubusercontent.com/osamayy/40-hadith-nawawi-db/master/db.json"
try:
    with urllib.request.urlopen(url) as response:
        data = json.loads(response.read())
        print(len(data['hadiths']))
except Exception as e:
    print(e)
