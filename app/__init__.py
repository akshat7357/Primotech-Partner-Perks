from flask import Flask
from .config.extensions import get_bigquery_client
from .routes.api import api_bp
from .routes.user import api_bp as user_api_bp
from .auth import init_jwt
from flask_cors import CORS



def create_app():
    app = Flask(__name__)
    app.config.from_object('app.config.config.DevelopmentConfig')
    CORS(app, resources={r"/*": {"origins": "*"}}, expose_headers=["Authorization"])
 
    # Initialize BigQuery client
    app.bigquery_client = get_bigquery_client()
    
    # Register API routes
    app.register_blueprint(api_bp, url_prefix='/api')
    app.register_blueprint(user_api_bp, url_prefix='/user')
    init_jwt(app)
    return app
    
