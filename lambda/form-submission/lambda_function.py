import json
import os
import logging
from simple_salesforce import Salesforce
from simple_salesforce.exceptions import SalesforceError

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

def lambda_handler(event, context):
    """
    Lambda handler for form submission that creates Salesforce Leads.
    
    Expected input (API Gateway event):
    {
        "body": {
            "firstName": str,
            "lastName": str,
            "email": str,
            "cellPhone": str,
            "homePhone": str (optional),
            "headquarters": str,
            "programType": str
        }
    }
    
    Returns:
    {
        "statusCode": 200 | 400 | 500,
        "body": {
            "success": bool,
            "message": str,
            "leadId": str (optional)
        }
    }
    """
    
    try:
        # Parse request body
        if isinstance(event.get('body'), str):
            body = json.loads(event['body'])
        else:
            body = event.get('body', {})
        
        logger.info(f"Processing form submission for: {body.get('email')}")
        
        # Validate required fields
        required_fields = ['firstName', 'lastName', 'email', 'cellPhone', 'headquarters', 'programType']
        missing_fields = [field for field in required_fields if not body.get(field)]
        
        if missing_fields:
            logger.warning(f"Missing required fields: {missing_fields}")
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({
                    'success': False,
                    'message': f'Missing required fields: {", ".join(missing_fields)}'
                })
            }
        
        # Connect to Salesforce
        try:
            sf = Salesforce(
                username=os.environ['SF_USERNAME'],
                password=os.environ['SF_PASSWORD'],
                security_token=os.environ['SF_TOKEN']
            )
            logger.info("Successfully connected to Salesforce")
        except Exception as e:
            logger.error(f"Salesforce connection failed: {str(e)}")
            return {
                'statusCode': 500,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({
                    'success': False,
                    'message': 'Unable to connect to CRM. Please try again later.'
                })
            }
        
        # Prepare Lead data
        lead_data = {
            'FirstName': body['firstName'],
            'LastName': body['lastName'],
            'Email': body['email'],
            'Phone': body['cellPhone'],
            'Company': 'Not Provided',
            'LeadSource': 'Web Form - Admissions',
            'Status': 'New',
            'Description': f"Campus: {body['headquarters']}\nProgram Type: {body['programType']}"
        }
        
        # Add optional home phone if provided
        if body.get('homePhone'):
            lead_data['MobilePhone'] = body['homePhone']
        
        # Create Lead in Salesforce
        try:
            result = sf.Lead.create(lead_data)
            lead_id = result['id']
            logger.info(f"Successfully created Lead: {lead_id}")
            
            return {
                'statusCode': 200,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({
                    'success': True,
                    'message': 'Your inquiry has been submitted successfully!',
                    'leadId': lead_id
                })
            }
        except SalesforceError as e:
            logger.error(f"Salesforce Lead creation failed: {str(e)}")
            return {
                'statusCode': 500,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({
                    'success': False,
                    'message': 'Unable to submit inquiry. Please try again later.'
                })
            }
    
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}", exc_info=True)
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            'body': json.dumps({
                'success': False,
                'message': 'An unexpected error occurred. Please try again later.'
            })
        }
