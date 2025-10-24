import os
import logging
from flask import current_app
from google.cloud import bigquery
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.utils.send_email import send_email
from app.utils.helpers import generate_reset_token
from werkzeug.security import generate_password_hash
from app.config.config import Config
from app.config.config import BigQueryConfig
from typing import Dict

client = bigquery.Client()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def get_table_schema(dataset_id, table_id):
    client = current_app.bigquery_client
    table = client.get_table(f"{client.project}.{dataset_id}.{table_id}")
    schema = [{"name": field.name, "type": field.field_type} for field in table.schema]
    return {"table": f"{dataset_id}.{table_id}", "schema": schema}

def get_all_schemas():
    try:
        client = current_app.bigquery_client
        result = {"project_id": client.project, "datasets": []}
        
        # List all datasets
        datasets = client.list_datasets()
        for dataset in datasets:
            dataset_info = {"dataset_id": dataset.dataset_id, "tables": []}
            # List all tables in the dataset
            tables = client.list_tables(dataset.dataset_id)
            for table in tables:
                table_ref = client.get_table(table)
                schema = [{"name": field.name, "type": field.field_type} for field in table_ref.schema]
                dataset_info["tables"].append({
                    "table_id": table.table_id,
                    "schema": schema
                })
            result["datasets"].append(dataset_info)
        return result
    except Exception as e:
        return {"error": str(e)}

def get_user_by_email(email):
    project_id = BigQueryConfig.PROJECT_ID
    dataset_id = BigQueryConfig.DATASET_ID
    query = f"""
        SELECT email, password, is_admin
        FROM `{project_id}.{dataset_id}.users`
        WHERE email = @email
        LIMIT 1
    """
    job_config = bigquery.QueryJobConfig(
        query_parameters=[bigquery.ScalarQueryParameter("email", "STRING", email)]
    )
    try:
        results = client.query(query, job_config=job_config).result()
    except Exception as e:
        logger.error(f"Error executing query: {str(e)}")
        return None

    for row in results:
        # convert BigQuery Row to dict with matching keys
        return {"email": row.email, "password": row.password, "is_admin": getattr(row, "is_admin", False)}

    return None


def forgot_password(email):
    # Check if the email exists in the database
    user = get_user_by_email(email)
    if not user:
        return {"message": "Email does not exist"}

    # Generate a secure password reset link
    reset_token = generate_reset_token(email)  # Implement this function
    reset_link = f"http://example.com/reset-password?token={reset_token}"

    # Send the email using the helper function
    subject = 'Password Reset Request'
    body = f"Please click the following link to reset your password: {reset_link}"

    if send_email(email, subject, body):
        return {"message": "Password reset email sent successfully."}
    else:
        return {"error": "Failed to send password reset email."}

def reset_password(email, new_password):
    project_id = os.getenv("GCP_PROJECT_ID", "default_project")
    dataset_id = os.getenv("BIGQUERY_DATASET", "default_dataset")
    query = f"""
        UPDATE `{project_id}.{dataset_id}.users`
        SET password = @new_password_hash
        WHERE email = @user_email
    """
    new_password_hash = generate_password_hash(new_password, method='pbkdf2:sha256')
    job_config = bigquery.QueryJobConfig(
        query_parameters=[
            bigquery.ScalarQueryParameter("new_password_hash", "STRING", new_password_hash),
            bigquery.ScalarQueryParameter("user_email", "STRING", email)
        ]
    )
    try:
        client.query(query, job_config=job_config).result()
        return {"message": "Password reset successfully."}
    except Exception as e:
        logger.error(f"Error executing query: {str(e)}")
        return {"error": str(e)}

def get_users_paginated(page=1, per_page=10):
    project_id = os.getenv("BIGQUERY_PROJECT_ID", "default_project")
    dataset_id = os.getenv("BIGQUERY_DATASET_ID", "default_dataset")
    offset = (page - 1) * per_page
    query = f"""
        SELECT email
        FROM `{project_id}.{dataset_id}.users`
        LIMIT @per_page OFFSET @offset
    """
    job_config = bigquery.QueryJobConfig(
        query_parameters=[
            bigquery.ScalarQueryParameter("per_page", "INT64", per_page),
            bigquery.ScalarQueryParameter("offset", "INT64", offset)
        ]
    )
    try:
        results = client.query(query, job_config=job_config).result()
        users = [row.email for row in results]
        return {"users": users, "page": page, "per_page": per_page}
    except Exception as e:
        logger.error(f"Error executing query: {str(e)}")
        return {"error": str(e)}

def fetch_users(search: str = "", page: int = 1, per_page: int = 10) -> Dict:
    """
    Fetch users list from BigQuery with search & pagination.
    """
    try:
        offset = (page - 1) * per_page

        table = f"`{BigQueryConfig.PROJECT_ID}.{BigQueryConfig.DATASET_ID}.users`"

        base_query = f"""
            SELECT user_id, lid, full_name, email, specialty, address, profile_image_url, points, created_at
            FROM {table}
        """

        # Apply search condition
        if search:
            base_query += f"""
            WHERE LOWER(full_name) LIKE '%{search.lower()}%'
               OR LOWER(email) LIKE '%{search.lower()}%'
            """

        # Pagination
        paginated_query = base_query + f" ORDER BY user_id DESC LIMIT {per_page} OFFSET {offset}"
        logger.info(f"Executing Query: {paginated_query}")

        rows = list(client.query(paginated_query))

        # Count total
        count_query = f"SELECT COUNT(1) AS total FROM ({base_query})"
        total_count = list(client.query(count_query))[0].total

        return {
            "data": [dict(row) for row in rows],
            "total": total_count,
            "page": page,
            "per_page": per_page,
            "total_pages": (total_count + per_page - 1) // per_page
        }

    except Exception as e:
        logger.error(f"Error in fetch_users: {str(e)}")
        return {
            "data": [],
            "total": 0,
            "page": page,
            "per_page": per_page,
            "total_pages": 0,
            "error": str(e)
        }
def update_user_details(user_id: str, update_fields: dict):
    """
    Update user fields in BigQuery for a specific lid.
    Allowed fields: name, email, specialty, address
    """
    allowed_fields = ["full_name", "email", "specialty", "address"]
    update_data = {k: v for k, v in update_fields.items() if k in allowed_fields}

    if not update_data:
        return {"error": "No valid fields to update"}

    set_clauses = [f"{key} = '{value}'" for key, value in update_data.items()]

    query = f"""
        UPDATE `{BigQueryConfig.PROJECT_ID}.{BigQueryConfig.DATASET_ID}.users`
        SET {', '.join(set_clauses)}
        WHERE user_id = @user_id
    """

    job_config = bigquery.QueryJobConfig(
        query_parameters=[bigquery.ScalarQueryParameter("user_id", "INT64", int(user_id))]
    )

    try:
        client.query(query, job_config=job_config).result()
        return {"message": "User updated successfully"}
    except Exception as e:
        logger.error(f"Error updating user : {str(e)}")
        return {"error": str(e)}