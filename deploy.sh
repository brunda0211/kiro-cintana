#!/bin/bash
# Quick deployment script for AI Admissions Agent
# Run this after completing prerequisites in DEPLOYMENT_CHECKLIST.md

set -e  # Exit on error

echo "🚀 AI Admissions Agent - Deployment Script"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js not found. Please install Node.js 20.x${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} Node.js found: $(node --version)"

if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm not found${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} npm found: $(npm --version)"

if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python not found. Please install Python 3.12${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} Python found: $(python3 --version)"

if ! command -v aws &> /dev/null; then
    echo -e "${RED}❌ AWS CLI not found. Please install AWS CLI${NC}"
    exit 1
fi
echo -e "${GREEN}✓${NC} AWS CLI found: $(aws --version)"

if ! command -v cdk &> /dev/null; then
    echo -e "${RED}❌ AWS CDK not found. Installing...${NC}"
    npm install -g aws-cdk
fi
echo -e "${GREEN}✓${NC} AWS CDK found: $(cdk --version)"

# Check AWS credentials
echo ""
echo "🔐 Checking AWS credentials..."
if ! aws sts get-caller-identity &> /dev/null; then
    echo -e "${RED}❌ AWS credentials not configured${NC}"
    echo "Run: aws configure"
    exit 1
fi
echo -e "${GREEN}✓${NC} AWS credentials configured"

# Check for .env file
echo ""
echo "⚙️  Checking configuration..."
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file not found${NC}"
    echo "Creating from template..."
    cp AgentCore/.env.template .env
    echo -e "${YELLOW}⚠️  Please edit .env file with your credentials before continuing${NC}"
    echo "Press Enter when ready..."
    read
fi

# Install backend dependencies
echo ""
echo "📦 Installing backend dependencies..."
npm install

# Build Lambda layers
echo ""
echo "🔨 Building Lambda layers..."
echo "Building Salesforce layer..."
cd lambda/layers/salesforce
chmod +x build.sh
if [ ! -f "salesforce-layer.zip" ]; then
    ./build.sh
else
    echo "Salesforce layer already built"
fi

echo "Building Twilio layer..."
cd ../twilio
chmod +x build.sh
if [ ! -f "twilio-layer.zip" ]; then
    ./build.sh
else
    echo "Twilio layer already built"
fi

cd ../../..

# Deploy CDK stack
echo ""
echo "☁️  Deploying AWS infrastructure..."
echo "This will create: S3, DynamoDB, SQS, Lambda functions, API Gateway, ECR"
echo ""
read -p "Continue with deployment? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 1
fi

echo "Synthesizing CDK stack..."
npm run synth

echo "Deploying CDK stack..."
npm run deploy

echo ""
echo -e "${GREEN}✅ Backend infrastructure deployed!${NC}"
echo ""
echo "📝 IMPORTANT: Save these outputs from the deployment above:"
echo "   - KnowledgeBaseBucketName"
echo "   - AgentCoreRoleArn"
echo "   - AgentCoreRepositoryUri"
echo "   - FormSubmissionApiUrl"
echo "   - WhatsAppQueueUrl"
echo "   - AgentProxyFunctionUrl"
echo ""
echo "Next steps:"
echo "1. Set up Bedrock Knowledge Base in AWS Console"
echo "2. Upload documents to S3 bucket"
echo "3. Deploy AgentCore (see DEPLOYMENT_CHECKLIST.md)"
echo "4. Deploy frontend"
echo ""
echo "See DEPLOYMENT_CHECKLIST.md for detailed instructions"
