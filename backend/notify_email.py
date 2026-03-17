import smtplib
from email.mime.text import MIMEText
from typing import List

def send_email_notification(recipients: List[str], subject: str, body: str):
    # Dummy SMTP config (ersetzen durch echte Daten)
    smtp_server = 'smtp.example.com'
    smtp_port = 587
    smtp_user = 'user@example.com'
    smtp_password = 'password'

    msg = MIMEText(body)
    msg['Subject'] = subject
    msg['From'] = smtp_user
    msg['To'] = ', '.join(recipients)

    with smtplib.SMTP(smtp_server, smtp_port) as server:
        server.starttls()
        server.login(smtp_user, smtp_password)
        server.sendmail(smtp_user, recipients, msg.as_string())

# Beispielaufruf
if __name__ == "__main__":
    send_email_notification([
        'test@example.com'
    ], 'Neue Demo gefunden', 'Es gibt eine neue Demo zum Thema Klima!')
