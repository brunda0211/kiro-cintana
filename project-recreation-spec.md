# AI-Powered University Admissions Agent - Complete Recreation Specification

## 1. PROJECT OVERVIEW

### What Does This Project Do?

This is an **AI-powered conversational admissions platform** that combines AWS Bedrock AgentCore with a modern Next.js frontend to provide an intelligent chatbot experience for prospective university students. The system:

- Engages students in natural conversations about university programs, admissions, and campus life
- Retrieves accurate information from a knowledge base using vector search
- Integrates with Salesforce CRM to manage leads and track student interactions
- Sends automated WhatsApp follow-ups via Twilio when students request advisor contact
- Stores conversation history for context-aware interactions
- Provides a seamless handoff workflow from chatbot to human enrollment advisors 

### Main Purpose and Functionality

**Primary Goal:** Help prospective students explore university options through conversational AI while capturing leads and facilitating connections with enrollment advisors.

**Key Capabilities:**
1. **Intelligent Chatbot (Nemo):** Conversational AI agent that understands context, builds rapport, and guides students
2. **Knowledge Base Access:** Instant answers to program, admission, and university questions via vector search
3. **CRM Integration:** Automatic lead creation and updates in Salesforce
4. **WhatsApp Follow-Up:** Automated personalized messages via WhatsApp after advisor handoff
5. **Session Management:** Tracks conversation history across sessions using DynamoDB and Bedrock Memory
6. **Streaming Responses:** Real-time typewriter effect for natural conversation flow

---

## 2. COMPLETE PROMPT FOR RECREATION

### Main Recreation Prompt

```
Create an AI-powered university admissions chatbot platform with the following specifications:


**ARCHITECTURE:**
Build a full-stack application with:
- Backend: AWS CDK infrastructure (TypeScript) deploying Lambda functions, API Gateway, DynamoDB, SQS, and Bedrock AgentCore
- AI Agent: Python-based Bedrock AgentCore agent using Strands framework with Claude Sonnet 4.5
- Frontend: Next.js 15 with React 19, TypeScript, and Tailwind CSS
- Integrations: Salesforce CRM, Twilio WhatsApp, AWS Bedrock Knowledge Bases 



**CORE FEATURES:**

1. **Landing Page with Inquiry Form**
   - Modern university landing page with hero section, program highlights, and call-to-action
   - Multi-step inquiry form collecting: firstName, lastName, email, cellPhone, headquarters (campus), programType
   - Form submission creates Salesforce lead via API Gateway + Lambda
   - After submission, opens chat interface with pre-populated context

2. **AI Chatbot Interface (Nemo)**
   - Conversational AI assistant that engages students naturally
   - Streaming responses with typewriter effect
   - Tool usage indicators (searching knowledge base, processing handoff)
   - Message regeneration capability
   - Auto-scroll with manual scroll button
   - Empty state with suggested questions
   - Glass-morphism design with smooth animations

3. **AI Agent Capabilities**
   - Natural conversation flow building rapport with students
   - Context-aware responses using conversation history (last 5 turns)
   - Knowledge base retrieval for factual university information
   - Advisor handoff workflow when student gives consent
   - Session tracking across multiple interactions
   - System message handling for form context


4. **Knowledge Base Integration**
   - AWS Bedrock Knowledge Base with S3 vector store
   - Titan Embeddings for document vectorization
   - Retrieval with relevance scoring (minimum 0.5 threshold)
   - Source attribution with document names and URLs
   - Supports PDFs, DOCX, TXT files about programs, admissions, campus info

5. **Salesforce CRM Integration**
   - Lead creation from inquiry form
   - Lead search by phone number
   - Status updates (New → Working)
   - Task creation with conversation summaries and full chat transcripts
   - Stores programs discussed and student concerns

6. **WhatsApp Messaging via Twilio**
   - SQS queue for message delivery
   - Personalized messages based on conversation context
   - Message tracking in DynamoDB
   - Sandbox mode for testing, production-ready architecture

7. **Session Management**
   - DynamoDB table tracking phone numbers, session IDs, and connection timestamps
   - Bedrock AgentCore Memory for conversation history
   - Actor ID sanitization for memory storage
   - Session context passed to all agent tools

**USER FLOW:**

1. Student visits landing page
2. Fills out inquiry form (firstName, lastName, email, phone, campus, program type)
3. Form submits to API Gateway → Lambda → Salesforce (creates Lead)
4. Chat interface opens with system message containing form context
5. AI agent (Nemo) greets student by name and starts conversation
6. Student asks questions → Agent uses knowledge base tool to retrieve information
7. After 4-6 engaged exchanges, agent offers advisor connection
8. Student consents → Agent asks timing preference (2 hours or business hours)
9. Agent calls complete_advisor_handoff tool which:
   - Retrieves full chat history from Bedrock Memory
   - Searches Salesforce for lead by phone number
   - Updates lead status to "Working"
   - Creates Task with conversation summary + full transcript
   - Queues WhatsApp message via SQS
10. WhatsApp Lambda sends personalized message to student
11. Enrollment advisor sees lead with complete context in Salesforce


**TECHNICAL REQUIREMENTS:**

Backend Infrastructure (AWS CDK):
- Lambda Functions:
  - Agent Proxy (Node.js 20): Streams responses from Bedrock AgentCore to frontend
  - Form Submission (Python 3.12): Creates Salesforce leads from inquiry form
  - WhatsApp Sender (Python 3.12): Sends Twilio messages from SQS queue
- API Gateway: REST API for form submission with CORS enabled
- DynamoDB Tables:
  - WhatsappSessions: Tracks user sessions (PK: phone_number)
  - WhatsAppMessageTracking: Logs message delivery status (PK: eum_msg_id)
- SQS Queue: twilio-whatsapp-queue for async message delivery
- Lambda Layers:
  - Salesforce layer: simple-salesforce, requests, dependencies
  - Twilio layer: twilio, aiohttp, dependencies
- IAM Roles: AgentCore execution role with Bedrock, S3, DynamoDB, SQS permissions
- ECR Repository: For AgentCore container images
- Lambda Function URL: For agent proxy with streaming response mode

AI Agent (Python with Strands):
- Framework: Strands Agent SDK with BedrockModel
- Model: Anthropic Claude Sonnet 4.5 (global.anthropic.claude-sonnet-4-5-20250929-v1:0)
- Memory: Bedrock AgentCore short-term memory
- Tools:
  - retrieve_university_info: Searches knowledge base
  - complete_advisor_handoff: Orchestrates Salesforce + WhatsApp workflow
- Environment Variables: AWS_REGION, AGENTCORE_MEMORY_ID, SESSIONS_TABLE_NAME, ENGLISH_KNOWLEDGE_BASE_ID, Salesforce credentials, Twilio credentials, university branding

Frontend (Next.js):
- Framework: Next.js 15 with App Router
- UI Library: Radix UI components + Tailwind CSS
- Key Features:
  - Server-side rendering for landing page
  - Client-side chat interface with streaming
  - SSE (Server-Sent Events) parsing for agent responses
  - React hooks for scroll management and state
  - Form validation with react-hook-form + zod
  - Markdown rendering with syntax highlighting
- Environment Variables: NEXT_PUBLIC_AGENT_PROXY_URL, NEXT_PUBLIC_FORM_SUBMISSION_API


**DESIGN REQUIREMENTS:**

Visual Style:
- Modern glass-morphism effects with backdrop blur
- Smooth animations and transitions
- Responsive design (mobile-first)
- University branding colors (customizable)
- Professional yet approachable aesthetic

Chat Interface:
- Floating chat window with rounded corners
- Message bubbles with distinct user/AI styling
- Streaming typewriter effect for AI responses
- Tool usage indicators with icons (🔍 searching, 🤝 handoff)
- Loading states with animated dots
- Scroll-to-bottom button when not at bottom
- Message regeneration button on AI messages
- Empty state with welcome message and suggested questions

Landing Page:
- Hero section with university image and tagline
- Program highlights with icons
- Inquiry form with multi-step feel
- Call-to-action buttons
- Footer with links

**CONVERSATION DESIGN:**

Agent Personality:
- Friendly, warm, and personable (not robotic)
- Consultative approach (not transactional)
- Shows genuine curiosity about student goals
- Adapts tone to match student communication style
- Keeps responses concise but meaningful

Conversation Phases:
1. Opening & Building Rapport (2-3 exchanges)
2. Exploration & Understanding (3-5 exchanges)
3. Knowledge Sharing (as needed)
4. Transition to Advisor Connection (after genuine engagement)
5. Advisor Handoff (after consent + timing preference)

Key Guidelines:
- Wait for 4-6 meaningful exchanges before suggesting advisor
- Never rush to handoff
- Use knowledge base only for factual questions
- Reference things student mentioned earlier
- Ask open-ended questions
- Respect if student declines advisor contact


**INTEGRATION SPECIFICATIONS:**

Salesforce:
- Authentication: Username + Password + Security Token
- Objects Used: Lead, Task
- Lead Fields: FirstName, LastName, Email, Phone, Description, Company, LeadSource, Status
- Task Fields: Subject, Description, WhoId (Lead), Status, Priority, ActivityDate
- Operations: Create Lead, Search Lead by Phone, Update Lead Status, Create Task

Twilio WhatsApp:
- Authentication: Account SID + Auth Token
- Sandbox Mode: For testing (requires "join" message)
- Production: WhatsApp Business API
- Message Format: Personalized text based on conversation
- Delivery Tracking: Store message ID and status in DynamoDB

AWS Bedrock:
- Knowledge Base: S3 vector store with Titan Embeddings
- AgentCore: Strands-based agent with Claude Sonnet 4.5
- Memory: Short-term memory with actor_id (sanitized phone) and session_id
- Retrieval: Vector search with score threshold filtering

**ERROR HANDLING:**

- Graceful degradation if knowledge base unavailable
- Clear error messages to user if Salesforce connection fails
- Retry logic for transient failures
- Logging to CloudWatch for all components
- User-friendly error messages (never expose technical details)
- Fallback responses if agent fails

**SECURITY & COMPLIANCE:**

- CORS enabled for frontend domains
- Environment variables for all secrets
- No hardcoded credentials
- Phone number sanitization for storage
- Data authorization consent in form
- Secure Lambda function URLs (can add auth)
- IAM least-privilege policies

```

