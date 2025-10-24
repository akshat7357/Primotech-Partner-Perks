from flask import Blueprint, current_app, request, jsonify
from flask_restx import Api, Resource
from app.services.user_service import get_all_schemas
from werkzeug.security import generate_password_hash

api_bp = Blueprint('api', __name__)
api = Api(api_bp)



@api.route('/bigquery-test')
class BigQueryTest(Resource):
    def get(self):
        try:
            # Access the BigQuery client from the current app context
            client = current_app.bigquery_client
            project_id = client.project
            datasets = list(client.list_datasets(max_results=1))
            return {
                'status': 'BigQuery connected',
                'project_id': project_id,
                'datasets_found': len(datasets) > 0
            }, 200
        except Exception as e:
            return {'error': str(e)}, 500

@api.route('/bigquery/tables')
class BigQueryTables(Resource):
    def get(self):
        try:
            client = current_app.bigquery_client
            result = get_all_schemas()
            return result, 200
        except Exception as e:
            return {'error': str(e)}, 500
        

@api_bp.route("/generate-password", methods=["POST"])
def generate_password():
    """
    Generate a hashed password from a plain text password.
    Expects JSON body: {"password": "your_plain_password"}
    """
    data = request.json
    plain_password = data.get("password")

    if not plain_password:
        return jsonify({"error": "Password is required"}), 400

    # Generate hashed password
    hashed_password = generate_password_hash(plain_password, method='pbkdf2:sha256')

    return jsonify({
        "plain_password": plain_password,
        "hashed_password": hashed_password
    }), 200