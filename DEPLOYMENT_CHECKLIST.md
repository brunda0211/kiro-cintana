# Deployment Checklist

## Prerequisites Setup

### 1. Install Required Software
- [ ] Install Node.js 20.x or later
  ```bash
  # macOS
  brew install node@20
  
  # Verify
  node --version
  npm --version
  ```

- [ ] Install Python 3.12
  ```bash
  # macOS
  brew install python@3.12
  
  # Verify
  python3 --version
  pip3 --version
  ```

- [ ] Install AWS CLI
  ```bash
  # macOS
  brew install awscli
  
  # Verify
  aws --version
  ```

- [ ] Install AWS CDK CLI
  ```bash
  npm install -g aws-cdk
  
  # Verify
  cdk --version
  ```

### 2. Configure AWS Credentials
- [ ] Set up AWS credentials
  ```bash
  aws configure
  # Enter: Access Key ID, Secret Access Key, Region (us-east-1), Output format (json)
  ```

- [ ] Verify AWS access
  ```bash
  aws sts get-caller-identity
  ```

### 3. Request Bedrock Model Access
- [ ] Go to AWS Console → Bedrock → Model access
- [ ] Request access to: Claude Sonnet 4.5
- [ ] Wait for approval (usually instant)

### 4. Gather External Service Credentials

#### Salesforce
- [ ] Create Salesforce Developer account (free)
- [ ] Get credentials:
  - Username
  - Password
  - Security Token (Settings → Reset Security Token)

#### Twilio
- [ ] Create Twilio account
- [ ] Enable WhatsApp sandbox or get approved number
- [ ] Get credentials:
  - Account SID
  - Auth Token
  - WhatsApp-enabled phone number

## Deployment Steps

### Phase 1: Backend Infrastructure

1. [ ] Install backend dependencies
   ```bash
   npm install
   ```

2. [ ] Build Lambda layers
   ```bash
   cd lambda/layers/salesforce
   chmod +x build.sh
   ./build.sh
   
   cd ../twilio
   chmod +x build.sh
   ./build.sh
   
   cd ../../..
   ```

3. [ ] Create environment file
   ```bash
   cp AgentCore/.env.template .env
   # Edit .env with your credentials
   ```

4. [ ] Deploy CDK stack
   ```bash
   npm run synth  # Validate
   npm run deploy # Deploy
   ```

5. [ ] Save CDK outputs
   ```
   Note these values from deployment output:
   - KnowledgeBaseBucketName: _______________
   - AgentCoreRoleArn: _______________
   - AgentCoreRepositoryUri: _______________
   - FormSubmissionApiUrl: _______________
   - WhatsAppQueueUrl: _______________
   - AgentProxyFunctionUrl: _______________
   ```

### Phase 2: Knowledge Base Setup

6. [ ] Create Bedrock Knowledge Base
   - Go to AWS Console → Bedrock → Knowledge bases
   - Click "Create knowledge base"
   - Name: "admissions-agent-kb"
   - Data source: S3
   - S3 URI: s3://[KnowledgeBaseBucketName]/
   - Embeddings model: Titan Embeddings G1 - Text
   - Vector store: Create new (default)
   - Click "Create"

7. [ ] Upload documents to S3
   ```bash
   # Prepare your documents (PDF, DOCX, TXT)
   aws s3 cp documents/ s3://[KnowledgeBaseBucketName]/ --recursive
   ```

8. [ ] Sync Knowledge Base
   - In Bedrock Console → Knowledge bases
   - Select your knowledge base
   - Click "Sync"
   - Wait for completion

9. [ ] Save Knowledge Base ID
   ```
   Knowledge Base ID: _______________
   ```

### Phase 3: AgentCore Deployment

10. [ ] Update AgentCore environment
    ```bash
    cd AgentCore
    cp .env.template .env
    # Edit .env with all values from previous steps
    ```

11. [ ] Install AgentCore dependencies
    ```bash
    pip3 install -r requirements.txt
    ```

12. [ ] Configure AgentCore
    ```bash
    agentcore configure \
        --execution-role-arn [AgentCoreRoleArn] \
        --repository-uri [AgentCoreRepositoryUri] \
        --enable-short-term-memory
    ```

