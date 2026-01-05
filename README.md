# 🎓 AI-Powered University Admissions Agent

A complete, production-ready conversational AI platform for university admissions built with AWS Bedrock, Next.js, and integrated with Salesforce CRM and Twilio WhatsApp.

## ✨ Features

- 🤖 **Intelligent AI Assistant** - Natural conversations powered by Claude Sonnet 4.5
- 💬 **Real-time Chat** - Streaming responses with Server-Sent Events
- 📚 **Knowledge Base** - Vector search with source attribution
- 🎯 **Lead Capture** - Automatic Salesforce CRM integration
- 📱 **WhatsApp Follow-up** - Automated messaging via Twilio
- 🔄 **Advisor Handoff** - Seamless transition to human advisors
- 📊 **Session Tracking** - Complete conversation history and analytics
- 🎨 **Beautiful UI** - Modern, responsive Next.js frontend

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 15)                         │
│  Landing Page + Inquiry Form + Real-time Chat Interface         │
└─────────────┬───────────────────────────────┬──────────────────┘
              │                               │
              │ REST API                      │ SSE Streaming
              ▼                               ▼
┌─────────────────────────┐    ┌──────────────────────────────────┐
│   API Gateway           │    │   Agent Proxy Lambda             │
│   (Form Submission)     │    │   (Streaming Responses)          │
└────────────┬────────────┘    └────────────┬─────────────────────┘
             │                              │
             ▼                              ▼
┌─────────────────────────┐    ┌──────────────────────────────────┐
│  Form Lambda            │    │   Bedrock AgentCore              │
│  (Salesforce Lead)      │    │   (Claude 4.5 + Strands)         │
└─────────────────────────┘    └────────────┬─────────────────────┘
                                            │
                    ┌───────────────────────┼───────────────────────┐
                    │                       │                       │
                    ▼                       ▼                       ▼
         ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
         │  Knowledge Base  │   │  Bedrock Memory  │   │  DynamoDB        │
         │  (Vector Search) │   │  (Conversation)  │   │  (Sessions)      │
         └──────────────────┘   └──────────────────┘   └──────────────────┘
                                            │
                                            │ Advisor Handoff
                                            ▼
                    ┌───────────────────────┼───────────────────────┐
                    │                       │                       │
                    ▼                       ▼                       ▼
         ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
         │  Salesforce CRM  │   │  SQS Queue       │   │  WhatsApp Lambda │
         │  (Leads, Tasks)  │   │  (Messages)      │───▶│  (Twilio API)    │
         └──────────────────┘   └──────────────────┘   └──────────────────┘
```

## 📦 What's Included

### Backend Infrastructure
- ✅ Complete AWS CDK infrastructure (TypeScript)
- ✅ 3 Lambda functions (Python & Node.js)
- ✅ Lambda layers for Salesforce and Twilio
- ✅ API Gateway with CORS
- ✅ DynamoDB tables for session tracking
- ✅ SQS queue with dead-letter queue
- ✅ S3 bucket for knowledge base documents
- ✅ ECR repository for AgentCore

### AI Agent
- ✅ Bedrock AgentCore with Strands framework
- ✅ Claude Sonnet 4.5 integration
- ✅ Conversational system prompt (Nemo personality)
- ✅ Knowledge Base retrieval tool
- ✅ Advisor handoff orchestration tool
- ✅ Session management and conversation memory
- ✅ Salesforce CRM integration
- ✅ WhatsApp messaging integration

### Frontend
- ✅ Next.js 15 with React 19
- ✅ TypeScript and Tailwind CSS
- ✅ Real-time chat with SSE streaming
- ✅ Inquiry form with validation
- ✅ Markdown rendering for AI responses
- ✅ Tool status indicators
- ✅ Message regeneration
- ✅ Responsive design

## 🚀 Quick Start

### Prerequisites

```bash
# Install Node.js 20.x
brew install node@20

# Install Python 3.12
brew install python@3.12

# Install AWS CLI
brew install awscli

# Install AWS CDK
npm install -g aws-cdk

# Configure AWS credentials
aws configure
```

### Deploy in 3 Steps

```bash
# 1. Clone and install
git clone <your-repo>
cd ai-admissions-agent
npm install

# 2. Configure environment
cp AgentCore/.env.template .env
# Edit .env with your credentials

