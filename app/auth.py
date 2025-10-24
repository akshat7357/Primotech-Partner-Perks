import os
import logging
from flask import jsonify
from flask_jwt_extended import JWTManager, verify_jwt_in_request, get_jwt_identity
from functools import wraps
from app.config.config import Config

jwt = JWTManager()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init_jwt(app):
    """Initialize JWT for the app"""
    app.config["JWT_SECRET_KEY"] = Config.JWT_SECRET_KEY
    jwt.init_app(app)

def jwt_required_custom(fn):
    """Custom middleware to protect routes"""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
        except Exception as e:
            logger.error(f"JWT verification failed: {str(e)}")
            return jsonify({"error": "Invalid or missing token"}), 401
        return fn(*args, **kwargs)
    return wrapper
