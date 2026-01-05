# Deployment Guide - AI Admissions Agent

## Why I Can't Deploy For You

I've created all the code and infrastructure definitions, but I cannot perform the actual deployment because:

### Missing System Requirements
- **Node.js/npm**: Not installed in this environment
- **Python/pip**: Not available for building Lambda layers
- **AWS CLI**: Not configured with your credentials
- **Docker**: May be needed for AgentCore deployment

### Required External Accounts
- **AWS Account**: Need your credentials and permissions
- **Salesforce**: Need your developer account credentials
- **Twilio**: Need your account for WhatsApp messaging
- **Bedrock Access**: Requires AWS approval for Claude models

### Manual Configuration Steps
- Setting up Bedrock Knowledge Base in AWS Console
- Uploading your university documents
- Configuring environment variables with your credentials
- Testing and validating the deployment

## What I've Provided

✅ **Complete Infrastructure Code**
- AWS CDK stack with all resources
- Lambda functions ready to deploy
- Configuration files and templates

✅ **Deployment Tools**
- `deploy.sh` - Automated deployment script
- `DEPLOYMENT_CHECKLIST.md` - Step-by-step guide
- Environment templates with all required variables

✅ **Documentation**
- Complete setup instructions
- Troubleshooting guide
- Testing procedures

## How to Deploy (3 Options)

### Option 1: Quick Start (Recommended)

If you have all prerequisites installed:

```bash
# 1. Make deploy script executable
chmod +x deploy.sh

# 2. Run deployment
./deploy.sh
```

The script will:
- Check prerequisites
- Install dependencies
- Build Lambda layers
- Deploy infrastructure
- Provide next steps

### Option 2: Manual Step-by-Step

Follow the detailed checklist:

```bash
# Open the checklist
cat DEPLOYMENT_CHECKLIST.md

# Follow each step in order
```

### Option 3: Guided Setup

I can guide you through each step if you:
1. Install the prerequisites
2. Share any error messages you encounter
3. Let me know which step you're on

## Prerequisites You Need

### 1. Install Software

```bash
# macOS
brew install node@20 python@3.12 awscli

# Verify installations
node --version  # Should be 20.x
python3 --version  # Should be 3.12.x
aws --version

# Install CDK
npm install -g aws-cdk
```

### 2. Configure AWS

```bash
# Set up credentials
aws configure
# Enter your: Access Key ID, Secret Access Key, Region, Output format

# Verify
aws sts get-caller-identity
```

### 3. Get External Credentials

**Salesforce** (free developer account):
- Sign up: https://developer.salesforce.com/signup
- Get security token: Settings → Reset Security Token

**Twilio** (trial account works):
- Sign up: https://www.twilio.com/try-twilio
- Enable WhatsApp sandbox
- Get Account SID and Auth Token

## Quick Deployment Timeline

Once prerequisites are ready:

1. **Backend (30 min)**
   ```bash
   ./deploy.sh
   ```

2. **Knowledge Base (15 min)**
   - AWS Console → Bedrock → Create Knowledge Base
   - Upload documents to S3

3. **AgentCore (20 min)**
   ```bash
   cd AgentCore
   agentcore configure --execution-role-arn [ARN] --repository-uri [URI]
   ./launch.sh
   ```

4. **Frontend (15 min)**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

**Total: ~80 minutes**

## What Happens During Deployment

### Backend Deployment (`./deploy.sh`)
1. Validates prerequisites
2. Installs npm packages
3. Builds Python Lambda layers
4. Synthesizes CloudFormation template
5. Deploys to AWS:
   - S3 bucket for documents
   - DynamoDB tables for sessions
   - SQS queue for messages
   - Lambda functions (3)
   - API Gateway
   - ECR repository
   - IAM roles

### Knowledge Base Setup (Manual)
1. Create Knowledge Base in AWS Console
2. Connect to S3 bucket
3. Select embedding model
4. Upload documents
5. Sync and index

### AgentCore Deployment
1. Configure with execution role
2. Build Docker container
3. Push to ECR
4. Deploy to Bedrock
5. Get Agent Runtime ARN

### Frontend Deployment
1. Install dependencies
2. Configure API endpoints
3. Build production bundle
4. Deploy to hosting (Vercel/Netlify/Amplify)

## Testing Your Deployment

Once deployed, test the complete flow:

```bash
# 1. Visit your frontend URL
open http://localhost:3000  # or your production URL

# 2. Fill out inquiry form
# 3. Verify Salesforce Lead created
# 4. Chat with Nemo
# 5. Ask a question (tests knowledge base)
# 6. Request advisor connection (tests handoff)
# 7. Check WhatsApp message received
```

## Common Issues & Solutions

### "npm not found"
```bash
brew install node@20
```

### "AWS credentials not configured"
```bash
aws configure
```

### "CDK deploy fails"
- Check AWS permissions
- Verify region is correct
- Check service quotas

### "Lambda layer build fails"
```bash
# Install Python packages manually
cd lambda/layers/salesforce
pip3 install -r requirements.txt -t python/lib/python3.12/site-packages/
zip -r salesforce-layer.zip python/
```

### "AgentCore not found"
```bash
pip3 install bedrock-agentcore
```

## Getting Help

If you encounter issues:

1. **Check logs**:
   ```bash
   # CDK deployment logs
   cat cdk.out/AdmissionsAgentStack.template.json
   
   # Lambda logs
   aws logs tail /aws/lambda/admissions-agent-form-submission --follow
   ```

2. **Verify resources**:
   ```bash
   # List CloudFormation stacks
   aws cloudformation list-stacks
   
   # Describe stack
   aws cloudformation describe-stacks --stack-name AdmissionsAgentStack
   ```

3. **Test components**:
   ```bash
   # Test Lambda function
   aws lambda invoke --function-name admissions-agent-form-submission \
     --payload '{"body": "{}"}' response.json
   ```

## Next Steps After Deployment

1. ✅ Verify all services are running
2. ✅ Test end-to-end flow
3. ✅ Set up monitoring (CloudWatch)
4. ✅ Configure alerts
5. ✅ Add more documents to knowledge base
6. ✅ Customize agent personality
7. ✅ Train enrollment advisors
8. ✅ Launch to students!

## Support

- **Deployment Checklist**: See `DEPLOYMENT_CHECKLIST.md`
- **Architecture**: See `IMPLEMENTATION_STATUS.md`
- **Code Documentation**: See inline comments in all files
- **AWS Documentation**: https://docs.aws.amazon.com/

## Summary

**I've built everything you need** - all the code, infrastructure, and documentation. The deployment requires:
1. Your AWS account and credentials
2. External service accounts (Salesforce, Twilio)
3. Running the deployment scripts on your machine

Once you have the prerequisites, deployment takes about 80 minutes following the automated scripts and checklists I've provided.

Ready to deploy? Start with:
```bash
chmod +x deploy.sh
./deploy.sh
```

Good luck! 🚀