# 3. Deploy
chmod +x deploy.sh
./deploy.sh
```

See **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** for detailed instructions.

## 📖 Documentation

- **[DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)** - Step-by-step deployment guide
- **[README_DEPLOYMENT.md](README_DEPLOYMENT.md)** - Why deployment requires your setup
- **[FINAL_SUMMARY.md](FINAL_SUMMARY.md)** - Complete feature list and architecture
- **[IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md)** - Development progress

## 🔧 Configuration

### Required Environment Variables

**Backend (.env)**
```bash
# AWS
AWS_REGION=us-east-1
AGENTCORE_MEMORY_ID=your-memory-id
SESSIONS_TABLE_NAME=WhatsappSessions

# Salesforce
SF_USERNAME=your-username
SF_PASSWORD=your-password
SF_TOKEN=your-security-token

# Twilio
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=your-whatsapp-number

# University
UNIVERSITY_NAME=Your University Name
UNIVERSITY_SHORT_NAME=YourU
```

**Frontend (frontend/.env.local)**
```bash
NEXT_PUBLIC_AGENT_PROXY_URL=https://your-function-url
NEXT_PUBLIC_FORM_SUBMISSION_API=https://your-api-gateway-url
NEXT_PUBLIC_UNIVERSITY_NAME=Your University Name
NEXT_PUBLIC_UNIVERSITY_SHORT_NAME=YourU
```

## 🧪 Testing

### Run Property-Based Tests
```bash
cd lambda/form-submission
pytest test_form_validation.py -v --hypothesis-show-statistics
```

### Test End-to-End Flow
1. Visit landing page
2. Submit inquiry form
3. Verify Salesforce Lead created
4. Chat with Nemo
5. Ask factual question (tests knowledge base)
6. Request advisor connection (tests handoff)
7. Verify WhatsApp message sent

## 📊 Monitoring

### CloudWatch Logs
```bash
# Lambda function logs
aws logs tail /aws/lambda/admissions-agent-form-submission --follow
aws logs tail /aws/lambda/admissions-agent-proxy --follow
aws logs tail /aws/lambda/admissions-agent-whatsapp-sender --follow
```

### Metrics to Monitor
- Lambda invocations and errors
- API Gateway requests and latency
- DynamoDB read/write capacity
- SQS queue depth
- Bedrock API calls

## 🎨 Customization

### Change Agent Personality
Edit `AgentCore/nemo_agent.py`:
```python
SYSTEM_PROMPT = """You are Nemo, a friendly AI assistant..."""
```

### Update Branding
- Edit university name in environment variables
- Replace logos in `frontend/public/`
- Customize colors in `frontend/app/globals.css`

### Add Knowledge Base Content
```bash
# Upload documents to S3
aws s3 cp documents/ s3://your-kb-bucket/ --recursive

# Sync in Bedrock Console
```

## 🛠️ Development

### Backend
```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Watch mode
npm run watch

# Synthesize CloudFormation
npm run synth

# Deploy
npm run deploy
```

### Frontend
```bash
cd frontend

# Install dependencies
npm install

# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 📁 Project Structure

```
.
├── bin/                          # CDK app entry point
├── lib/                          # CDK stack definitions
├── lambda/                       # Lambda functions
│   ├── form-submission/          # Salesforce Lead creation
│   ├── agent-proxy/              # SSE streaming proxy
│   ├── whatsapp-sender/          # Twilio WhatsApp sender
│   └── layers/                   # Python dependencies
├── AgentCore/                    # Bedrock AgentCore agent
│   ├── nemo_agent.py             # Main agent
│   └── tools/                    # Agent tools
├── frontend/                     # Next.js application
│   ├── app/                      # Pages and layouts
│   ├── components/               # React components
│   ├── lib/                      # Utilities and API clients
│   └── hooks/                    # Custom React hooks
├── deploy.sh                     # Automated deployment script
└── README.md                     # This file
```

## 🤝 Contributing

This is a complete, production-ready implementation. To customize:

1. Fork the repository
2. Make your changes
3. Test thoroughly
4. Deploy to your AWS account

## 📄 License

MIT

## 🆘 Support

- **Deployment Issues**: See [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)
- **Architecture Questions**: See [FINAL_SUMMARY.md](FINAL_SUMMARY.md)
- **AWS Documentation**: https://docs.aws.amazon.com/

## 🎯 What You Get

A complete AI admissions platform that:
- ✅ Captures leads automatically
- ✅ Engages students with intelligent conversation
- ✅ Provides accurate information with sources
- ✅ Facilitates advisor handoffs
- ✅ Sends automated follow-ups
- ✅ Tracks all interactions

**Ready to transform your admissions process!** 🚀

---

Built with ❤️ using AWS Bedrock, Next.js, and modern AI technologies.
