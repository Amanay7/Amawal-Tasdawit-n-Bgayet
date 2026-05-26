import urllib.request
import json
import ssl

ssl._create_default_https_context = ssl._create_unverified_context

url = "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.json"
req = urllib.request.urlopen(url)
data = json.loads(req.read())

for i, h in enumerate(data['hadiths'][:2]):
    print(h['text'])
