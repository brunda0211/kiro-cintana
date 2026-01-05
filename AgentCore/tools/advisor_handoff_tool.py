"""
Advisor handoff orchestration tool.
Coordinates the complete workflow: Salesforce update, Task creation, WhatsApp messaging.
"""

import os
import json
import uuid
import boto3
import logging
from strands_agents import tool
from .salesforce_tools import search_lead_by_phone, update_lead_status, create_task_with_full_history
from .session_utils import fetch_conversation_history, sanitize_phone_for_actor_id

logger = logging.getLogger(__name__)

# Module-level context storage
_context = {}


def set_context(phone_number: str, session_id: str):
    """Store phone_number and session_id for tool access."""
    global _context
    _context['phone_number'] = phone_number
    _context['session_id'] = session_id


@tool
def complete_advisor_handoff(
    conversation_summary: str,
    whatsapp_message: str,
    programs: str,
    concerns: str
) -> str:
    """
    Complete the advisor handoff workflow.
    
    This tool:
    1. Retrieves full conversation history from Bedrock Memory
    2. Searches Salesforce for Lead by phone number
    3. Updates Lead status to "Working"
    4. Creates Task with summary and transcript
    5. Queues WhatsApp message to SQS
    
    Args:
        conversation_summary: Brief summary of the conversation
        whatsapp_message: Personalized WhatsApp message to send
        programs: Programs discussed during conversation
        concerns: Student's concerns or questions
    
    Returns:
        Success message or error description
    
    **Validates: Requirements 5.3, 6.1-6.6, 7.1**
    """
    try:
        # Get context
        phone_number = _context.get('phone_number')
        session_id = _context.get('session_id')
        
        if not phone_number or not session_id:
            return "Error: Missing context information for handoff"
        
        logger.info(f"Starting advisor handoff for phone: {phone_number}, session: {session_id}")
        
        # 1. Retrieve full conversation history
        memory_id = os.environ['AGENTCORE_MEMORY_ID']
        full_transcript = fetch_conversation_history(
            session_id=session_id,
            phone_number=phone_number,
            memory_id=memory_id,
            max_turns=100  # Get full history for transcript
        )
        
        # 2. Search Salesforce for Lead
        lead_id = search_lead_by_phone(phone_number)
        
        if not lead_id:
            logger.warning(f"No Lead found for phone: {phone_number}")
            return "I couldn't find your information in our system. Please make sure you submitted the inquiry form first."
        
        # 3. Update Lead status to "Working"
        update_success = update_lead_status(lead_id, "Working")
        
        if not update_success:
            logger.error("Failed to update Lead status")
            return "There was an issue updating your information. An advisor will still reach out to you."
        
        # 4. Create Task with full details
        # Get student name from Lead (we'll need to query it)
        from simple_salesforce import Salesforce
        sf = Salesforce(
            username=os.environ['SF_USERNAME'],
            password=os.environ['SF_PASSWORD'],
            security_token=os.environ['SF_TOKEN']
        )
        lead = sf.Lead.get(lead_id)
        student_name = f"{lead['FirstName']} {lead['LastName']}"
        
        task_id = create_task_with_full_history(
            lead_id=lead_id,
            student_name=student_name,
            conversation_summary=conversation_summary,
            programs_discussed=programs,
            student_concerns=concerns,
            full_transcript=full_transcript
        )
        
        if not task_id:
            logger.error("Failed to create Task")
            return "There was an issue creating the follow-up task. An advisor will still reach out to you."
        
        # 5. Queue WhatsApp message to SQS
        sqs = boto3.client('sqs')
        queue_url = os.environ['TWILIO_WHATSAPP_QUEUE_URL']
        
        message_data = {
            'phone_number': phone_number,
            'message': whatsapp_message,
            'timing_preference': 'business hours',  # Could be parameterized
            'student_name': student_name,
            'eum_msg_id': str(uuid.uuid4())
        }
        
        sqs.send_message(
            QueueUrl=queue_url,
            MessageBody=json.dumps(message_data)
        )
        
        logger.info(f"Successfully completed handoff for {student_name}")
        
        return f"Perfect! I've connected you with an enrollment advisor. You'll receive a WhatsApp message shortly with next steps. An advisor will reach out to you during business hours to discuss {programs}."
        
    except Exception as e:
        logger.error(f"Error in advisor handoff: {str(e)}", exc_info=True)
        return "I encountered an issue while setting up your advisor connection. Please try again or contact us directly."
