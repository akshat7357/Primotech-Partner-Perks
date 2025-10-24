from app import create_app
from flask_cors import CORS

app = create_app()

# Allow only the React dev origin (safer than '*')
CORS(app,
     resources={r"/*": {"origins": "http://localhost:3000"}},
     supports_credentials=True,
     expose_headers=["Authorization"])

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
