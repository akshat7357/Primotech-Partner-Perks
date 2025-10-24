from app import create_app
from flask import Flask, request, jsonify
import smtplib
from email.mime.text import MIMEText
import os, secrets

app = Flask(__name__)

def test_health():
    # Test route for health check
    app = create_app().test_client()
    response = app.get('/health')
    assert response.status_code == 200
    assert response.json == {'status': 'healthy'}


def test_fetch_all_tables():
    app = create_app().test_client()
    # Send a GET request to the /api/bigquery/tables endpoint
    response = app.get('/api/bigquery/tables')
    assert response.status_code == 200
    data = response.json
    assert 'project_id' in data
    assert 'datasets' in data
    assert isinstance(data['datasets'], list)

    for dataset in data['datasets']:
        assert 'dataset_id' in dataset
        assert 'tables' in dataset
        assert isinstance(dataset['tables'], list)
        
        for table in dataset['tables']:
            assert 'table_id' in table
            assert 'schema' in table
            assert isinstance(table['schema'], list)

