# PartnerPerks

## Overview
PartnerPerks is a Flask-based application designed to connect and manage partner-related data using Google BigQuery. This application provides a RESTful API to interact with the data and perform various operations.

## Features
- Connects to Google BigQuery for data management.
- Provides RESTful API endpoints for data operations.
- Includes a test route to verify BigQuery connectivity.

## Prerequisites
- Python 3.9+
- Google Cloud account with BigQuery enabled.
- Service account JSON key for authentication.

## Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/PartnerPerks.git
   cd PartnerPerks
   ```

2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```

3. Install the required packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Set up environment variables:
   - Create a `.env` file in the root directory.
   - Add the following variables:
     ```
     GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-file.json
     SECRET_KEY=your-secret-key
     ```

## Usage
1. Run the application:
   ```bash
   python run.py
   /
   flask run
   ```

2. Access the API at `http://127.0.0.1:5000/api`.

3. Test the BigQuery connection:
   - Navigate to `http://127.0.0.1:5000/api/bigquery-test` to verify connectivity.

## Testing
- Run tests using your preferred testing framework.

## Contributing
1. Fork the repository.
2. Create a new branch for your feature or bugfix.
3. Submit a pull request with a detailed description of your changes.