---


## 3. PROJECT STRUCTURE

### Complete Directory Tree

```
AI-Powered-Admissions-Agent/
├── Backend/
│   └── admissions-ai-agent/                    # AWS CDK Infrastructure
│       ├── bin/
│       │   └── admissions-ai-agent.ts          # CDK app entry point
│       ├── lib/
│       │   ├── admissions-agent-stack.ts       # Main infrastructure stack
│       │   └── amplify-hosting-stack.ts        # Amplify hosting stack
│       ├── lambda/
│       │   ├── agent-proxy/
│       │   │   ├── index.js                    # Streaming proxy Lambda
│       │   │   └── package.json                # Node.js dependencies
│       │   ├── form_submission.py              # Salesforce lead creation
│       │   └── send_whatsapp_twilio.py         # WhatsApp messaging
│       ├── AgentCore/                          # Bedrock AgentCore Agent
│       │   ├── nemo_agent.py                   # Main agent definition
│       │   ├── tools/
│       │   │   ├── __init__.py                 # Tool exports
│       │   │   ├── retrieve_tool.py            # Knowledge base retrieval
│       │   │   ├── salesforce_tools.py         # CRM integration helpers
│       │   │   ├── whatsapp_twilio_tool.py     # WhatsApp messaging
│       │   │   ├── advisor_handoff_tool.py     # Complete handoff workflow
│       │   │   └── session_utils.py            # Session management utilities
│       │   ├── scripts/
│       │   │   └── launch_agent.sh             # AgentCore deployment script
│       │   ├── requirements.txt                # Python dependencies
│       │   ├── env.example                     # Environment template
│       │   ├── Dockerfile                      # Generated by agentcore configure
│       │   ├── .dockerignore                   # Generated by agentcore configure
│       │   └── .bedrock_agentcore.yaml         # Generated by agentcore configure
│       ├── salesforce-layer/                   # Lambda layer for Salesforce
│       │   └── salesforce/python/              # Python packages
│       ├── twilio-layer/                       # Lambda layer for Twilio
│       │   └── python-twilio/python/           # Python packages
│       ├── package.json                        # CDK dependencies
│       ├── tsconfig.json                       # TypeScript config
│       ├── cdk.json                            # CDK configuration
│       └── env.example                         # Environment template
│
├── Frontend/                                   # Next.js Web Application
│   ├── app/
│   │   ├── page.tsx                           # Homepage with landing + form
│   │   ├── layout.tsx                         # Root layout
│   │   └── globals.css                        # Global styles
│   ├── components/
│   │   ├── nemo/                              # Chatbot UI components
│   │   │   ├── nemo-chat-interface.tsx        # Main chat component
│   │   │   ├── chat-header.tsx                # Chat header with close button
│   │   │   ├── chat-input.tsx                 # Message input field
│   │   │   ├── chat-message.tsx               # Message bubble component
│   │   │   ├── empty-state.tsx                # Welcome screen
│   │   │   ├── loader.tsx                     # Loading animation
│   │   │   ├── markdown.tsx                   # Markdown renderer
│   │   │   ├── scroll-button.tsx              # Scroll to bottom button
│   │   │   ├── tool-card.tsx                  # Tool usage indicator
│   │   │   └── types.ts                       # TypeScript types
│   │   ├── ui/                                # Reusable UI components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   └── input.tsx
│   │   ├── inquiry-form.tsx                   # Lead capture form
│   │   ├── mapua-landing-page.tsx             # Main landing page
│   │   └── theme-provider.tsx                 # Theme context
│   ├── lib/
│   │   ├── agent-client.ts                    # SSE streaming client
│   │   ├── agent-events.ts                    # Event normalization
│   │   ├── form-submission.ts                 # Form API client
│   │   ├── config.ts                          # Environment config
│   │   ├── use-stick-to-bottom.ts             # Scroll hook
│   │   └── utils.ts                           # Utility functions
│   ├── public/                                # Static assets
│   │   ├── logo-mapua-nemo-rot-1.png
│   │   ├── mapua-univ-logo.png
│   │   └── img-mapua-sec-1.webp
│   ├── package.json                           # Frontend dependencies
│   ├── tsconfig.json                          # TypeScript config
│   ├── next.config.mjs                        # Next.js config
│   ├── postcss.config.mjs                     # PostCSS config
│   ├── components.json                        # Shadcn config
│   └── env.example                            # Environment template
│
├── deploy-scripts/
│   └── frontend-amplify-deploy.sh             # Automated frontend deployment
│
├── docs/                                      # Documentation
│   ├── architectureDeepDive.md
│   ├── deploymentGuide.md
│   ├── userGuide.md
│   ├── APIdoc.md
│   ├── modificationGuide.md
│   └── media/                                 # Images and diagrams
│
├── LICENSE                                    # MIT License
└── README.md                                  # Project overview
```


