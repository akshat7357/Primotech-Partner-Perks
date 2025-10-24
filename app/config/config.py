# app/config/config.py
import os
import ast
from dotenv import load_dotenv

# Load .env from project root; adjust path if you're loading from a different location
load_dotenv()

def _parse_bool(val, default=False):
    if val is None:
        return default
    return str(val).strip().lower() in ("1", "true", "yes", "y", "on")

def _parse_mail_default_sender(value):
    """
    Accepts:
      - A Python tuple string: ("Name", "email@example.com")
      - A "Name <email@example.com>" string
      - A comma-separated "Name,email@example.com"
      - Separate env vars MAIL_DEFAULT_SENDER_NAME and MAIL_DEFAULT_SENDER_EMAIL
    Returns (name, email) or None.
    """
    if not value:
        return None
    value = value.strip()
    # try literal eval first (tuple)
    try:
        parsed = ast.literal_eval(value)
        if isinstance(parsed, (list, tuple)) and len(parsed) >= 2:
            return (str(parsed[0]), str(parsed[1]))
    except Exception:
        pass

    # Name <email@example.com>
    if "<" in value and ">" in value:
        try:
            name, rest = value.split("<", 1)
            email = rest.split(">", 1)[0]
            return (name.strip().strip('"').strip("'"), email.strip())
        except Exception:
            pass

    # comma-separated
    if "," in value:
        pieces = value.split(",", 1)
        return (pieces[0].strip().strip('"').strip("'"), pieces[1].strip())

    # fallback: single value (treat as email)
    return (None, value)


class Config:
    """Base configuration (safe defaults)."""
    # Security
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "change-me-immediately")
    SECURITY_PASSWORD_SALT = os.getenv("SECURITY_PASSWORD_SALT", "super-secret-salt")

    # App
    DEBUG = False
    TESTING = False
    ENV = os.getenv("FLASK_ENV", "production")

    # BigQuery-related settings (used by create_app/get_bigquery_client)
    GOOGLE_APPLICATION_CREDENTIALS = os.getenv("GOOGLE_APPLICATION_CREDENTIALS", None)
    GCP_PROJECT_ID = os.getenv("GCP_PROJECT_ID", None)
    BIGQUERY_DATASET = os.getenv("BIGQUERY_DATASET", None)

    # Mail defaults
    MAIL_USE_TLS = _parse_bool(os.getenv("MAIL_USE_TLS"), False)
    MAIL_DEFAULT_SENDER = None
    _mail_default_sender_env = os.getenv("MAIL_DEFAULT_SENDER")
    MAIL_DEFAULT_SENDER = _parse_mail_default_sender(_mail_default_sender_env)

    # Allow separate sender name/email as fallback
    if not MAIL_DEFAULT_SENDER or not MAIL_DEFAULT_SENDER[1]:
        mail_name = os.getenv("MAIL_DEFAULT_SENDER_NAME")
        mail_email = os.getenv("MAIL_DEFAULT_SENDER_EMAIL")
        if mail_name and mail_email:
            MAIL_DEFAULT_SENDER = (mail_name, mail_email)

    # Optional SQLAlchemy placeholder preserved (not used if you're using BigQuery)
    SQLALCHEMY_DATABASE_URI = os.getenv("DATABASE_URL", None)
    SQLALCHEMY_TRACK_MODIFICATIONS = _parse_bool(os.getenv("SQLALCHEMY_TRACK_MODIFICATIONS"), False)


class DevelopmentConfig(Config):
    DEBUG = True
    ENV = "development"
    # If you want a local fallback project or dataset for dev, set them here:
    # GCP_PROJECT_ID = os.getenv("DEV_GCP_PROJECT_ID", Config.GCP_PROJECT_ID)
    # BIGQUERY_DATASET = os.getenv("DEV_BIGQUERY_DATASET", Config.BIGQUERY_DATASET)


class ProductionConfig(Config):
    DEBUG = False
    ENV = "production"
    SESSION_COOKIE_SECURE = True
    REMEMBER_COOKIE_SECURE = True


class TestingConfig(Config):
    TESTING = True
    DEBUG = True
    ENV = "testing"


# convenience containers if you like using typed-like config objects in other modules
class BigQueryConfig:
    PROJECT_ID = os.getenv("GCP_PROJECT_ID", Config.GCP_PROJECT_ID)
    DATASET_ID = os.getenv("BIGQUERY_DATASET", Config.BIGQUERY_DATASET)
    GOOGLE_APPLICATION_CREDENTIALS = os.getenv("GOOGLE_APPLICATION_CREDENTIALS", Config.GOOGLE_APPLICATION_CREDENTIALS)


class SMTPConfig:
    SMTP_SERVER = os.getenv("SMTP_SERVER", "")
    SMTP_PORT = int(os.getenv("SMTP_PORT", 587) or 587)
    SMTP_USER = os.getenv("SMTP_USER", "")
    SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
    USE_TLS = _parse_bool(os.getenv("MAIL_USE_TLS"), True)
    DEFAULT_SENDER = Config.MAIL_DEFAULT_SENDER
