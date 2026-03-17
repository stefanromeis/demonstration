import json
import os
from berlin_scraper import fetch_berlin_demos
from notify_email import send_email_notification

# Beispiel: Liste abonnierter Keywords und User (in echt aus DB)
USER_SUBSCRIPTIONS = [
    {"user_email": "test@example.com", "keywords": ["Klima", "Miete", "Bauern"]},
    {"user_email": "demo2@example.com", "keywords": ["Krieg", "Frieden"]},
]

# Datei zum Speichern bereits bekannter Demos
KNOWN_DEMOS_FILE = "known_demos.json"

def load_known_demos():
    if os.path.exists(KNOWN_DEMOS_FILE):
        with open(KNOWN_DEMOS_FILE, "r") as f:
            return set(json.load(f))
    return set()

def save_known_demos(demo_set):
    with open(KNOWN_DEMOS_FILE, "w") as f:
        json.dump(list(demo_set), f)

def main():
    known = load_known_demos()
    new_demos = []
    for demo in fetch_berlin_demos():
        demo_str = demo["raw"]
        if demo_str not in known:
            new_demos.append(demo_str)
            known.add(demo_str)
    if new_demos:
        for sub in USER_SUBSCRIPTIONS:
            matches = [d for d in new_demos if any(kw.lower() in d.lower() for kw in sub["keywords"])]
            if matches:
                send_email_notification(
                    [sub["user_email"]],
                    "Neue Demo(s) zu deinem Thema!",
                    "\n".join(matches)
                )
    save_known_demos(known)

if __name__ == "__main__":
    main()
