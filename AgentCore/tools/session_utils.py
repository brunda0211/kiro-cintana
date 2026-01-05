"""
Session utility functions for managing conversation history and phone number sanitization.
"""

import boto3
import logging
from typing import List, Tuple

logger = logging.getLogger(__name__)


def sanitize_phone_for_actor_id(phone: str) -> str:
    """
    Sanitize phone number for use as actor_id in Bedrock Memory.
    Removes "+", "-", and " " characters.
    
    Args:
        phone: Phone number in any format (e.g., "+1-555-123-4567")
    
    Returns:
        Sanitized phone number (e.g., "15551234567")
    
    **Validates: Requirements 4.5**
    """
    return phone.replace('+', '').replace('-', '').replace(' ', '')


def fetch_conversation_history(
    session_id: str,
    phone_number: str,
    memory_id: str,
    max_turns: int = 5
) -> str:
    """
    Retrieve last N conversation turns from Bedrock Memory.
    
    Args:
        session_id: UUID of the current session
        phone_number: User's phone number
        memory_id: Bedrock Memory ID
        max_turns: Maximum number of turns to retrieve (default: 5)
    
    Returns:
        Formatted conversation history as string:
        "User: message1\nAssistant: response1\nUser: message2\n..."
    
    **Validates: Requirements 4.4**
    """
    try:
        bedrock_client = boto3.client('bedrock-agent-runtime')
        actor_id = sanitize_phone_for_actor_id(phone_number)
        
        logger.info(f"Fetching conversation history for session: {session_id}, actor: {actor_id}")
        
        # List memory events
        response = bedrock_client.list_memory_events(
            memoryId=memory_id,
            actorId=actor_id,
            sessionId=session_id,
            maxResults=max_turns * 2  # Each turn has user + assistant message
        )
        
        # Format events as conversation history
        history_lines = []
        events = response.get('memoryEvents', [])
        
        for event in events:
            role = event.get('role', '')
            content = event.get('content', '')
            
            if role == 'user':
                history_lines.append(f"User: {content}")
            elif role == 'assistant':
                history_lines.append(f"Assistant: {content}")
        
        history = '\n'.join(history_lines)
        logger.info(f"Retrieved {len(events)} memory events")
        
        return history
        
    except Exception as e:
        logger.error(f"Error fetching conversation history: {str(e)}")
        return ""  # Return empty string on error, don't fail the request


def track_user_session(
    phone_number: str,
    session_id: str,
    sessions_table_name: str
) -> None:
    """
    Track user session in DynamoDB.
    Creates new record or updates existing with session_id.
    
    Args:
        phone_number: User's phone number (partition key)
        session_id: UUID of the current session
        sessions_table_name: Name of the DynamoDB sessions table
    
    **Validates: Requirements 8.1-8.4**
    """
    try:
        from datetime import datetime
        
        dynamodb = boto3.resource('dynamodb')
        table = dynamodb.Table(sessions_table_name)
        
        current_date = datetime.utcnow().strftime('%Y-%m-%d')
        current_time = datetime.utcnow().strftime('%H:%M:%S')
        
        logger.info(f"Tracking session for phone: {phone_number}, session: {session_id}")
        
        # Try to get existing record
        response = table.get_item(Key={'phone_number': phone_number})
        
        if 'Item' in response:
            # Update existing record
            existing_sessions = response['Item'].get('sessions', [])
            existing_sessions.append(session_id)
            
            table.update_item(
                Key={'phone_number': phone_number},
                UpdateExpression='SET sessions = :sessions, latest_session_id = :latest, web_app_last_connect_date = :date, web_app_last_connect_time = :time',
                ExpressionAttributeValues={
                    ':sessions': existing_sessions,
                    ':latest': session_id,
                    ':date': current_date,
                    ':time': current_time
                }
            )
            logger.info(f"Updated existing session record for {phone_number}")
        else:
            # Create new record
            table.put_item(
                Item={
                    'phone_number': phone_number,
                    'sessions': [session_id],
                    'latest_session_id': session_id,
                    'web_app_last_connect_date': current_date,
                    'web_app_last_connect_time': current_time
                }
            )
            logger.info(f"Created new session record for {phone_number}")
            
    except Exception as e:
        logger.error(f"Error tracking user session: {str(e)}")
        # Don't fail the request if session tracking fails