### Purpose of Key Files

**Backend Infrastructure:**
- `lib/admissions-agent-stack.ts`: Defines all AWS resources (Lambda, API Gateway, DynamoDB, SQS, IAM roles, ECR)
- `lib/amplify-hosting-stack.ts`: Defines Amplify hosting for frontend
- `lambda/agent-proxy/index.js`: Proxies streaming responses from Bedrock AgentCore to frontend using SSE
- `lambda/form_submission.py`: Receives form data, creates Salesforce lead
- `lambda/send_whatsapp_twilio.py`: Consumes SQS messages, sends WhatsApp via Twilio, logs to DynamoDB

**AI Agent:**
- `AgentCore/nemo_agent.py`: Main agent entrypoint with streaming, session tracking, memory integration
- `tools/retrieve_tool.py`: Searches Bedrock Knowledge Base with score filtering and source attribution
- `tools/advisor_handoff_tool.py`: Orchestrates complete handoff (Salesforce search, task creation, WhatsApp)
- `tools/salesforce_tools.py`: Helper functions for Salesforce connection and operations
- `tools/whatsapp_twilio_tool.py`: Helper functions for Twilio WhatsApp messaging
- `tools/session_utils.py`: Session management, phone sanitization, conversation history retrieval

**Frontend:**
- `app/page.tsx`: Landing page with inquiry form and chat interface
- `components/nemo/nemo-chat-interface.tsx`: Main chat component with streaming, state management
- `lib/agent-client.ts`: SSE client for streaming agent responses
- `lib/agent-events.ts`: Normalizes various event formats from backend
- `lib/form-submission.ts`: API client for form submission
- `components/inquiry-form.tsx`: Multi-field form with validation

---

## 4. DEPENDENCIES & SETUP

### Technologies Used

**Backend:**
- AWS CDK 2.x (TypeScript)
- Node.js 20.x
- Python 3.12
- AWS Services: Lambda, API Gateway, DynamoDB, SQS, S3, Bedrock, ECR, CloudWatch, Amplify

**AI Agent:**
- Bedrock AgentCore CLI
- Strands Agent SDK
- boto3 (AWS SDK for Python)
- simple-salesforce
- twilio
- python-dotenv

**Frontend:**
- Next.js 15
- React 19
- TypeScript 5
- Tailwind CSS 4
- Radix UI components
- react-markdown
- highlight.js


### Required Packages/Libraries

**Backend CDK (package.json):**
```json
{
  "dependencies": {
    "aws-cdk-lib": "^2.x",
    "constructs": "^10.x"
  },
  "devDependencies": {
    "@types/node": "^20.x",
    "typescript": "^5.x",
    "ts-node": "^10.x"
  }
}
```

**Agent Proxy Lambda (package.json):**
```json
{
  "dependencies": {
    "@aws-sdk/client-bedrock-agentcore": "^3.904.0"
  }
}
```

**AgentCore Agent (requirements.txt):**
```
bedrock-agentcore>=1.0.0
strands-agents>=1.0.0
boto3>=1.34.0
python-dotenv>=1.0.0
simple-salesforce>=1.12.0
twilio>=9.0.0
```

**Frontend (package.json):**
```json
{
  "dependencies": {
    "next": "15.2.4",
    "react": "^19",
    "react-dom": "^19",
    "@radix-ui/react-dialog": "1.1.4",
    "@radix-ui/react-label": "2.1.1",
    "@radix-ui/react-slot": "^1.1.1",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "tailwind-merge": "^2.5.5",
    "tailwindcss-animate": "^1.0.7",
    "lucide-react": "^0.454.0",
    "react-markdown": "^10.1.0",
    "remark-gfm": "^4.0.1",
    "rehype-highlight": "^7.0.2",
    "highlight.js": "^11.11.1",
    "react-hook-form": "^7.60.0",
    "zod": "3.25.67"
  },
  "devDependencies": {
    "@types/node": "^22",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "typescript": "^5",
    "tailwindcss": "^4.1.9",
    "postcss": "^8.5"
  }
}
```


### Configuration Needed

**AWS Account Setup:**
1. Enable Bedrock model access for Claude Sonnet 4.5 and Titan Embeddings
2. Configure AWS CLI with credentials
3. Bootstrap CDK in target region: `cdk bootstrap`

**External Services:**
1. **Salesforce:**
   - Create API user with System Administrator profile
   - Generate security token (Settings → Reset My Security Token)
   - Note: Username, Password, Security Token

2. **Twilio:**
   - Sign up for account
   - Enable WhatsApp sandbox for testing
   - Get Account SID, Auth Token, WhatsApp phone number

