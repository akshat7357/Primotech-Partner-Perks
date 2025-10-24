from itsdangerous import URLSafeTimedSerializer
from app.config.config import Config
from flask import jsonify
from datetime import timedelta
from flask_jwt_extended import create_access_token


def generate_reset_token(email, expiration=3600):
    serializer = URLSafeTimedSerializer(Config.JWT_SECRET_KEY)
    return serializer.dumps(email, salt=Config.SECURITY_PASSWORD_SALT)


def verify_reset_token(token, expiration=3600):
    serializer = URLSafeTimedSerializer(Config.JWT_SECRET_KEY)
    try:
        email = serializer.loads(
            token,
            salt=Config.SECURITY_PASSWORD_SALT,
            max_age=expiration
        )
    except Exception as e:
        return None
    return email


def create_response(message: str, data=None, status=200):
    return jsonify({
        "status": status,
        "message": message,
        "data": data
    }), status


def generate_access_token(identity, expires_hours=24):
    return create_access_token(identity=identity, expires_delta=timedelta(hours=expires_hours))