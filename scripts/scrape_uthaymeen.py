import urllib.request
import urllib.parse
import json

base_url = "https://raw.githubusercontent.com/alsalafiyyah/islamic-books/master/"
path = "كتب العقيدة/شرح الأربعين النووية لابن عثيمين.txt"
encoded_path = urllib.parse.quote(path)

url = base_url + encoded_path

try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    response = urllib.request.urlopen(req)
    text = response.read().decode('utf-8')
    print(f"Downloaded text of length: {len(text)}")
except Exception as e:
    print(f"Error: {e}")