**Environment Variables:**

Backend CDK (`.env`):
```
AWS_REGION=us-east-1
SF_USERNAME=your-salesforce-username
SF_PASSWORD=your-salesforce-password
SF_TOKEN=your-salesforce-security-token
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+14155238886
AGENT_RUNTIME_ARN=arn:aws:bedrock-agentcore:region:account:agent-runtime/name
ENGLISH_DOCS_KNOWLEDGE_BASE_ID=your-kb-id
```

AgentCore (`.env`):
```
AWS_REGION=us-east-1
AGENTCORE_MEMORY_ID=your-memory-id
SESSIONS_TABLE_NAME=WhatsappSessionsv2
ENGLISH_KNOWLEDGE_BASE_ID=your-kb-id
TWILIO_WHATSAPP_QUEUE_URL=https://sqs.region.amazonaws.com/account/queue-name
SF_USERNAME=your-salesforce-username
SF_PASSWORD=your-salesforce-password
SF_TOKEN=your-salesforce-security-token
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+14155238886
UNIVERSITY_NAME=Mapua University
UNIVERSITY_SHORT_NAME=MU
MAX_HISTORY_TURNS=5
```

Frontend (`.env.local`):
```
NEXT_PUBLIC_AGENT_PROXY_URL=https://your-lambda-url.lambda-url.region.on.aws/
NEXT_PUBLIC_FORM_SUBMISSION_API=https://your-api-id.execute-api.region.amazonaws.com/prod/
```

---


## 5. IMPLEMENTATION DETAILS

### Key Algorithms and Logic

**1. Streaming Response Flow:**
```
Frontend → Agent Proxy Lambda → Bedrock AgentCore → Strands Agent → Tools
                ↓ (SSE Stream)
Frontend receives chunks: {response: "text"}, {tool_status: {...}}, {final_result: "..."}
```

**2. Session Management:**
```python
# Phone number sanitization for actor_id
def sanitize_phone_for_actor_id(phone: str) -> str:
    return phone.replace("+", "").replace("-", "").replace(" ", "")

# Conversation history retrieval
def fetch_conversation_history(session_id, phone_number, memory_id, max_turns):
    actor_id = sanitize_phone_for_actor_id(phone_number)
    memory_client = MemoryClient(region_name=AWS_REGION)
    events = memory_client.list_events(
        memory_id=memory_id,
        actor_id=actor_id,
        session_id=session_id,
        max_results=max_turns * 2  # User + Assistant per turn
    )
    # Format as "User: ...\nAssistant: ..."
    return formatted_history
```

**3. Advisor Handoff Workflow:**
```python
def complete_advisor_handoff(conversation_summary, whatsapp_message, programs, concerns):
    # 1. Get phone_number and session_id from module context
    # 2. Retrieve full chat history from Bedrock Memory
    # 3. Connect to Salesforce
    # 4. Search for lead by phone number
    # 5. Update lead status to "Working"
    # 6. Create Task with summary + full transcript
    # 7. Queue WhatsApp message to SQS
    # 8. Return success message
```

**4. Knowledge Base Retrieval:**
```python
def retrieve_university_info(text, numberOfResults=5, score=0.5):
    # 1. Call Bedrock retrieve API
    # 2. Filter results by score threshold
    # 3. Extract source info (document name, URL)
    # 4. Format results with scores and sources
    # 5. Return formatted string
```

**5. SSE Event Normalization:**
```typescript
function normalizeRawEvent(raw: any): AgentStreamEvent[] {
    // Handle multiple event formats:
    // - {response: "text"} → {type: "response", content: "text"}
    // - {thinking: "..."} → {type: "tool_status", icon: "🔍", message: "..."}
    // - {tool_result: "..."} → {type: "tool_result", content: "..."}
    // - {final_result: "..."} → {type: "final", content: "..."}
    // - {error: "..."} → {type: "error", message: "..."}
}
```


### Important Code Patterns

**1. Lambda Streaming Response (Node.js):**
```javascript
exports.handler = awslambda.streamifyResponse(async (event, responseStream) => {
    const sseStream = awslambda.HttpResponseStream.from(responseStream, {
        statusCode: 200,
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive"
        }
    });
    
    // Stream chunks from Bedrock AgentCore
    for await (const chunk of eventStream) {
        const chunkBuffer = Buffer.from(chunk.chunk.bytes);
        sseStream.write(chunkBuffer);
    }
    
    sseStream.end();
});
```

**2. Agent Streaming with Tools (Python):**
```python
@app.entrypoint
async def strands_agent_bedrock(payload):
    prompt = payload.get("prompt")
    session_id = payload.get("session_id")
    phone_number = payload.get("phone_number")
    
    # Set context for tools
    set_context(phone_number=phone_number, session_id=session_id)
    
    # Stream agent response
    async for event in agent.stream_async(enhanced_prompt):
        if "delta" in event:
            chunk = event["delta"].get("text", "")
            if chunk:
                yield {"response": chunk}
        elif "current_tool_use" in event:
            tool_name = event["current_tool_use"].get("name")
            yield {"thinking": f"🔍 Searching {UNIVERSITY_SHORT_NAME} knowledge base..."}
        elif "message" in event:
            # Final response
            yield {"final_result": final_text}
```

**3. React Streaming State Management:**
```typescript
const [currentStreamingMessage, setCurrentStreamingMessage] = useState("");
const [isStreaming, setIsStreaming] = useState(false);

for await (const event of streamChatResponse({message, sessionId, phoneNumber})) {
    if (event.type === "response") {
        setIsStreaming(true);
        setCurrentStreamingMessage(prev => prev + event.content);
    } else if (event.type === "final") {
        setIsStreaming(false);
        const aiMsg = {
            id: crypto.randomUUID(),
            type: "ai",
            content: event.content,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, aiMsg]);
        setCurrentStreamingMessage("");
    }
}
```


**4. DynamoDB Session Tracking:**
```python
def track_user_session(phone_number: str, session_id: str):
    table = dynamodb.Table(SESSIONS_TABLE_NAME)
    response = table.get_item(Key={'phone_number': phone_number})
    
    if 'Item' in response:
        # Update existing user
        sessions = response['Item'].get('sessions', [])
        if session_id not in sessions:
            sessions.append(session_id)
        
        table.update_item(
            Key={'phone_number': phone_number},
            UpdateExpression='SET sessions = :sessions, latest_session_id = :latest',
            ExpressionAttributeValues={
                ':sessions': sessions,
                ':latest': session_id
            }
        )
    else:
        # Create new user
        table.put_item(Item={
            'phone_number': phone_number,
            'sessions': [session_id],
            'latest_session_id': session_id
        })
```

