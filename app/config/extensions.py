from google.cloud import bigquery
import os

def get_bigquery_client():
    credentials_path = os.getenv('GOOGLE_APPLICATION_CREDENTIALS')
    return bigquery.Client.from_service_account_json(credentials_path)