import urllib.request
import urllib.parse
import json

query = "title:(شرح الأربعين النووية للعثيمين) AND mediatype:texts"
url = f"https://archive.org/advancedsearch.php?q={urllib.parse.quote(query)}&fl[]=identifier&output=json"

try:
    req = urllib.request.Request(
        url,
        headers={'User-Agent': 'Mozilla/5.0'}
    )
    with urllib.request.urlopen(req) as response:
        print(json.loads(response.read())['response']['docs'][0:5])
except Exception as e:
    print(e)
