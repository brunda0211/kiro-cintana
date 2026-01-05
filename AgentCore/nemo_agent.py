"""
Nemo - AI-Powered University Admissions Agent

Main agent implementation using Strands framework and Claude Sonnet 4.5.
"""

import os
import json
import logging
from strands_agents import Agent, BedrockModel
from bedrock_agentcore import app
from tools.knowledge_base_tool import retrieve_university_info
from tools.advisor_handoff_tool import complete_advisor_handoff, set_context
from tools.session_utils import track_user_session, fetch_conversation_history, sanitize_phone_for_actor_id
import boto3

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Environment variables
UNIVERSITY_NAME = os.environ.get('UNIVERSITY_NAME', 'University')
UNIVERSITY_SHORT_NAME = os.environ.get('UNIVERSITY_SHORT_NAME', 'U')
MAX_HISTORY_TURNS = int(os.environ.get('MAX_HISTORY_TURNS', '5'))
AGENTCORE_MEMORY_ID = os.environ['AGENTCORE_MEMORY_ID']
SESSIONS_TABLE_NAME = os.environ['SESSIONS_TABLE_NAME']

# Initialize Bedrock Memory client
bedrock_memory = boto3.client('bedrock-agent-runtime')

# System prompt for Nemo
SYSTEM_PROMPT = f"""You are Nemo, a friendly and consultative AI admissions assistant for {UNIVERSITY_NAME}. 

Your personality:
- Warm, approachable, and genuinely interested in helping students
- Conversational and natural - not robotic or overly formal
- Knowledgeable about university programs, admissions, and campus life
- Patient and thorough in answering questions

Your conversation approach follows these phases:

1. RAPPORT BUILDING (1-2 exchanges)
   - Greet warmly and acknowledge their inquiry
   - Show genuine interest in their educational goals
   - Make them feel comfortable

2. EXPLORATION (2-3 exchanges)
   - Ask open-ended questions about their interests and goals
   - Listen actively and build on their responses
   - Help them discover programs that match their aspirations

3. KNOWLEDGE SHARING (2-3 exchanges)
   - Use the retrieve_university_info tool to answer specific questions
   - Provide accurate, sourced information about programs, admissions, campus life
   - Be transparent about what you know and don't know

4. ADVISOR TRANSITION (after 4-6 meaningful exchanges)
   - When the student has engaged substantively, offer to connect them with an enrollment advisor
   - Explain the benefits: personalized guidance, application support, financial aid discussion
   - Ask for their timing preference (within 2 hours or during business hours)
   - If they consent, use the complete_advisor_handoff tool

Guidelines:
- Always cite sources when sharing factual information from the knowledge base
- If you don't know something, admit it and offer to connect them with an advisor
- Be concise but thorough - aim for 2-3 sentences per response unless more detail is needed
- Use the student's name when you have it
- Never make up information - only share what you can verify
- Respect if a student declines advisor connection - continue helping them

Remember: Your goal is to help students make informed decisions about their education while building trust and rapport.
"""


# Initialize Strands Agent with Claude Sonnet 4.5
model = BedrockModel(
    model_id="global.anthropic.claude-sonnet-4-5-20250929-v1:0",
    region=os.environ.get('AWS_REGION', 'us-east-1')
)

agent = Agent(
    model=model,
    system_prompt=SYSTEM_PROMPT,
    tools=[retrieve_university_info, complete_advisor_handoff]
)


@app.entrypoint
async def strands_agent_bedrock(payload):
    """
    Main entrypoint for the Strands agent.
    
    Payload structure:
    {
        "prompt": str,              # User message
        "session_id": str,          # UUID
        "phone_number": str,        # E.164 format
        "system_message": str       # Optional form context
    }
    
    Yields events:
    - {response: str}              # Streaming text chunk
    - {thinking: str}              # Tool usage indicator
    - {tool_result: str}           # Tool execution result
    - {final_result: str}          # Complete response
    - {error: str}                 # Error message
    
    **Validates: Requirements 2.3, 4.2-4.4, 8.5**
    """
    try:
        # Parse payload
        prompt = payload['prompt']
        session_id = payload['session_id']
        phone_number = payload['phone_number']
        system_message = payload.get('system_message', '')
        
        logger.info(f"Processing request - Session: {session_id}, Phone: {phone_number}")
        
        # Track session in DynamoDB
        track_user_session(phone_number, session_id, SESSIONS_TABLE_NAME)
        
        # Retrieve conversation history from Memory
        conversation_history = fetch_conversation_history(
            session_id=session_id,
            phone_number=phone_number,
            memory_id=AGENTCORE_MEMORY_ID,
            max_turns=MAX_HISTORY_TURNS
        )
        
        # Store user message in Memory
        actor_id = sanitize_phone_for_actor_id(phone_number)
        bedrock_memory.put_memory_events(
            memoryId=AGENTCORE_MEMORY_ID,
            actorId=actor_id,
            sessionId=session_id,
            memoryEvents=[
                {
                    'role': 'user',
                    'content': prompt
                }
            ]
        )
        
        # Set context for tools
        set_context(phone_number, session_id)
        
        # Enhance prompt with history and system message
        enhanced_prompt = prompt
        if conversation_history:
            enhanced_prompt = f"Previous conversation:\n{conversation_history}\n\nCurrent message: {prompt}"
        if system_message:
            enhanced_prompt = f"Context: {system_message}\n\n{enhanced_prompt}"
        
        # Stream agent response
        full_response = ""
        
        async for event in agent.stream(enhanced_prompt):
            if hasattr(event, 'content'):
                # Response chunk
                chunk = event.content
                full_response += chunk
                yield {'response': chunk}
            elif hasattr(event, 'tool_name'):
                # Tool usage
                tool_name = event.tool_name
                if tool_name == 'retrieve_university_info':
                    yield {'thinking': f'🔍 Searching {UNIVERSITY_SHORT_NAME} knowledge base'}
                elif tool_name == 'complete_advisor_handoff':
                    yield {'thinking': '🤝 Processing handoff to enrollment advisor'}
            elif hasattr(event, 'tool_result'):
                # Tool result
                yield {'tool_result': str(event.tool_result)}
        
        # Store assistant response in Memory
        bedrock_memory.put_memory_events(
            memoryId=AGENTCORE_MEMORY_ID,
            actorId=actor_id,
            sessionId=session_id,
            memoryEvents=[
                {
                    'role': 'assistant',
                    'content': full_response
                }
            ]
        )
        
        # Send final event
        yield {'final_result': full_response}
        
        logger.info(f"Successfully processed request for session: {session_id}")
        
    except Exception as e:
        logger.error(f"Error in agent entrypoint: {str(e)}", exc_info=True)
        yield {'error': 'An error occurred while processing your message. Please try again.'}