13. [ ] Deploy AgentCore
    ```bash
    chmod +x launch.sh
    ./launch.sh
    ```

14. [ ] Save Agent Runtime ARN
    ```
    Agent Runtime ARN: _______________
    Agent ID: _______________
    ```

### Phase 4: Update Infrastructure

15. [ ] Update CDK with Agent ARN
    - Edit `.env` file
    - Add: AGENT_ID=[your-agent-id]
    - Add: AGENT_ALIAS_ID=TSTALIASID

16. [ ] Redeploy CDK stack
    ```bash
    npm run deploy
    ```

### Phase 5: Frontend Deployment

17. [ ] Install frontend dependencies
    ```bash
    cd frontend
    npm install
    ```

18. [ ] Configure frontend environment
    ```bash
    cp .env.local.template .env.local
    # Edit with API URLs from CDK outputs
    ```

19. [ ] Test frontend locally
    ```bash
    npm run dev
    # Visit http://localhost:3000
    ```

20. [ ] Build for production
    ```bash
    npm run build
    ```

21. [ ] Deploy frontend
    ```bash
    # Option A: Vercel
    vercel deploy
    
    # Option B: Netlify
    netlify deploy
    
    # Option C: AWS Amplify
    # Connect GitHub repo in AWS Console
    ```

## Testing

### End-to-End Test

22. [ ] Test complete flow
    - [ ] Visit landing page
    - [ ] Fill out inquiry form
    - [ ] Verify Salesforce Lead created
    - [ ] Chat opens with greeting
    - [ ] Send message, verify streaming response
    - [ ] Ask factual question
    - [ ] Verify knowledge base search
    - [ ] Verify source attribution
    - [ ] Request advisor connection
    - [ ] Verify handoff workflow
    - [ ] Check Salesforce for updated Lead and Task
    - [ ] Verify WhatsApp message sent

### Monitoring Setup

23. [ ] Set up CloudWatch dashboard
    - Lambda function metrics
    - API Gateway metrics
    - Error rates
    - DynamoDB metrics

24. [ ] Set up CloudWatch alarms
    - Lambda errors > threshold
    - API Gateway 5xx errors
    - SQS dead-letter queue depth

## Troubleshooting

### Common Issues

**CDK Deploy Fails**
- Check AWS credentials: `aws sts get-caller-identity`
- Verify region is correct
- Check IAM permissions

**Lambda Layer Build Fails**
- Ensure Python 3.12 is installed
- Check pip is available
- Try manual build: `pip install -r requirements.txt -t python/`

**AgentCore Deploy Fails**
- Verify execution role ARN is correct
- Check ECR repository URI
- Ensure Docker is running (if using containers)

**Frontend Can't Connect**
- Verify API URLs in .env.local
- Check CORS configuration in CDK
- Verify Lambda function URLs are public

**Knowledge Base Not Working**
- Verify documents are uploaded to S3
- Check Knowledge Base is synced
- Verify embeddings model is selected
- Check IAM permissions for Bedrock

**Salesforce Integration Fails**
- Verify credentials are correct
- Check security token is current
- Test connection: `python -c "from simple_salesforce import Salesforce; sf = Salesforce(...)"`

**WhatsApp Messages Not Sending**
- Verify Twilio credentials
- Check WhatsApp number is enabled
- Verify SQS queue URL is correct
- Check Lambda has permissions to read from SQS

## Success Criteria

✅ All checkboxes above are complete
✅ End-to-end test passes
✅ No errors in CloudWatch logs
✅ Salesforce Leads are created
✅ WhatsApp messages are delivered
✅ Knowledge base returns relevant results
✅ Chat interface is responsive

## Estimated Time

- Prerequisites setup: 1-2 hours
- Backend deployment: 30-45 minutes
- Knowledge Base setup: 15-30 minutes
- AgentCore deployment: 20-30 minutes
- Frontend deployment: 15-20 minutes
- Testing: 30 minutes

**Total: 3-4 hours** (first time)

## Support

If you encounter issues:
1. Check CloudWatch logs for errors
2. Review CDK stack events in CloudFormation
3. Verify all environment variables are set
4. Test each component independently
5. Check AWS service quotas and limits
