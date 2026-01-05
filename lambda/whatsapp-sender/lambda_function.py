import json
import os
import logging
from datetime import datetime
import boto3
from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Initialize AWS clients
dynamodb = boto3.resource('dynamodb')
message_tracking_table = dynamodb.Table(os.environ['MESSAGE_TRACKING_TABLE'])

def lambda_handler(event, context):
    """
    Lambda handler for sending WhatsApp messages via Twilio from SQS queue.
    
    Expected input (SQS event):
    {
        "Records": [
            {
                "body": {
                    "phone_number": str,
                    "message": str,
                    "timing_preference": str,
                    "student_name": str,
                    "eum_msg_id": str
                }
            }
        ]
    }
    
    Processes each message and logs delivery status to DynamoDB.
    """
    
    # Initialize Twilio client
    try:
        twilio_client = Client(
            os.environ['TWILIO_ACCOUNT_SID'],
            os.environ['TWILIO_AUTH_TOKEN']
        )
        twilio_phone = os.environ['TWILIO_PHONE_NUMBER']
        logger.info("Successfully initialized Twilio client")
    except Exception as e:
        logger.error(f"Failed to initialize Twilio client: {str(e)}")
        raise
    
    # Process each SQS record
    for record in event['Records']:
        try:
            # Parse message body
            if isinstance(record['body'], str):
                message_data = json.loads(record['body'])
            else:
                message_data = record['body']
            
            phone_number = message_data['phone_number']
            message_text = message_data['message']
            eum_msg_id = message_data['eum_msg_id']
            
            logger.info(f"Processing WhatsApp message for {phone_number}, ID: {eum_msg_id}")
            
            # Format phone number for WhatsApp (must include whatsapp: prefix)
            whatsapp_to = f"whatsapp:{phone_number}"
            whatsapp_from = f"whatsapp:{twilio_phone}"
            
            # Send WhatsApp message via Twilio
            try:
                twilio_message = twilio_client.messages.create(
                    body=message_text,
                    from_=whatsapp_from,
                    to=whatsapp_to
                )
                
                twilio_message_id = twilio_message.sid
                status = twilio_message.status
                
                logger.info(f"WhatsApp message sent successfully. Twilio SID: {twilio_message_id}, Status: {status}")
                
                # Log to DynamoDB tracking table
                tracking_item = {
                    'eum_msg_id': eum_msg_id,
                    'phone_number': phone_number,
                    'message_text': message_text,
                    'twilio_message_id': twilio_message_id,
                    'status': status,
                    'timestamp': datetime.utcnow().isoformat(),
                    'timing_preference': message_data.get('timing_preference', 'N/A'),
                    'student_name': message_data.get('student_name', 'N/A')
                }
                
                message_tracking_table.put_item(Item=tracking_item)
                logger.info(f"Message tracking logged to DynamoDB: {eum_msg_id}")
                
            except TwilioRestException as e:
                logger.error(f"Twilio API error for {phone_number}: {str(e)}")
                
                # Log error to DynamoDB
                error_item = {
                    'eum_msg_id': eum_msg_id,
                    'phone_number': phone_number,
                    'message_text': message_text,
                    'twilio_message_id': 'N/A',
                    'status': 'failed',
                    'timestamp': datetime.utcnow().isoformat(),
                    'error_message': str(e),
                    'timing_preference': message_data.get('timing_preference', 'N/A'),
                    'student_name': message_data.get('student_name', 'N/A')
                }
                
                message_tracking_table.put_item(Item=error_item)
                
                # Re-raise to trigger SQS retry
                raise
                
        except Exception as e:
            logger.error(f"Error processing SQS record: {str(e)}", exc_info=True)
            # Re-raise to trigger SQS retry mechanism
            raise
    
    return {
        'statusCode': 200,
        'body': json.dumps({
            'message': f'Processed {len(event["Records"])} messages'
        })
    }
