import requests
from bs4 import BeautifulSoup
from typing import List, Dict

# Beispiel-URL für Berlin (kann angepasst werden)
BERLIN_DEMO_URL = "https://www.berlin.de/polizei/aufgaben/versammlungen/demo-termine/"

def fetch_berlin_demos() -> List[Dict]:
    """Scrape demo events from the Berlin police website."""
    response = requests.get(BERLIN_DEMO_URL)
    response.raise_for_status()
    soup = BeautifulSoup(response.text, 'html.parser')
    demos = []
    # Beispiel: Extrahiere alle Listeneinträge (muss ggf. angepasst werden)
    for li in soup.select(".list li"):
        text = li.get_text(strip=True)
        demos.append({"raw": text})
    return demos

if __name__ == "__main__":
    for demo in fetch_berlin_demos():
        print(demo)