**5. Bedrock Memory Integration:**
```python
def create_memory_event(role: str, content: str, session_id: str, phone_number: str):
    actor_id = sanitize_phone_for_actor_id(phone_number)
    memory_client = MemoryClient(region_name=AWS_REGION)
    memory_client.create_event(
        memory_id=AGENTCORE_MEMORY_ID,
        actor_id=actor_id,
        session_id=session_id,
        messages=[(content, role)]  # role: "USER" or "ASSISTANT"
    )
```

### Data Structures Used

**1. Message Type (Frontend):**
```typescript
interface Message {
    id: string;
    type: "user" | "ai";
    content: string;
    timestamp: number;
    toolStatus?: ToolStatus;
}

interface ToolStatus {
    icon: string;
    message: string;
    state: "running" | "completed";
}
```

**2. Agent Stream Event:**
```typescript
type AgentStreamEvent = 
    | { type: "response"; content: string }
    | { type: "tool_status"; icon: string; message: string }
    | { type: "tool_result"; content: string }
    | { type: "final"; content: string }
    | { type: "error"; message: string };
```


**3. Form Context:**
```typescript
interface FormContext {
    firstName: string;
    lastName: string;
    email: string;
    cellPhone: string;
    homePhone?: string;
    headquarters: string;  // Campus location
    programType: string;   // undergraduate, graduate, etc.
}
```

**4. DynamoDB Session Item:**
```python
{
    'phone_number': '+15551234567',  # Partition Key
    'sessions': ['uuid-1', 'uuid-2', 'uuid-3'],
    'latest_session_id': 'uuid-3',
    'web_app_last_connect_date': '2025-01-15',
    'web_app_last_connect_time': '14:30:00'
}
```

**5. Salesforce Lead:**
```python
{
    'FirstName': 'John',
    'LastName': 'Doe',
    'Email': 'john.doe@email.com',
    'Phone': '+15551234567',
    'Description': 'Headquarters: Manila\nProgram Type: Undergraduate',
    'Company': 'Not Provided',
    'LeadSource': 'Web Form - Admissions',
    'Status': 'New'  # Changes to 'Working' after handoff
}
```

**6. Salesforce Task:**
```python
{
    'Subject': 'Chat Conversation - [Student Name]',
    'Description': '''
Conversation Summary:
[AI-generated summary]

Programs Discussed: [list]
Concerns: [list]

Full Chat Transcript:
[Complete conversation history]
    ''',
    'WhoId': 'lead_id',
    'Status': 'Not Started',
    'Priority': 'Normal',
    'ActivityDate': 'today'
}
```

---


## 6. STEP-BY-STEP BUILD INSTRUCTIONS

### Prerequisites Setup

**Step 1: Install Required Tools**
```bash
# Install Node.js 20.x
# Install Python 3.12
# Install AWS CLI
aws configure  # Set credentials

# Install CDK CLI
npm install -g aws-cdk

# Install Bedrock AgentCore CLI
pip install bedrock-agentcore strands-agents

# Bootstrap CDK (one-time per region)
cdk bootstrap aws://ACCOUNT-ID/REGION
```

**Step 2: Set Up External Services**

A. Salesforce:
- Create account or use existing
- Create API user with System Administrator profile
- Generate security token (Settings → Reset My Security Token)
- Save: Username, Password, Security Token

B. Twilio:
- Sign up at twilio.com
- Enable WhatsApp sandbox (Messaging → Try it out → Send a WhatsApp message)
- Join sandbox by texting "join [code]" to Twilio number
- Save: Account SID, Auth Token, WhatsApp Phone Number

C. AWS Bedrock:
- Navigate to Bedrock console
- Request model access for:
  - Anthropic Claude Sonnet 4.5 (global.anthropic.claude-sonnet-4-5-20250929-v1:0)
  - Amazon Titan Embeddings G1 - Text
- Wait for approval (usually instant)

---

### Backend Infrastructure Deployment

**Step 3: Create Project Structure**
```bash
mkdir AI-Powered-Admissions-Agent
cd AI-Powered-Admissions-Agent

# Create backend structure
mkdir -p Backend/admissions-ai-agent/{bin,lib,lambda/agent-proxy,AgentCore/tools,salesforce-layer,twilio-layer}
```

**Step 4: Initialize CDK Project**
```bash
cd Backend/admissions-ai-agent

# Initialize CDK
npm init -y
npm install aws-cdk-lib constructs

# Create tsconfig.json
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["es2020"],
    "declaration": true,
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  }
}
EOF

# Create cdk.json
cat > cdk.json << 'EOF'
{
  "app": "npx ts-node bin/admissions-ai-agent.ts"
}
EOF
```


**Step 5: Create CDK Stack**

Create `lib/admissions-agent-stack.ts` with:
- S3 bucket for knowledge base documents
- DynamoDB tables (WhatsappSessions, WhatsAppMessageTracking)
- IAM role for AgentCore
- ECR repository for agent images
- Lambda layers (Salesforce, Twilio)
- Lambda functions (form_submission, send_whatsapp_twilio)
- API Gateway for form submission
- SQS queue for WhatsApp messages
- Agent proxy Lambda with function URL

Create `bin/admissions-ai-agent.ts` as CDK app entry point.

**Step 6: Create Lambda Functions**

A. Agent Proxy (`lambda/agent-proxy/index.js`):
```bash
cd lambda/agent-proxy
npm init -y
npm install @aws-sdk/client-bedrock-agentcore
```
- Implement streaming proxy using `awslambda.streamifyResponse`
- Forward chunks from Bedrock AgentCore to frontend

B. Form Submission (`lambda/form_submission.py`):
- Parse form data from API Gateway
- Connect to Salesforce using simple-salesforce
- Create Lead with mapped fields
- Return success/error response

C. WhatsApp Sender (`lambda/send_whatsapp_twilio.py`):
- Consume messages from SQS
- Send via Twilio WhatsApp API
- Log delivery status to DynamoDB

**Step 7: Create Lambda Layers**

A. Salesforce Layer:
```bash
mkdir -p salesforce-layer/salesforce/python
cd salesforce-layer/salesforce/python
pip install simple-salesforce requests -t .
```

B. Twilio Layer:
```bash
mkdir -p twilio-layer/python-twilio/python
cd twilio-layer/python-twilio/python
pip install twilio aiohttp -t .
```

**Step 8: Create Environment File**
```bash
cp env.example .env
# Fill in Salesforce and Twilio credentials
# Leave AGENT_RUNTIME_ARN and ENGLISH_DOCS_KNOWLEDGE_BASE_ID blank for now
```

