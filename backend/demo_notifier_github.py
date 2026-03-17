import os
from berlin_scraper import fetch_berlin_demos
import smtplib
from email.mime.text import MIMEText
import json

EMAIL_TO = os.environ.get('EMAIL_TO')
EMAIL_USER = os.environ.get('EMAIL_USER')
EMAIL_PASS = os.environ.get('EMAIL_PASS')
SMTP_SERVER = os.environ.get('SMTP_SERVER', 'smtp.gmail.com')
SMTP_PORT = int(os.environ.get('SMTP_PORT', 587))

KNOWN_DEMOS_FILE = "known_demos.json"


def load_known_demos():
    if os.path.exists(KNOWN_DEMOS_FILE):
        with open(KNOWN_DEMOS_FILE, "r") as f:
            return set(json.load(f))
    return set()

def save_known_demos(demo_set):
    with open(KNOWN_DEMOS_FILE, "w") as f:
        json.dump(list(demo_set), f)

def send_email(subject, body):
    msg = MIMEText(body)
    msg['Subject'] = subject
    msg['From'] = EMAIL_USER
    msg['To'] = EMAIL_TO
    with smtplib.SMTP(SMTP_SERVER, SMTP_PORT) as server:
        server.starttls()
        server.login(EMAIL_USER, EMAIL_PASS)
        server.sendmail(EMAIL_USER, [EMAIL_TO], msg.as_string())

def main():
    known = load_known_demos()
    new_demos = []
    for demo in fetch_berlin_demos():
        demo_str = demo["raw"]
        if demo_str not in known:
            new_demos.append(demo_str)
            known.add(demo_str)
    if new_demos:
        send_email(
            "Neue Demo(s) in Berlin gemeldet!",
            "\n".join(new_demos)
        )
    save_known_demos(known)

if __name__ == "__main__":
    main()
