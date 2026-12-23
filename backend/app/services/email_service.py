from email.message import EmailMessage
import logging
import smtplib

from app.core.config import get_settings

logger = logging.getLogger(__name__)


def send_contact_notification(sender_name: str, sender_email: str, subject: str, message: str) -> None:
    """Optionally notify portfolio owner via SMTP if credentials are configured in environment."""
    settings = get_settings()
    if not (settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD):
        return

    recipient = settings.CONTACT_NOTIFY_TO or settings.SMTP_USER
    msg = EmailMessage()
    msg["Subject"] = f"[Portfolio Contact] {subject}"
    msg["From"] = settings.SMTP_USER
    msg["To"] = recipient
    msg["Reply-To"] = sender_email
    msg.set_content(
        f"New contact form message from your portfolio:\n\n"
        f"Name: {sender_name}\n"
        f"Email: {sender_email}\n"
        f"Subject: {subject}\n\n"
        f"Message:\n{message}\n"
    )

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=10) as server:
            if settings.SMTP_USE_TLS:
                server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
    except Exception as exc:
        # Contact message is already safely saved to DB; never crash request if SMTP fails
        logger.warning("SMTP contact notification failed: %s", exc)