**Step 9: Deploy CDK Stack (First Time)**
```bash
npm install
npm run build
cdk synth
cdk deploy --all
```
Save all outputs: ECR URI, AgentCore Role ARN, Table Names, Queue URL, API URL, S3 Bucket Name


---

### Knowledge Base Setup

**Step 10: Create Bedrock Knowledge Base**
1. Go to AWS Bedrock Console → Knowledge bases
2. Click "Create knowledge base"
3. Name: "admissions-knowledge-base-english"
4. Data source: S3
5. Select the S3 bucket created by CDK
6. Embeddings model: Titan Embeddings G1 - Text
7. Vector store: S3 (managed)
8. Create knowledge base
9. Save the Knowledge Base ID

**Step 11: Upload Knowledge Documents**
```bash
# Prepare documents (PDFs, DOCX, TXT)
# Upload to S3 bucket
aws s3 cp ./docs/ s3://admissions-data-english-v1/ --recursive

# Sync knowledge base in console
# Go to Knowledge base → Data sources → Sync
```

---

### AI Agent Development

**Step 12: Create Agent Structure**
```bash
cd Backend/admissions-ai-agent/AgentCore

# Create requirements.txt
cat > requirements.txt << 'EOF'
bedrock-agentcore>=1.0.0
strands-agents>=1.0.0
boto3>=1.34.0
python-dotenv>=1.0.0
simple-salesforce>=1.12.0
twilio>=9.0.0
EOF

# Install dependencies
pip install -r requirements.txt
```

**Step 13: Create Agent Tools**

A. `tools/__init__.py`:
```python
from .retrieve_tool import retrieve_university_info
from .advisor_handoff_tool import complete_advisor_handoff

__all__ = ['retrieve_university_info', 'complete_advisor_handoff']
```

B. `tools/session_utils.py`:
- Implement `sanitize_phone_for_actor_id()`
- Implement `fetch_conversation_history()`

C. `tools/retrieve_tool.py`:
- Implement `retrieve_university_info()` tool
- Use boto3 bedrock-agent-runtime client
- Filter by score threshold
- Format with sources

D. `tools/salesforce_tools.py`:
- Implement `get_salesforce_connection()`
- Implement `create_task_with_full_history()`

E. `tools/whatsapp_twilio_tool.py`:
- Implement `send_custom_twilio_message()`
- Queue message to SQS

F. `tools/advisor_handoff_tool.py`:
- Implement `set_context()` for module-level storage
- Implement `complete_advisor_handoff()` tool
- Orchestrate: history retrieval, Salesforce search/update, task creation, WhatsApp queue


**Step 14: Create Main Agent File**

Create `nemo_agent.py`:
- Import Strands Agent, BedrockModel, tools
- Define system prompt (conversational, consultative, advisor handoff flow)
- Create agent instance with Claude Sonnet 4.5
- Implement helper functions:
  - `track_user_session()` - DynamoDB tracking
  - `get_user_info()` - Retrieve user data
  - `create_memory_event()` - Store in Bedrock Memory
- Implement `@app.entrypoint` async function:
  - Extract payload (prompt, session_id, phone_number)
  - Track session in DynamoDB
  - Retrieve conversation history from Memory
  - Store user message in Memory
  - Set context for tools
  - Stream agent response with event handling
  - Store assistant response in Memory
  - Yield events: {response}, {thinking}, {tool_result}, {final_result}, {error}

**Step 15: Create Environment File**
```bash
cp env.example .env
# Fill in all environment variables:
# - AWS_REGION
# - AGENTCORE_MEMORY_ID (will get after configure)
# - SESSIONS_TABLE_NAME (from CDK output)
# - ENGLISH_KNOWLEDGE_BASE_ID (from Step 10)
# - TWILIO_WHATSAPP_QUEUE_URL (from CDK output)
# - Salesforce credentials
# - Twilio credentials
# - University branding
```

**Step 16: Configure AgentCore**
```bash
agentcore configure --entrypoint nemo_agent.py --name nemo_agent

# Provide when prompted:
# - Execution Role ARN (from CDK output)
# - ECR Repository URI (from CDK output)
# - Requirements file: requirements.txt
# - IAM auth: yes
# - Header allow list: (leave empty)
# - Short-term memory: yes

# This generates:
# - .bedrock_agentcore.yaml
# - Dockerfile
# - .dockerignore
```

**Step 17: Update Environment with Memory ID**
```bash
# Read memory ID from .bedrock_agentcore.yaml
# Add to .env:
AGENTCORE_MEMORY_ID=your-memory-id-from-yaml
```

**Step 18: Create Launch Script**
```bash
mkdir scripts
cat > scripts/launch_agent.sh << 'EOF'
#!/bin/bash
set -a
source .env
set +a

agentcore launch --entrypoint nemo_agent.py --name nemo_agent \
  --env AWS_REGION=$AWS_REGION \
  --env AGENTCORE_MEMORY_ID=$AGENTCORE_MEMORY_ID \
  --env SESSIONS_TABLE_NAME=$SESSIONS_TABLE_NAME \
  --env ENGLISH_KNOWLEDGE_BASE_ID=$ENGLISH_KNOWLEDGE_BASE_ID \
  --env TWILIO_WHATSAPP_QUEUE_URL=$TWILIO_WHATSAPP_QUEUE_URL \
  --env SF_USERNAME=$SF_USERNAME \
  --env SF_PASSWORD=$SF_PASSWORD \
  --env SF_TOKEN=$SF_TOKEN \
  --env TWILIO_ACCOUNT_SID=$TWILIO_ACCOUNT_SID \
  --env TWILIO_AUTH_TOKEN=$TWILIO_AUTH_TOKEN \
  --env TWILIO_PHONE_NUMBER=$TWILIO_PHONE_NUMBER \
  --env UNIVERSITY_NAME="$UNIVERSITY_NAME" \
  --env UNIVERSITY_SHORT_NAME=$UNIVERSITY_SHORT_NAME \
  --env MAX_HISTORY_TURNS=$MAX_HISTORY_TURNS
EOF

chmod +x scripts/launch_agent.sh
```


**Step 19: Launch AgentCore**
```bash
./scripts/launch_agent.sh

# This will:
# - Build Docker image
# - Push to ECR
# - Deploy to Bedrock AgentCore
# - Return Agent Runtime ARN

# Save the Agent Runtime ARN
```

