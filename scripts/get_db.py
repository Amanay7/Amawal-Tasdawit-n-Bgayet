import requests

def get_db():
    print("Trying to fetch explanations from alternative API...")
    # There are raw dumps of Ibn Uthaymeen's explanation of Nawawi's forty.
    # Let's search github repositories for any json containing the explanations.

    import urllib.request
    try:
        url = "https://raw.githubusercontent.com/hassan0101/hadeeth/master/data/nawawi.json"
        with urllib.request.urlopen(url) as response:
            data = response.read().decode('utf-8')
            print("Found nawawi.json in hassan0101")
    except Exception as e:
        print("Failed hassan0101", e)

get_db()
