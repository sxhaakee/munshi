"""Transactional email (password reset) through Resend's HTTP API or any SMTP server.

Configure one of:
- RESEND_API_KEY (free tier: 3,000 emails/month; verify munshi.shop in Resend first), or
- MUNSHI_SMTP_HOST / _PORT / _USER / _PASSWORD (for example Brevo, or Gmail with an app password).
With neither, the email is only logged, which is what development and tests use.
"""

from __future__ import annotations

import logging
import smtplib
from email.message import EmailMessage

import httpx

from munshi.config import Settings

log = logging.getLogger(__name__)


def send_email(settings: Settings, to: str, subject: str, text: str, html: str) -> bool:
    """Send one email. Returns True when a provider accepted it; never raises."""
    try:
        if settings.resend_api_key:
            r = httpx.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {settings.resend_api_key}"},
                json={"from": settings.email_from, "to": [to], "subject": subject, "text": text, "html": html},
                timeout=15,
            )
            r.raise_for_status()
            return True
        if settings.smtp_host:
            msg = EmailMessage()
            msg["From"], msg["To"], msg["Subject"] = settings.email_from, to, subject
            msg.set_content(text)
            msg.add_alternative(html, subtype="html")
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
                smtp.starttls()
                if settings.smtp_user:
                    smtp.login(settings.smtp_user, settings.smtp_password)
                smtp.send_message(msg)
            return True
    except Exception:
        log.exception("email to %s failed", to)
        return False
    if settings.env == "production":
        log.warning("no email provider configured; password reset email to %s was not sent", to)
    else:
        log.info("DEV email to %s | %s\n%s", to, subject, text)
    return False


def reset_email(name: str, link: str) -> tuple[str, str, str]:
    """Subject, plain text and HTML for the password reset email."""
    subject = "Reset your Munshi password"
    text = (
        f"Namaste {name},\n\nSomeone (hopefully you) asked to reset your Munshi password.\n"
        f"Open this link within 30 minutes to choose a new one:\n\n{link}\n\n"
        "If you didn't ask, ignore this email; your password stays the same.\n\n— Munshi ji, munshi.shop"
    )
    html = f"""<div style="background:#f3e9d7;padding:32px 16px;font-family:Georgia,serif;color:#1f1a17">
<div style="max-width:480px;margin:0 auto;background:#fffaf0;border:1px solid #c9a24d;border-top:4px solid #b3261e;padding:28px">
<p style="margin:0;color:#b3261e;font-size:13px;letter-spacing:2px">मुंशी · MUNSHI</p>
<h1 style="font-size:24px;margin:12px 0 8px;color:#1e3557">Reset your password</h1>
<p style="font-family:Arial,sans-serif;font-size:15px;line-height:22px">Namaste {name}, someone (hopefully you)
asked to reset your Munshi password. This link works once, for 30 minutes.</p>
<p style="margin:24px 0"><a href="{link}" style="background:#b3261e;color:#fffaf0;padding:12px 22px;
text-decoration:none;font-family:Arial,sans-serif;font-weight:bold">Choose a new password</a></p>
<p style="font-family:Arial,sans-serif;font-size:13px;color:#5b4f45;line-height:20px">If you didn't ask, ignore
this email; your password stays the same.</p></div></div>"""
    return subject, text, html
