import urllib.request
import json

url = "https://archive.org/metadata/okhiti_20160524_1944"

try:
    req = urllib.request.Request(
        url,
        headers={'User-Agent': 'Mozilla/5.0'}
    )
    with urllib.request.urlopen(req) as response:
        data = json.loads(response.read())
        for f in data.get('files', []):
            if '.txt' in f['name'] or f['name'].endswith('.xml'):
                print(f['name'])
except Exception as e:
    print(e)
