import os
import logging
import requests
from msal import ConfidentialClientApplication
from dotenv import load_dotenv
from email.utils import formataddr

load_dotenv()  # call this if you use a .env file

logger = logging.getLogger(__name__)

# Required env vars
CLIENT_ID = os.getenv("MS_CLIENT_ID")
CLIENT_SECRET = os.getenv("MS_CLIENT_SECRET")
TENANT_ID = os.getenv("MS_TENANT_ID")
SENDER_EMAIL = os.getenv("MS_SENDER_EMAIL")
SCOPE = [os.getenv("MS_GRAPH_SCOPE", "https://graph.microsoft.com/.default")]
GRAPH_API_ENDPOINT = "https://graph.microsoft.com/v1.0"

_missing = [name for name, val in (
    ("MS_CLIENT_ID", CLIENT_ID),
    ("MS_CLIENT_SECRET", CLIENT_SECRET),
    ("MS_TENANT_ID", TENANT_ID),
    ("MS_SENDER_EMAIL", SENDER_EMAIL),
) if not val]

if _missing:
    # Do NOT crash at import in production; raise a clear error so devs know what's missing.
    raise RuntimeError(
        f"Missing required environment variables for Microsoft Graph: {', '.join(_missing)}"
    )

# Build authority from tenant id
AUTHORITY = f"https://login.microsoftonline.com/{TENANT_ID}"

# Lazy MSAL app (created on first use)
_msal_app = None
def _get_msal_app():
    global _msal_app
    if _msal_app is None:
        _msal_app = ConfidentialClientApplication(
            CLIENT_ID,
            authority=AUTHORITY,
            client_credential=CLIENT_SECRET
        )
    return _msal_app

def _get_access_token():
    app = _get_msal_app()
    token_response = app.acquire_token_for_client(scopes=SCOPE)
    if "access_token" in token_response:
        return token_response["access_token"]
    # Provide helpful debug info if token acquisition fails
    error_msg = token_response.get("error_description") or str(token_response)
    logger.error("Failed to acquire access token: %s", error_msg)
    raise RuntimeError(f"Failed to acquire access token: {error_msg}")

def send_email(to_email, subject, body):
    token = _get_access_token()
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }

    email_msg = {
        "message": {
            "subject": subject,
            "body": {
                "contentType": "Text",
                "content": body
            },
            "toRecipients": [
                {"emailAddress": {"address": to_email}}
            ],
            "from": {"emailAddress": {"address": SENDER_EMAIL}}
        }
    }

    response = requests.post(
        f"{GRAPH_API_ENDPOINT}/users/{SENDER_EMAIL}/sendMail",
        headers=headers,
        json=email_msg
    )

    if response.status_code == 202:
        print("Email sent successfully!")
        return True
    else:
        print(f"Failed to send email: {response.status_code} {response.text}")
        return False

def send_forgot_password_email(to_email: str, reset_link: str, sender_name: str = None):
    """
    Send a password reset email using Microsoft Graph.
    Returns True on success, False on failure.
    """
    try:
        token = _get_access_token()
    except Exception as e:
        logger.exception("Could not get Graph access token")
        return False

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }

    # send HTML email with a button (falls back to simple link for clients that block HTML)
    html_body = f"""
    <html>
      <body>
        <p>Hello,</p>
        <p>Please click the button below to reset your password:</p>
        <p>
          <a href="{reset_link}" style="
             display:inline-block;
             padding:10px 18px;
             text-decoration:none;
             border-radius:5px;
             border:1px solid #1a73e8;
             font-weight:600;
             ">
            Reset password
          </a>
        </p>
        <p>If the button doesn't work, copy & paste this link into your browser:</p>
        <p><a href="{reset_link}">{reset_link}</a></p>
        <p>Thanks.</p>
      </body>
    </html>
    """

    # Also include plain text fallback
    text_body = f"Please click the following link to reset your password: {reset_link}"

    message_payload = {
        "message": {
            "subject": "Password Reset Request",
            "body": {
                "contentType": "HTML",
                "content": html_body
            },
            "toRecipients": [
                {"emailAddress": {"address": to_email}}
            ],
            # Using sender is optional in the JSON; Graph determines the actual 'from' based on the user in the path
        },
        # "saveToSentItems": "true"  # optional
    }

    # Choose endpoint - using /users/{SENDER_EMAIL}/sendMail is required for app-only tokens
    send_url = f"{GRAPH_API_ENDPOINT}/users/{SENDER_EMAIL}/sendMail"

    try:
        resp = requests.post(send_url, headers=headers, json=message_payload, timeout=10)
        if resp.status_code in (202, 200):
            logger.info("Sent forgot-password email to %s via %s", to_email, SENDER_EMAIL)
            return True
        else:
            logger.error(
                "Failed to send email: status=%s, resp=%s",
                resp.status_code, resp.text
            )
            # helpful hint for common issue
            if resp.status_code == 403:
                logger.error("403 Forbidden — ensure your app has 'Mail.Send' application permission and admin consent.")
            return False
    except requests.RequestException as e:
        logger.exception("Request to Graph failed")
        return False