**Step 20: Redeploy CDK with Agent ARN**
```bash
cd ../..  # Back to admissions-ai-agent directory

# Update .env with:
AGENT_RUNTIME_ARN=arn:aws:bedrock-agentcore:region:account:agent-runtime/name
ENGLISH_DOCS_KNOWLEDGE_BASE_ID=your-kb-id

# Redeploy
cdk deploy --all

# Save new outputs:
# - AgentProxyFunctionUrl
# - FormSubmissionApiUrl
```

---

### Frontend Development

**Step 21: Create Next.js Project**
```bash
cd ../../..  # Back to project root
mkdir Frontend
cd Frontend

# Initialize Next.js
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir

# Install dependencies
npm install @radix-ui/react-dialog @radix-ui/react-label @radix-ui/react-slot
npm install class-variance-authority clsx tailwind-merge tailwindcss-animate
npm install lucide-react react-markdown remark-gfm rehype-highlight highlight.js
npm install react-hook-form zod
```

**Step 22: Create Configuration**

Create `lib/config.ts`:
```typescript
export const config = {
    agentProxyUrl: process.env.NEXT_PUBLIC_AGENT_PROXY_URL,
    formSubmissionApi: process.env.NEXT_PUBLIC_FORM_SUBMISSION_API
};
```

Create `.env.local`:
```
NEXT_PUBLIC_AGENT_PROXY_URL=https://your-lambda-url.lambda-url.region.on.aws/
NEXT_PUBLIC_FORM_SUBMISSION_API=https://your-api-id.execute-api.region.amazonaws.com/prod/
```


**Step 23: Create API Clients**

A. `lib/agent-events.ts`:
- Define `AgentStreamEvent` type union
- Implement `normalizeRawEvent()` to handle various backend formats
- Map: {response}, {thinking}, {tool_result}, {final_result}, {error}

B. `lib/agent-client.ts`:
- Implement `streamChatResponse()` async generator
- Fetch with SSE headers
- Parse SSE stream (data: lines)
- Yield normalized events
- Handle errors gracefully

C. `lib/form-submission.ts`:
- Implement `submitInquiryForm()` function
- POST to form submission API
- Return success/error

D. `lib/use-stick-to-bottom.ts`:
- Custom React hook for scroll management
- Track if user is at bottom
- Provide `scrollToBottom()` function

**Step 24: Create UI Components**

A. Base UI components (`components/ui/`):
- `button.tsx` - Radix-based button with variants
- `card.tsx` - Card container
- `input.tsx` - Form input field

B. Chat components (`components/nemo/`):

1. `types.ts`:
```typescript
export interface Message {
    id: string;
    type: "user" | "ai";
    content: string;
    timestamp: number;
    toolStatus?: ToolStatus;
}

export interface ToolStatus {
    icon: string;
    message: string;
    state: "running" | "completed";
}
```

2. `chat-header.tsx`:
- Header with "Nemo" title and close button
- University branding

3. `chat-input.tsx`:
- Text input with send button
- Enter key handling
- Disabled during streaming

4. `chat-message.tsx`:
- Message bubble component
- Different styling for user/AI
- Tool status indicator
- Regenerate button for AI messages
- Markdown rendering with syntax highlighting

5. `empty-state.tsx`:
- Welcome message
- Suggested questions

6. `loader.tsx`:
- Animated loading dots

7. `scroll-button.tsx`:
- Floating button to scroll to bottom
- Only visible when not at bottom

8. `tool-card.tsx`:
- Tool usage indicator with icon and message

9. `markdown.tsx`:
- Markdown renderer with react-markdown
- Syntax highlighting with highlight.js


10. `nemo-chat-interface.tsx`:
- Main chat component
- State management:
  - `messages` - Array of Message objects
  - `currentStreamingMessage` - Current AI response being streamed
  - `isStreaming` - Boolean flag
  - `currentTool` - Active tool status
  - `sessionId` - UUID for session
- Effects:
  - Initialize sessionId on mount
  - Auto-send system message with form context
  - Auto-scroll on new messages
- Functions:
  - `handleSendMessage()` - Send user message, stream response
  - `handleRegenerate()` - Regenerate AI response
- Render:
  - Chat header
  - Message list (completed + streaming)
  - Chat input
  - Empty state (if no messages)

**Step 25: Create Landing Page Components**

A. `components/inquiry-form.tsx`:
- Multi-field form with validation
- Fields: firstName, lastName, email, cellPhone, homePhone, headquarters, programType
- Submit to form API
- On success, open chat with context

B. `components/mapua-landing-page.tsx`:
- Hero section with university image
- Program highlights
- Inquiry form section
- Footer

**Step 26: Create Main Page**

Create `app/page.tsx`:
- Import landing page component
- Render landing page
- Handle form submission → open chat

Create `app/layout.tsx`:
- Root layout with metadata
- Theme provider
- Global styles

Create `app/globals.css`:
- Tailwind directives
- Custom CSS variables
- Glass-morphism effects
- Animation keyframes

**Step 27: Add Static Assets**
```bash
# Add to public/ directory:
# - University logo
# - Hero image
# - Nemo logo
```


**Step 28: Test Frontend Locally**
```bash
npm run dev
# Visit http://localhost:3000
# Test form submission
# Test chat interaction
```

---

### Deployment and Testing

**Step 29: Deploy Frontend to Amplify**

Option A - Manual:
1. Create Amplify app in AWS Console
2. Connect to Git repository
3. Configure build settings
4. Add environment variables
5. Deploy

Option B - Automated Script:
```bash
cd ../deploy-scripts
cat > frontend-amplify-deploy.sh << 'EOF'
#!/bin/bash
# Script to build and deploy frontend to Amplify
# Prompts for Amplify App ID and branch
# Builds Next.js app
# Uploads to Amplify
# Monitors deployment
EOF

chmod +x frontend-amplify-deploy.sh
./frontend-amplify-deploy.sh
```

**Step 30: End-to-End Testing**

1. Visit deployed frontend URL
2. Fill out inquiry form
3. Verify Salesforce lead created
4. Chat with Nemo
5. Ask questions → verify knowledge base retrieval
6. Request advisor contact
7. Verify:
   - Lead status updated to "Working"
   - Task created with conversation
   - WhatsApp message received
8. Check CloudWatch logs for all components

**Step 31: Monitor and Debug**
```bash
# View Lambda logs
aws logs tail /aws/lambda/form_submit_salesforce --follow
aws logs tail /aws/lambda/agentProxyLambda --follow
aws logs tail /aws/lambda/sendTwilioWhatsappLambda --follow

# Check DynamoDB tables
aws dynamodb scan --table-name WhatsappSessionsv2
aws dynamodb scan --table-name WhatsAppMessageTrackingv2

# Check SQS queue
aws sqs get-queue-attributes --queue-url YOUR-QUEUE-URL --attribute-names All
```

