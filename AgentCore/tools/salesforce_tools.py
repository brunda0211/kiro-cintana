"""
Salesforce CRM integration tools for Lead management and Task creation.
"""

import os
import logging
from simple_salesforce import Salesforce
from simple_salesforce.exceptions import SalesforceError

logger = logging.getLogger(__name__)


def get_salesforce_connection():
    """
    Create and return Salesforce connection.
    
    Returns:
        Salesforce client instance
    
    **Validates: Requirements 6.1**
    """
    try:
        sf = Salesforce(
            username=os.environ['SF_USERNAME'],
            password=os.environ['SF_PASSWORD'],
            security_token=os.environ['SF_TOKEN']
        )
        logger.info("Successfully connected to Salesforce")
        return sf
    except Exception as e:
        logger.error(f"Salesforce connection failed: {str(e)}")
        raise


def search_lead_by_phone(phone_number: str) -> str:
    """
    Search for Lead in Salesforce by phone number.
    
    Args:
        phone_number: Phone number to search
    
    Returns:
        Lead ID if found, empty string otherwise
    
    **Validates: Requirements 6.1**
    """
    try:
        sf = get_salesforce_connection()
        
        # Query for Lead by Phone
        query = f"SELECT Id, FirstName, LastName FROM Lead WHERE Phone = '{phone_number}' LIMIT 1"
        result = sf.query(query)
        
        if result['totalSize'] > 0:
            lead_id = result['records'][0]['Id']
            logger.info(f"Found Lead: {lead_id} for phone: {phone_number}")
            return lead_id
        else:
            logger.warning(f"No Lead found for phone: {phone_number}")
            return ""
            
    except Exception as e:
        logger.error(f"Error searching Lead: {str(e)}")
        return ""


def update_lead_status(lead_id: str, status: str = "Working") -> bool:
    """
    Update Lead status in Salesforce.
    
    Args:
        lead_id: Salesforce Lead ID
        status: New status (default: "Working")
    
    Returns:
        True if successful, False otherwise
    
    **Validates: Requirements 6.2**
    """
    try:
        sf = get_salesforce_connection()
        
        sf.Lead.update(lead_id, {'Status': status})
        logger.info(f"Updated Lead {lead_id} status to: {status}")
        return True
        
    except SalesforceError as e:
        logger.error(f"Error updating Lead status: {str(e)}")
        return False


def create_task_with_full_history(
    lead_id: str,
    student_name: str,
    conversation_summary: str,
    programs_discussed: str,
    student_concerns: str,
    full_transcript: str
) -> str:
    """
    Create Task in Salesforce with conversation details.
    
    Args:
        lead_id: Salesforce Lead ID
        student_name: Student's full name
        conversation_summary: Brief summary of conversation
        programs_discussed: Programs the student asked about
        student_concerns: Student's concerns or questions
        full_transcript: Complete conversation transcript
    
    Returns:
        Task ID if successful, empty string otherwise
    
    **Validates: Requirements 6.3-6.6**
    """
    try:
        from datetime import date
        
        sf = get_salesforce_connection()
        
        # Format Task Subject
        subject = f"Chat Conversation - {student_name}"
        
        # Format Task Description with all sections
        description = f"""
CONVERSATION SUMMARY:
{conversation_summary}

PROGRAMS DISCUSSED:
{programs_discussed}

STUDENT CONCERNS:
{student_concerns}

FULL CHAT TRANSCRIPT:
{full_transcript}
"""
        
        # Create Task
        task_data = {
            'Subject': subject,
            'Description': description,
            'WhoId': lead_id,
            'Status': 'Not Started',
            'Priority': 'Normal',
            'ActivityDate': date.today().isoformat()
        }
        
        result = sf.Task.create(task_data)
        task_id = result['id']
        
        logger.info(f"Created Task {task_id} for Lead {lead_id}")
        return task_id
        
    except SalesforceError as e:
        logger.error(f"Error creating Task: {str(e)}")
        return ""
