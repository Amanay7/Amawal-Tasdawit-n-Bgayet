import urllib.request

url = "https://shamela.org/pdf/5ea544dc492a44cc97724b1e83d490d3"

try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as response:
        with open("sharh.pdf", "wb") as f:
            f.write(response.read())
    print("Downloaded")
except Exception as e:
    print("Error:", e)