---


### Customization for Different Universities

**Step 32: Customize Branding**

A. Update environment variables:
```bash
# In AgentCore/.env
UNIVERSITY_NAME="Your University Name"
UNIVERSITY_SHORT_NAME="YU"
```

B. Update frontend:
- Replace logos in `public/`
- Update colors in `app/globals.css`
- Update text in `components/mapua-landing-page.tsx`
- Update metadata in `app/layout.tsx`

C. Update agent system prompt:
- Modify tone and personality in `nemo_agent.py`
- Adjust conversation flow if needed

**Step 33: Customize Knowledge Base**

1. Prepare university-specific documents:
   - Program catalogs
   - Admission requirements
   - Campus information
   - FAQ documents
   - Student services info

2. Upload to S3 bucket

3. Sync knowledge base in Bedrock console

**Step 34: Customize Salesforce Fields**

A. Update `lambda/form_submission.py`:
- Map form fields to your Salesforce Lead fields
- Adjust LeadSource value
- Add custom fields if needed

B. Update `tools/salesforce_tools.py`:
- Adjust Task fields
- Modify search queries
- Add custom field updates

---

### Production Readiness

**Step 35: Security Hardening**

1. Add authentication to Lambda function URLs
2. Restrict CORS to specific domains
3. Enable AWS WAF on API Gateway
4. Rotate Salesforce and Twilio credentials regularly
5. Use AWS Secrets Manager for sensitive data
6. Enable CloudTrail for audit logging

**Step 36: Performance Optimization**

1. Increase Lambda memory for faster cold starts
2. Enable Lambda reserved concurrency
3. Add CloudFront CDN for frontend
4. Optimize knowledge base chunk size
5. Add caching for frequent queries
6. Monitor and adjust timeout values


**Step 37: Monitoring and Alerts**

1. Create CloudWatch dashboards:
   - Lambda invocations and errors
   - API Gateway requests and latency
   - DynamoDB read/write capacity
   - SQS queue depth
   - Bedrock agent invocations

2. Set up CloudWatch alarms:
   - Lambda error rate > threshold
   - API Gateway 5xx errors
   - SQS queue age > threshold
   - DynamoDB throttling

3. Configure SNS notifications for alerts

**Step 38: Cost Optimization**

1. Set DynamoDB to on-demand pricing
2. Use S3 Intelligent-Tiering for knowledge base
3. Set Lambda log retention to 30 days
4. Monitor Bedrock usage and costs
5. Use Amplify free tier for frontend
6. Review and optimize Lambda memory settings

**Step 39: Backup and Disaster Recovery**

1. Enable DynamoDB point-in-time recovery
2. Enable S3 versioning for knowledge base
3. Export Salesforce data regularly
4. Document all environment variables
5. Store CDK code in version control
6. Create runbook for common issues

**Step 40: Documentation**

Create documentation files:
1. `docs/architectureDeepDive.md` - System architecture
2. `docs/deploymentGuide.md` - Deployment steps
3. `docs/userGuide.md` - End-user instructions
4. `docs/APIdoc.md` - API specifications
5. `docs/modificationGuide.md` - Customization guide
6. `README.md` - Project overview

---

## ADDITIONAL NOTES

### Common Issues and Solutions

**Issue: Agent not responding**
- Check AGENT_RUNTIME_ARN is correct
- Verify agent is deployed: `agentcore list`
- Check CloudWatch logs for agent errors
- Ensure IAM permissions are correct

**Issue: Knowledge base returns no results**
- Verify ENGLISH_KNOWLEDGE_BASE_ID is correct
- Check documents are uploaded to S3
- Sync knowledge base in console
- Lower score threshold in retrieve_tool

**Issue: Salesforce connection fails**
- Verify credentials are correct
- Check security token is current
- Ensure API user has correct permissions
- Test connection with simple-salesforce directly

**Issue: WhatsApp messages not sending**
- Check Twilio credentials
- Verify phone number format (+1...)
- Ensure sandbox is joined (for testing)
- Check SQS queue for messages
- Review Lambda logs for errors

**Issue: Frontend not connecting to backend**
- Verify environment variables are set
- Check CORS configuration on Lambda
- Ensure Lambda function URL is public
- Test API endpoints with curl


### Testing Checklist

**Unit Testing:**
- [ ] Test form validation logic
- [ ] Test phone number sanitization
- [ ] Test event normalization
- [ ] Test Salesforce connection
- [ ] Test Twilio message formatting

**Integration Testing:**
- [ ] Test form submission → Salesforce lead creation
- [ ] Test chat message → agent response
- [ ] Test knowledge base retrieval
- [ ] Test advisor handoff workflow
- [ ] Test WhatsApp message delivery

**End-to-End Testing:**
- [ ] Complete user journey from landing to advisor handoff
- [ ] Test on mobile devices
- [ ] Test with different browsers
- [ ] Test error scenarios
- [ ] Test concurrent users

**Performance Testing:**
- [ ] Measure response times
- [ ] Test with large conversation history
- [ ] Test knowledge base with many documents
- [ ] Load test API endpoints
- [ ] Monitor Lambda cold starts

### Key Metrics to Monitor

1. **User Engagement:**
   - Form submission rate
   - Chat session duration
   - Messages per session
   - Advisor handoff consent rate

2. **System Performance:**
   - Average response time
   - Lambda execution duration
   - Knowledge base retrieval latency
   - API Gateway latency

3. **Reliability:**
   - Error rate by component
   - Salesforce connection success rate
   - WhatsApp delivery rate
   - Agent availability

4. **Cost:**
   - Bedrock API calls
   - Lambda invocations
   - DynamoDB read/write units
   - Data transfer costs

---

## CONCLUSION

This specification provides a complete blueprint for recreating the AI-Powered University Admissions Agent platform. The system combines modern web technologies, AWS cloud services, and conversational AI to create an engaging experience for prospective students while streamlining the admissions process.

**Key Success Factors:**
1. Natural, consultative conversation design
2. Accurate knowledge base with relevant documents
3. Seamless integration with Salesforce CRM
4. Reliable WhatsApp messaging for follow-ups
5. Robust error handling and monitoring
6. Clear documentation and customization guides

**Next Steps After Recreation:**
1. Customize branding and content for your university
2. Train staff on using Salesforce with agent-generated leads
3. Monitor initial conversations and refine agent prompts
4. Gather user feedback and iterate
5. Expand knowledge base with additional documents
6. Consider adding multi-language support
7. Implement advanced analytics and reporting

The platform is designed to be production-ready while remaining flexible for customization to different universities and use cases.

