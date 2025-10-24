from flask import Blueprint, request, jsonify, make_response
from flask_jwt_extended import create_access_token, get_jwt_identity
from app.auth import jwt_required_custom
from werkzeug.security import check_password_hash
from flask_restx import Api, Resource
from app.services.user_service import get_user_by_email,update_user_details, forgot_password, get_users_paginated, reset_password, fetch_users
import logging
from app.config.config import Config
from app.utils.helpers import create_response, generate_access_token
from datetime import timedelta
from google.cloud import bigquery

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

api_bp = Blueprint('user', __name__)
client = bigquery.Client()

@api_bp.route("/healths", methods=["GET"])
def health():
    return jsonify(status="healthy")


@api_bp.route("/protected", methods=["GET"])
@jwt_required_custom
def protected():
    current_user_email = get_jwt_identity()
    
    # Optional: fetch full user info from BigQuery
    user = get_user_by_email(current_user_email)
    if not user:
        return jsonify(error="User not found"), 404

    return jsonify(msg=f"Hey {user['full_name']}, you’re authorized")


@api_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return create_response("Email and password are required", status=400)

    user = get_user_by_email(email)
    if not user:
        logger.warning(f"Failed login attempt for non-existent email: {email}")
        return create_response("Invalid credentials", status=401)

    # DEBUG: print keys returned
    print("Fetched user:", user)
    
    # Safely get password
    hashed_password = user.get("password")
    if not hashed_password:
        logger.warning(f"No password set for user: {email}")
        return create_response("Invalid credentials", status=401)

    # Check password (assuming it's hashed)
    if not check_password_hash(hashed_password, password):
        logger.warning(f"Failed login attempt for email: {email}")
        return create_response("Invalid credentials", status=401)

    # Optional: check admin privileges if needed
    if user.get('is_admin') is not None and not user['is_admin']:
        logger.warning(f"Unauthorized admin access attempt by email: {email}")
        return create_response("User does not have admin privileges", status=403)

    # Create JWT token using user's email or user_id
    token = generate_access_token(identity=email)

    response = create_response("Login successful", data={"access_token": token})
    response.headers['Authorization'] = f'Bearer {token}'
    # Optional: expose Authorization header for browser clients
    response.headers['Access-Control-Expose-Headers'] = 'Authorization'
    
    return response



@api_bp.route("/forgot-password", methods=["POST"])
def forgot_password_route():
    # get the email from the request
    data = request.json
    email = data.get("email")

    # check if the email is required
    if not email:
        return jsonify({"error": "Email is required"}), 400

    result = forgot_password(email)
    if "error" in result:
        return jsonify(result), 500
    return jsonify(result), 200


@api_bp.route("/reset-password", methods=["POST"])
def reset_password_route():
    data = request.json
    email = data.get("email")
    new_password = data.get("new_password")
    if not email or not new_password:
        return jsonify({"error": "Email and new password are required."}), 400

    result = reset_password(email, new_password)
    if "error" in result:
        return jsonify(result), 500
    return jsonify(result), 200


@api_bp.route("/users", methods=["GET"])
@jwt_required_custom
def get_users():
    page = request.args.get('page', default=1, type=int)
    per_page = request.args.get('per_page', default=10, type=int)
    result = get_users_paginated(page, per_page)
    if "error" in result:
        return jsonify(result), 500
    return jsonify(result), 200


def create_response(message, data=None, status=200):
    resp = jsonify({
        "message": message,
        "data": data,
        "status": status
    })
    return make_response(resp, status)


@api_bp.route('/fetch-users', methods=['GET'])
def fetch_users_route():
    search = request.args.get('search', "", type=str)
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)

    result = fetch_users(search=search, page=page, per_page=per_page)

    return jsonify({
        "status": True,
        "message": "Users fetched successfully",
        "data": result
    })
@api_bp.route("/update_user/<user_id>", methods=["PATCH"])
def update_user(user_id):
    data = request.json or {}
    result = update_user_details(user_id, data)

    if "error" in result:
        return jsonify(result), 400

    return jsonify(result), 200